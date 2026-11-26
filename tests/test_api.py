"""End-to-end HTTP integration tests against live FastAPI + uvicorn using requests."""

from __future__ import annotations

import socket
import threading
import time
from datetime import date

import pytest
import requests
import uvicorn

from backend.api.main import app


def _get_free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return int(s.getsockname()[1])


@pytest.fixture(scope="module")
def live_base_url():
    port = _get_free_port()
    config = uvicorn.Config(app, host="127.0.0.1", port=port, log_level="warning")
    server = uvicorn.Server(config)
    thread = threading.Thread(target=server.run, daemon=True)
    thread.start()

    base_url = f"http://127.0.0.1:{port}"
    for _ in range(40):
        try:
            r = requests.get(f"{base_url}/api/health", timeout=1)
            if r.status_code == 200:
                break
        except requests.RequestException:
            time.sleep(0.1)
    else:
        raise RuntimeError("FastAPI test server failed to start in time")

    yield base_url
    server.should_exit = True
    thread.join(timeout=3)


def test_api_health_and_83_affairs(live_base_url: str):
    r_root = requests.get(f"{live_base_url}/", timeout=5)
    assert r_root.status_code == 200
    assert "Ngọc Hạp Trạch Cát" in r_root.text
    assert "/static/js/app.js" in r_root.text

    r_js = requests.get(f"{live_base_url}/static/js/app.js", timeout=5)
    assert r_js.status_code == 200

    r_fav = requests.get(f"{live_base_url}/favicon.ico", timeout=5)
    assert r_fav.status_code == 200

    r = requests.get(f"{live_base_url}/api/health", timeout=5)
    assert r.status_code == 200
    assert r.json() == {"status": "ok", "affairs_83_count": 83}

    r_all = requests.get(f"{live_base_url}/api/affairs", timeout=5)
    assert r_all.status_code == 200
    assert len(r_all.json()) == 83

    r_search = requests.get(f"{live_base_url}/api/affairs", params={"q": "xe"}, timeout=5)
    assert r_search.status_code == 200
    assert any(item["order_index"] == 58 for item in r_search.json())

    r_astro = requests.get(
        f"{live_base_url}/api/astro/preview",
        params={"birth_year": 1992, "gender": "male"},
        timeout=5,
    )
    assert r_astro.status_code == 200
    assert r_astro.json()["cung_phi"] == "Cấn"
    assert len(r_astro.json()["good_directions"]) == 4


def test_api_trach_cat_workflow_and_precheck(live_base_url: str):
    # 1. Heatmap
    r_hm = requests.get(
        f"{live_base_url}/api/calendar/heatmap",
        params={"year": 2026, "month": 12, "affair_id": 22, "birth_year": 1992},
        timeout=5,
    )
    assert r_hm.status_code == 200
    assert len(r_hm.json()["days"]) == 31

    # 2. Search auspicious days
    r_days = requests.post(
        f"{live_base_url}/api/trach-cat/search",
        json={
            "affair_id": 22,
            "start_date": "2026-12-01",
            "end_date": "2026-12-31",
            "birth_year": 1992,
            "gender": "male",
            "hide_taboo": True,
        },
        timeout=5,
    )
    assert r_days.status_code == 200
    days = r_days.json()["days"]
    assert len(days) > 0
    best_date = days[0]["solar_date"]

    # 3. Action Plan & ICS Export
    r_plan = requests.get(
        f"{live_base_url}/api/trach-cat/action-plan",
        params={"target_date": best_date, "affair_id": 22, "birth_year": 1992},
        timeout=5,
    )
    assert r_plan.status_code == 200
    assert "ritual_guide" in r_plan.json()

    r_ics = requests.get(
        f"{live_base_url}/api/trach-cat/export-ics",
        params={"target_date": best_date, "affair_id": 22, "birth_year": 1992},
        timeout=5,
    )
    assert r_ics.status_code == 200
    assert "text/calendar" in r_ics.headers["content-type"]
    assert "BEGIN:VCALENDAR" in r_ics.text

    # 4. Precheck House Building & Compatibility
    r_house = requests.post(
        f"{live_base_url}/api/precheck/house-building",
        json={"birth_year": 1992, "target_year": 2026, "gender": "male"},
        timeout=5,
    )
    assert r_house.status_code == 200
    assert len(r_house.json()["borrowed_ages_suggestions"]) > 0

    r_compat = requests.post(
        f"{live_base_url}/api/precheck/compatibility",
        json={"person_a_year": 1992, "person_a_gender": "male", "person_b_year": 1995, "person_b_gender": "female"},
        timeout=5,
    )
    assert r_compat.status_code == 200
    assert "total_score" in r_compat.json()

    # 5. Profiles & Saved Events CRUD (cleaned up via DELETE endpoints)
    r_prof = requests.post(
        f"{live_base_url}/api/profiles",
        json={"full_name": "Nguyễn Văn An", "birth_year": 1990, "gender": "male"},
        timeout=5,
    )
    assert r_prof.status_code == 201
    prof_id = r_prof.json()["id"]

    r_ev = requests.post(
        f"{live_base_url}/api/events",
        json={"profile_id": prof_id, "affair_id": 22, "target_date": best_date, "notes": "Động thổ mẫu"},
        timeout=5,
    )
    assert r_ev.status_code == 201
    ev_id = r_ev.json()["id"]
    assert r_ev.json()["target_date"] == best_date

    r_ev_get = requests.get(f"{live_base_url}/api/events/{ev_id}", timeout=5)
    assert r_ev_get.status_code == 200
    assert "action_plan_snapshot" in r_ev_get.json()

    r_ev_del = requests.delete(f"{live_base_url}/api/events/{ev_id}", timeout=5)
    assert r_ev_del.status_code == 200
    r_prof_del = requests.delete(f"{live_base_url}/api/profiles/{prof_id}", timeout=5)
    assert r_prof_del.status_code == 200
