"""Tests for GitHub Pages static knowledge export and docs/ bundle."""

from __future__ import annotations

import json
from pathlib import Path

from scripts.build_github_pages import ROOT_DIR, build_pages_bundle


def test_github_pages_static_bundle():
    summary = build_pages_bundle()
    assert summary["affairs_count"] == 83
    assert summary["categories_count"] == 7

    docs_dir = Path(ROOT_DIR) / "docs"
    assert (docs_dir / ".nojekyll").exists()
    assert (docs_dir / "index.html").exists()
    assert (docs_dir / "favicon.svg").exists()
    assert (docs_dir / "js" / "static_engine.js").exists()
    assert (docs_dir / "js" / "api.js").exists()

    html = (docs_dir / "index.html").read_text(encoding="utf-8")
    assert "window.NGOC_HAP_STATIC = true;" in html
    assert "./css/oriental.css" in html
    assert "./js/app.js" in html
    assert '"/static/' not in html

    knowledge_path = docs_dir / "data" / "knowledge.json"
    assert knowledge_path.exists()
    data = json.loads(knowledge_path.read_text(encoding="utf-8"))
    assert len(data["categories"]) == 7
    assert len(data["affairs"]) == 83
    assert len(data["nap_am_30"]) == 30
    assert len(data["stars_28"]) == 28
    assert len(data["truc_12"]) == 12
    assert len(data["than_sats"]) >= 10
    assert len(data["taboos"]) >= 5
    assert len(data["ritual_guides"]) >= 7
    total_base_days = sum(len(a["base_days"]) for a in data["affairs"])
    assert total_base_days >= 1200
