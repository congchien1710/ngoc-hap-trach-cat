"""Relational SQLAlchemy ORM schema for Ngọc Hạp Thông Thư Knowledge DB & App DB."""

from __future__ import annotations

from datetime import date, datetime, timezone
from typing import Any, Dict, List, Optional

from sqlalchemy import (
    JSON,
    Boolean,
    Date,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    """Base ORM class."""


class AffairCategory(Base):
    """Grouping of the 83 affairs into 7 life domains."""

    __tablename__ = "affair_categories"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    code: Mapped[str] = mapped_column(String(40), unique=True, nullable=False)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    description: Mapped[str] = mapped_column(Text, default="", nullable=False)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    affairs: Mapped[List["Affair83"]] = relationship(back_populates="category")


class Sexagenary60(Base):
    """60 Hoa Giáp Can Chi cycle with Nạp Âm and Five Elements."""

    __tablename__ = "sexagenary_60"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)  # 0..59
    can_idx: Mapped[int] = mapped_column(Integer, nullable=False)
    chi_idx: Mapped[int] = mapped_column(Integer, nullable=False)
    can_chi: Mapped[str] = mapped_column(String(32), unique=True, nullable=False)
    nap_am: Mapped[str] = mapped_column(String(64), nullable=False)
    element: Mapped[str] = mapped_column(String(16), nullable=False)


class Affair83(Base):
    """Complete catalog of the 83 Ngọc Hạp Thông Thư affairs."""

    __tablename__ = "affairs_83"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    order_index: Mapped[int] = mapped_column(Integer, unique=True, nullable=False)  # 1..83
    category_id: Mapped[int] = mapped_column(ForeignKey("affair_categories.id"), nullable=False)
    classic_name: Mapped[str] = mapped_column(String(160), nullable=False)
    modern_name: Mapped[str] = mapped_column(String(160), nullable=False)
    keywords: Mapped[str] = mapped_column(Text, default="", nullable=False)
    description: Mapped[str] = mapped_column(Text, default="", nullable=False)
    ritual_group_code: Mapped[str] = mapped_column(String(64), nullable=False)
    is_common: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    caution_notes: Mapped[str] = mapped_column(Text, default="", nullable=False)

    category: Mapped[AffairCategory] = relationship(back_populates="affairs")
    base_days: Mapped[List["AffairBaseDay"]] = relationship(
        back_populates="affair", cascade="all, delete-orphan"
    )


class AffairBaseDay(Base):
    """Mapping between each of the 83 affairs and its base auspicious Hoa Giáp days."""

    __tablename__ = "affair_base_days"
    __table_args__ = (
        UniqueConstraint("affair_id", "sexagenary_id", name="uq_affair_sexagenary"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    affair_id: Mapped[int] = mapped_column(ForeignKey("affairs_83.id"), nullable=False)
    sexagenary_id: Mapped[int] = mapped_column(ForeignKey("sexagenary_60.id"), nullable=False)
    priority_weight: Mapped[float] = mapped_column(Float, default=1.0, nullable=False)
    note: Mapped[str] = mapped_column(String(200), default="Ngày tốt căn bản", nullable=False)

    affair: Mapped[Affair83] = relationship(back_populates="base_days")
    sexagenary: Mapped[Sexagenary60] = relationship()


class Star28(Base):
    """28 Mansions (Nhị Thập Bát Tú)."""

    __tablename__ = "stars_28"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)  # 0..27
    name: Mapped[str] = mapped_column(String(32), unique=True, nullable=False)
    full_name: Mapped[str] = mapped_column(String(64), nullable=False)
    element: Mapped[str] = mapped_column(String(16), nullable=False)
    nature: Mapped[str] = mapped_column(String(16), nullable=False)  # cat | hung | binh
    poetry_summary: Mapped[str] = mapped_column(Text, nullable=False)
    good_for_groups: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    bad_for_groups: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)


class Truc12(Base):
    """12 Day Officers (Thập Nhị Kiến Trừ)."""

    __tablename__ = "truc_12"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)  # 0..11
    name: Mapped[str] = mapped_column(String(32), unique=True, nullable=False)
    meaning: Mapped[str] = mapped_column(Text, nullable=False)
    nature: Mapped[str] = mapped_column(String(16), nullable=False)  # cat | hung | binh
    good_for_groups: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    bad_for_groups: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)


class ThanSatRule(Base):
    """Cát Tinh & Hung Tinh rules from Ngọc Hạp Thông Thư."""

    __tablename__ = "than_sat_rules"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    code: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    name: Mapped[str] = mapped_column(String(80), nullable=False)
    nature: Mapped[str] = mapped_column(String(16), nullable=False)  # cat | hung
    rule_type: Mapped[str] = mapped_column(String(32), nullable=False)
    rule_mapping: Mapped[Dict[str, Any]] = mapped_column(JSON, nullable=False)
    score_delta: Mapped[float] = mapped_column(Float, nullable=False)
    affected_groups: Mapped[List[str]] = mapped_column(JSON, default=list, nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)


class TabooRule(Base):
    """Major calendar taboos (Tam Nương, Nguyệt Kỵ, Sát Chủ, Thụ Tử, Dương Công Kỵ, Nguyệt Phá)."""

    __tablename__ = "taboo_rules"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    code: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    name: Mapped[str] = mapped_column(String(80), nullable=False)
    severity: Mapped[str] = mapped_column(String(16), nullable=False)  # critical | high
    rule_type: Mapped[str] = mapped_column(String(32), nullable=False)
    rule_mapping: Mapped[Dict[str, Any]] = mapped_column(JSON, nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)


class RitualGuide(Base):
    """Offerings checklist and traditional prayer templates per affair group."""

    __tablename__ = "ritual_guides"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    group_code: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    title: Mapped[str] = mapped_column(String(160), nullable=False)
    offerings_checklist: Mapped[List[Dict[str, Any]]] = mapped_column(JSON, nullable=False)
    prayer_text: Mapped[str] = mapped_column(Text, nullable=False)
    execution_tips: Mapped[List[str]] = mapped_column(JSON, nullable=False)


class UserProfile(Base):
    """Saved personal/family astrological profiles for personalized Trạch Cát."""

    __tablename__ = "profiles"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    full_name: Mapped[str] = mapped_column(String(120), nullable=False)
    birth_year: Mapped[int] = mapped_column(Integer, nullable=False)
    birth_month: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    birth_day: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    gender: Mapped[str] = mapped_column(String(16), default="male", nullable=False)
    lunar_birth_year: Mapped[int] = mapped_column(Integer, nullable=False)
    can_chi_year: Mapped[str] = mapped_column(String(32), nullable=False)
    nap_am: Mapped[str] = mapped_column(String(64), nullable=False)
    element: Mapped[str] = mapped_column(String(16), nullable=False)
    cung_phi: Mapped[str] = mapped_column(String(32), nullable=False)
    menh_quai: Mapped[str] = mapped_column(String(32), nullable=False)
    is_default: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    saved_events: Mapped[List["SavedEvent"]] = relationship(back_populates="profile")


class SavedEvent(Base):
    """Saved Trạch Cát plans / Phiếu Trạch Cát created by the user."""

    __tablename__ = "saved_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    profile_id: Mapped[Optional[int]] = mapped_column(ForeignKey("profiles.id"), nullable=True)
    affair_id: Mapped[int] = mapped_column(ForeignKey("affairs_83.id"), nullable=False)
    target_date: Mapped[date] = mapped_column(Date, nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    score: Mapped[float] = mapped_column(Float, nullable=False)
    tier: Mapped[str] = mapped_column(String(32), nullable=False)
    action_plan_snapshot: Mapped[Dict[str, Any]] = mapped_column(JSON, nullable=False)
    notes: Mapped[str] = mapped_column(Text, default="", nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    profile: Mapped[Optional[UserProfile]] = relationship(back_populates="saved_events")
    affair: Mapped[Affair83] = relationship()
