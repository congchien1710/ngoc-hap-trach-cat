"""Tests for Vietnamese astronomical Lunar/Solar calendar, Tiết khí, Can Chi, 28 Stars, 12 Trực & Hoàng Đạo."""

from datetime import date

from backend.engine.lunar_solar import (
    convert_lunar_to_solar,
    convert_solar_to_lunar,
    get_day_calendar_info,
)


def test_known_reference_date_2024_03_19():
    """Verify 19/03/2024 Solar = 10/02/2024 ÂL, Giáp Thìn, Đinh Mão, Nhâm Ngọ, Sao Thất, Kim Quỹ Hoàng Đạo."""
    info = get_day_calendar_info(date(2024, 3, 19))
    assert info.lunar.day == 10
    assert info.lunar.month == 2
    assert info.lunar.year == 2024
    assert info.lunar.is_leap is False
    assert info.year_can_chi == "Giáp Thìn"
    assert info.month_can_chi == "Đinh Mão"
    assert info.day_can_chi == "Nhâm Ngọ"
    assert info.star_name == "Thất"
    assert info.spirit_name == "Kim Quỹ"
    assert info.is_hoang_dao is True
    assert info.solar_term == "Kinh Trập"
    assert info.truc_name == "Bình"
    assert info.hy_than == "Chính Nam"
    assert info.tai_than == "Chính Tây"


def test_lunar_new_years():
    """Verify exact Tet dates for 2024, 2025, 2026."""
    tet_2024 = convert_solar_to_lunar(10, 2, 2024)
    assert (tet_2024.day, tet_2024.month, tet_2024.year, tet_2024.is_leap) == (1, 1, 2024, False)

    tet_2025 = convert_solar_to_lunar(29, 1, 2025)
    assert (tet_2025.day, tet_2025.month, tet_2025.year, tet_2025.is_leap) == (1, 1, 2025, False)

    tet_2026 = convert_solar_to_lunar(17, 2, 2026)
    assert (tet_2026.day, tet_2026.month, tet_2026.year, tet_2026.is_leap) == (1, 1, 2026, False)


def test_leap_months_roundtrip():
    """Verify leap month 2 in 2023 and leap month 6 in 2025."""
    s_2023 = convert_lunar_to_solar(1, 2, 2023, lunar_leap=True)
    assert s_2023 == date(2023, 3, 22)
    l_2023 = convert_solar_to_lunar(22, 3, 2023)
    assert (l_2023.day, l_2023.month, l_2023.year, l_2023.is_leap) == (1, 2, 2023, True)

    s_2025 = convert_lunar_to_solar(1, 6, 2025, lunar_leap=True)
    assert s_2025 == date(2025, 7, 25)
    l_2025 = convert_solar_to_lunar(25, 7, 2025)
    assert (l_2025.day, l_2025.month, l_2025.year, l_2025.is_leap) == (1, 6, 2025, True)


def test_solar_term_transition_xuan_phan_2024():
    """Verify 20/03/2024 is exact Xuân Phân transition day."""
    info = get_day_calendar_info(date(2024, 3, 20))
    assert info.solar_term == "Xuân Phân"
    assert info.is_solar_term_transition is True
    assert info.truc_name == "Định"  # Mùi (7) - Mão (3) = 4 (Định)


def test_hours_always_have_6_hoang_dao():
    """Every day must contain exactly 6 Hoàng Đạo and 6 Hắc Đạo double-hours."""
    info = get_day_calendar_info(date(2026, 11, 25))
    assert len(info.hours) == 12
    assert sum(1 for h in info.hours if h.is_hoang_dao) == 6
