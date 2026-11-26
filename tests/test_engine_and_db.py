"""Tests for SQLite seeding, Pre-Check Engine, 83-Vụ Scoring, and Action Plan."""

from datetime import date

from sqlalchemy import func, select

from backend.db.models import (
    Affair83,
    AffairBaseDay,
    AffairCategory,
    RitualGuide,
    Sexagenary60,
    Star28,
    Truc12,
)
from backend.db.seed import init_and_seed_db
from backend.db.session import SessionLocal
from backend.engine.action_plan import build_action_plan, generate_ics_content
from backend.engine.astro_profile import build_astro_profile
from backend.engine.precheck import (
    _check_hoang_oc,
    _check_kim_lau,
    check_house_building_year,
    check_two_person_compatibility,
)
from backend.engine.scoring_83 import (
    build_month_heatmap,
    compare_candidate_dates,
    search_auspicious_days,
)


def test_database_seeded_with_all_83_affairs():
    counts = init_and_seed_db(force_reseed_knowledge=True)
    assert counts["affair_categories"] == 7
    assert counts["affairs_83"] == 83
    assert counts["sexagenary_60"] == 60
    assert counts["stars_28"] == 28
    assert counts["truc_12"] == 12
    assert counts["affair_base_days"] >= 1200
    assert counts["ritual_guides"] >= 7

    with SessionLocal() as db:
        order_indices = db.scalars(select(Affair83.order_index).order_by(Affair83.order_index)).all()
        assert order_indices == list(range(1, 84))
        assert db.scalar(select(func.count(AffairBaseDay.id))) >= 1200
        assert db.scalar(select(func.count(RitualGuide.id))) >= 7


def test_astro_profile_and_cung_phi():
    p1992 = build_astro_profile(1992, 6, 1, "male")
    assert p1992.can_chi_year == "Nhâm Thân"
    assert p1992.nap_am == "Kiếm Phong Kim"
    assert p1992.element == "Kim"
    assert p1992.cung_phi == "Cấn"

    p2000_male = build_astro_profile(2000, 6, 1, "male")
    assert p2000_male.can_chi_year == "Canh Thìn"
    assert p2000_male.cung_phi == "Ly"


def test_hoang_oc_kim_lau_tam_tai_and_borrowed_ages():
    # Age 32: 3 + 2 - 1 = 4 -> Ngũ Thọ Tử (bad); Kim Lâu: 32 % 9 = 5 (ok)
    assert _check_hoang_oc(32)["palace_name"] == "Ngũ Thọ Tử"
    assert _check_hoang_oc(32)["violated"] is True
    assert _check_kim_lau(32)["violated"] is False

    # Age 37: 3 + 7 - 1 = 9 % 6 = 3 -> Tứ Tấn Tài (good); Kim Lâu: 37 % 9 = 1 -> Kim Lâu Thân (bad)
    assert _check_hoang_oc(37)["palace_name"] == "Tứ Tấn Tài"
    assert _check_hoang_oc(37)["violated"] is False
    assert _check_kim_lau(37)["violated"] is True

    # 1992 Nhâm Thân building in 2026 Bính Ngọ (age_mu 35 -> Nhì Nghi ok, Kim Lâu 35%9=8 Kim Lâu Súc -> bad)
    res = check_house_building_year(1992, 2026, "male")
    assert res["age_mu"] == 35
    assert res["is_good_year"] is False
    assert len(res["next_good_years"]) == 3
    assert len(res["borrowed_ages_suggestions"]) >= 3
    # Every suggested borrowed age must itself pass all 3 checks in 2026
    for cand in res["borrowed_ages_suggestions"]:
        check_cand = check_house_building_year(cand["birth_year"], 2026, "male", include_suggestions=False)
        assert check_cand["is_good_year"] is True


def test_two_person_compatibility():
    compat = check_two_person_compatibility(1992, "male", 1995, "female", purpose="marriage")
    assert 0.0 <= compat["total_score"] <= 10.0
    assert len(compat["layers"]) == 4


def test_83_affair_scoring_comparison_action_plan_and_ics():
    init_and_seed_db(force_reseed_knowledge=False)
    with SessionLocal() as db:
        search_res = search_auspicious_days(
            db,
            affair_id=46,  # Khai trương
            start_date=date(2026, 12, 1),
            end_date=date(2026, 12, 31),
            birth_year=1992,
            gender="male",
            hide_taboo=True,
        )
        assert search_res["total_candidates"] > 0
        days = search_res["days"]
        assert days[0]["score"] >= days[-1]["score"]
        for d in days:
            assert d["has_major_taboo"] is False
            assert d["clashes_with_owner"] is False

        top_dates = [date.fromisoformat(days[0]["solar_date"]), date.fromisoformat(days[1]["solar_date"])]
        comp = compare_candidate_dates(db, affair_id=46, dates=top_dates, birth_year=1992)
        assert len(comp["comparisons"]) == 2
        assert comp["recommended_best_date"] in [d.isoformat() for d in top_dates]

        plan = build_action_plan(db, top_dates[0], affair_id=46, birth_year=1992, gender="male")
        assert len(plan["optimal_hours"]) == 6
        assert any(h["is_top_recommended"] for h in plan["optimal_hours"])
        assert len(plan["suggested_partner_ages"]) == 5
        assert len(plan["ritual_guide"]["offerings_checklist"]) >= 3
        assert len(plan["ritual_guide"]["prayer_text"]) > 50

        ics = generate_ics_content(plan)
        assert "BEGIN:VCALENDAR" in ics
        assert "BEGIN:VEVENT" in ics
        assert "END:VCALENDAR" in ics

        heatmap = build_month_heatmap(db, 2026, 12, affair_id=46, birth_year=1992)
        assert len(heatmap["days"]) == 31


def test_daytime_hours_prioritized_over_late_night():
    """Ensure daytime hours (05:00-17:00) always outrank late night hours (21:00-05:00)."""
    init_and_seed_db(force_reseed_knowledge=False)
    with SessionLocal() as db:
        for affair_id in (22, 46):
            for birth_year in (1991, 1992):
                search_res = search_auspicious_days(
                    db,
                    affair_id=affair_id,
                    start_date=date(2026, 11, 25),
                    end_date=date(2026, 12, 25),
                    birth_year=birth_year,
                    gender="male",
                    hide_taboo=True,
                )
                assert len(search_res["days"]) > 0
                for d in search_res["days"][:5]:
                    first_card_hour = d["hoang_dao_hours"][0]
                    assert first_card_hour["is_daytime"] is True
                    assert first_card_hour["clashes_owner"] is False

                    plan = build_action_plan(
                        db,
                        date.fromisoformat(d["solar_date"]),
                        affair_id=affair_id,
                        birth_year=birth_year,
                        gender="male",
                    )
                    top_hour = plan["optimal_hours"][0]
                    assert top_hour["is_top_recommended"] is True
                    assert top_hour["is_daytime"] is True
                    assert top_hour["clashes_owner"] is False
                    assert top_hour["chi_index"] in range(3, 9)
