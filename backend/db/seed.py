"""Idempotent initializer and seeder for the Ngọc Hạp Trạch Cát SQLite database."""

from __future__ import annotations

from typing import Dict

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from backend.db.data_83_affairs import (
    AFFAIR_CATEGORIES,
    build_affair_base_days,
    build_affairs_83,
)
from backend.db.data_rituals import RITUAL_GUIDES_DATA
from backend.db.data_stars_truc import (
    STARS_28_DATA,
    TABOO_RULES_DATA,
    THAN_SAT_DATA,
    TRUC_12_DATA,
    build_sexagenary_60,
)
from backend.db.models import (
    Affair83,
    AffairBaseDay,
    AffairCategory,
    Base,
    RitualGuide,
    Sexagenary60,
    Star28,
    TabooRule,
    ThanSatRule,
    Truc12,
    UserProfile,
)
from backend.db.session import SessionLocal, engine


def init_and_seed_db(force_reseed_knowledge: bool = False) -> Dict[str, int]:
    """Create all tables and populate the Ngọc Hạp knowledge base idempotently."""
    Base.metadata.create_all(bind=engine)

    with SessionLocal() as db:
        counts = _seed_session(db, force_reseed_knowledge=force_reseed_knowledge)
        return counts


def _seed_session(db: Session, force_reseed_knowledge: bool = False) -> Dict[str, int]:
    existing_affairs = db.scalar(select(func.count(Affair83.id))) or 0

    if force_reseed_knowledge or existing_affairs == 0:
        # Clear knowledge tables in dependency order if reseeding
        db.query(AffairBaseDay).delete()
        db.query(Affair83).delete()
        db.query(AffairCategory).delete()
        db.query(Sexagenary60).delete()
        db.query(Star28).delete()
        db.query(Truc12).delete()
        db.query(ThanSatRule).delete()
        db.query(TabooRule).delete()
        db.query(RitualGuide).delete()
        db.flush()

        db.add_all([AffairCategory(**row) for row in AFFAIR_CATEGORIES])
        db.add_all([Sexagenary60(**row) for row in build_sexagenary_60()])
        db.add_all([Star28(**row) for row in STARS_28_DATA])
        db.add_all([Truc12(**row) for row in TRUC_12_DATA])
        db.add_all([ThanSatRule(**row) for row in THAN_SAT_DATA])
        db.add_all([TabooRule(**row) for row in TABOO_RULES_DATA])
        db.add_all([RitualGuide(**row) for row in RITUAL_GUIDES_DATA])
        db.flush()

        db.add_all([Affair83(**row) for row in build_affairs_83()])
        db.flush()

        db.add_all([AffairBaseDay(**row) for row in build_affair_base_days()])
        db.flush()

    # Seed one sample default profile if none exists so first-time users see rich personalization immediately
    existing_profiles = db.scalar(select(func.count(UserProfile.id))) or 0
    if existing_profiles == 0:
        from backend.engine.astro_profile import build_astro_profile

        sample = build_astro_profile(1992, 8, 15, "male")
        db.add(
            UserProfile(
                full_name="Gia chủ Mẫu (1992)",
                birth_year=1992,
                birth_month=8,
                birth_day=15,
                gender="male",
                lunar_birth_year=sample.lunar_birth_year,
                can_chi_year=sample.can_chi_year,
                nap_am=sample.nap_am,
                element=sample.element,
                cung_phi=sample.cung_phi,
                menh_quai=sample.menh_quai,
                is_default=True,
            )
        )

    db.commit()

    return {
        "affair_categories": db.scalar(select(func.count(AffairCategory.id))) or 0,
        "affairs_83": db.scalar(select(func.count(Affair83.id))) or 0,
        "sexagenary_60": db.scalar(select(func.count(Sexagenary60.id))) or 0,
        "affair_base_days": db.scalar(select(func.count(AffairBaseDay.id))) or 0,
        "stars_28": db.scalar(select(func.count(Star28.id))) or 0,
        "truc_12": db.scalar(select(func.count(Truc12.id))) or 0,
        "than_sat_rules": db.scalar(select(func.count(ThanSatRule.id))) or 0,
        "taboo_rules": db.scalar(select(func.count(TabooRule.id))) or 0,
        "ritual_guides": db.scalar(select(func.count(RitualGuide.id))) or 0,
        "profiles": db.scalar(select(func.count(UserProfile.id))) or 0,
    }


if __name__ == "__main__":
    summary = init_and_seed_db(force_reseed_knowledge=True)
    print("Seeded ngoc_hap.db successfully:", summary)
