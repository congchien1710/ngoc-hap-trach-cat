"""Pydantic v2 schemas for the Ngọc Hạp Trạch Cát API."""

from __future__ import annotations

from datetime import date
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field


class ProfileCreate(BaseModel):
    full_name: str = Field(..., min_length=1, max_length=120)
    birth_year: int = Field(..., ge=1920, le=2099)
    birth_month: int = Field(6, ge=1, le=12)
    birth_day: int = Field(1, ge=1, le=31)
    gender: str = Field("male", pattern="^(male|female|nam|nu)$")
    is_default: bool = False


class SearchDaysRequest(BaseModel):
    affair_id: int = Field(..., ge=1, le=83)
    start_date: date
    end_date: date
    birth_year: Optional[int] = Field(None, ge=1920, le=2099)
    gender: str = "male"
    hide_taboo: bool = True
    limit: int = Field(30, ge=1, le=90)


class CompareDatesRequest(BaseModel):
    affair_id: int = Field(..., ge=1, le=83)
    dates: List[date] = Field(..., min_length=2, max_length=5)
    birth_year: Optional[int] = Field(None, ge=1920, le=2099)
    gender: str = "male"


class HousePrecheckRequest(BaseModel):
    birth_year: int = Field(..., ge=1920, le=2099)
    target_year: int = Field(..., ge=2020, le=2099)
    gender: str = "male"
    birth_month: int = 6
    birth_day: int = 1


class CompatibilityRequest(BaseModel):
    person_a_year: int = Field(..., ge=1920, le=2099)
    person_a_gender: str = "male"
    person_b_year: int = Field(..., ge=1920, le=2099)
    person_b_gender: str = "female"
    purpose: str = "marriage"


class SavedEventCreate(BaseModel):
    profile_id: Optional[int] = None
    affair_id: int = Field(..., ge=1, le=83)
    target_date: date
    title: Optional[str] = None
    notes: str = ""
