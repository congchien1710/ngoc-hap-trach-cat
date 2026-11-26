"""Export Ngọc Hạp knowledge base to static JSON and package docs/ for GitHub Pages."""

from __future__ import annotations

import json
import shutil
import sys
from pathlib import Path
from typing import Any, Dict

ROOT_DIR = Path(__file__).resolve().parents[1]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from sqlalchemy import select
from sqlalchemy.orm import joinedload

from backend.db.data_stars_truc import NAP_AM_30
from backend.db.models import (
    Affair83,
    AffairBaseDay,
    AffairCategory,
    RitualGuide,
    Star28,
    TabooRule,
    ThanSatRule,
    Truc12,
)
from backend.db.seed import init_and_seed_db
from backend.db.session import SessionLocal


def export_knowledge_payload() -> Dict[str, Any]:
    """Read immutable Ngọc Hạp knowledge tables from SQLite into a compact dict."""
    init_and_seed_db(force_reseed_knowledge=False)

    with SessionLocal() as db:
        categories = db.scalars(select(AffairCategory).order_by(AffairCategory.sort_order)).all()
        affairs = (
            db.scalars(
                select(Affair83)
                .options(joinedload(Affair83.category), joinedload(Affair83.base_days))
                .order_by(Affair83.order_index)
            )
            .unique()
            .all()
        )
        stars = db.scalars(select(Star28).order_by(Star28.id)).all()
        trucs = db.scalars(select(Truc12).order_by(Truc12.id)).all()
        than_sats = db.scalars(select(ThanSatRule).order_by(ThanSatRule.id)).all()
        taboos = db.scalars(select(TabooRule).order_by(TabooRule.id)).all()
        rituals = db.scalars(select(RitualGuide).order_by(RitualGuide.id)).all()

        return {
            "version": 1,
            "nap_am_30": [[nap_am, element] for nap_am, element in NAP_AM_30],
            "categories": [
                {
                    "id": c.id,
                    "code": c.code,
                    "name": c.name,
                    "description": c.description,
                }
                for c in categories
            ],
            "affairs": [
                {
                    "order_index": a.order_index,
                    "category_code": a.category.code,
                    "category_name": a.category.name,
                    "classic_name": a.classic_name,
                    "modern_name": a.modern_name,
                    "keywords": a.keywords,
                    "description": a.description,
                    "ritual_group_code": a.ritual_group_code,
                    "is_common": bool(a.is_common),
                    "caution_notes": a.caution_notes,
                    "base_days": [
                        [bd.sexagenary_id, bd.priority_weight, bd.note]
                        for bd in sorted(a.base_days, key=lambda x: x.sexagenary_id)
                    ],
                }
                for a in affairs
            ],
            "stars_28": [
                {
                    "id": s.id,
                    "name": s.name,
                    "full_name": s.full_name,
                    "element": s.element,
                    "nature": s.nature,
                    "poetry_summary": s.poetry_summary,
                    "good_for_groups": list(s.good_for_groups or []),
                    "bad_for_groups": list(s.bad_for_groups or []),
                }
                for s in stars
            ],
            "truc_12": [
                {
                    "id": t.id,
                    "name": t.name,
                    "meaning": t.meaning,
                    "nature": t.nature,
                    "good_for_groups": list(t.good_for_groups or []),
                    "bad_for_groups": list(t.bad_for_groups or []),
                }
                for t in trucs
            ],
            "than_sats": [
                {
                    "code": r.code,
                    "name": r.name,
                    "nature": r.nature,
                    "rule_type": r.rule_type,
                    "rule_mapping": r.rule_mapping,
                    "score_delta": r.score_delta,
                    "affected_groups": list(r.affected_groups or []),
                    "description": r.description,
                }
                for r in than_sats
            ],
            "taboos": [
                {
                    "code": tb.code,
                    "name": tb.name,
                    "severity": tb.severity,
                    "rule_type": tb.rule_type,
                    "rule_mapping": tb.rule_mapping,
                    "description": tb.description,
                }
                for tb in taboos
            ],
            "ritual_guides": {
                rg.group_code: {
                    "group_code": rg.group_code,
                    "title": rg.title,
                    "offerings_checklist": list(rg.offerings_checklist or []),
                    "prayer_text": rg.prayer_text,
                    "execution_tips": list(rg.execution_tips or []),
                }
                for rg in rituals
            },
        }


def build_pages_bundle() -> Dict[str, Any]:
    """Write frontend/data/knowledge.json and generate static docs/ bundle."""
    frontend_dir = ROOT_DIR / "frontend"
    data_dir = frontend_dir / "data"
    data_dir.mkdir(parents=True, exist_ok=True)
    knowledge_path = data_dir / "knowledge.json"

    payload = export_knowledge_payload()
    knowledge_path.write_text(
        json.dumps(payload, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )

    docs_dir = ROOT_DIR / "docs"
    if docs_dir.exists():
        shutil.rmtree(docs_dir)
    shutil.copytree(frontend_dir, docs_dir)

    # Patch docs/index.html for relative GitHub Pages subpath hosting + static engine flag
    docs_index = docs_dir / "index.html"
    html = docs_index.read_text(encoding="utf-8")
    html = html.replace('"/static/', '"./')
    static_flag = '  <script>window.NGOC_HAP_STATIC = true;</script>\n  <script type="module"'
    if "window.NGOC_HAP_STATIC" not in html:
        html = html.replace('  <script type="module"', static_flag, 1)
    docs_index.write_text(html, encoding="utf-8")

    (docs_dir / ".nojekyll").write_text("", encoding="utf-8")

    return {
        "knowledge_bytes": knowledge_path.stat().st_size,
        "affairs_count": len(payload["affairs"]),
        "categories_count": len(payload["categories"]),
        "docs_dir": str(docs_dir),
    }


if __name__ == "__main__":
    summary = build_pages_bundle()
    print(f"Built GitHub Pages bundle: {json.dumps(summary, ensure_ascii=False)}")
