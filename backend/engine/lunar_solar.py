"""Vietnamese Astronomical Lunar/Solar Calendar & Can Chi Engine (UTC+7).

Implements Jean Meeus / Ho Ngoc Duc astronomical new-moon and solar-longitude
calculations for Vietnam Standard Time (UTC+7), plus 24 Solar Terms (Tiết khí),
60 Sexagenary Cycle (Can Chi), 12 Trực (by Tiết khí month), 28 Mansions
(Nhị Thập Bát Tú), 12 Hoang Đạo spirits, and auspicious directions.
"""

from __future__ import annotations

import math
from dataclasses import dataclass
from datetime import date, timedelta
from typing import Dict, List, Tuple

CAN: Tuple[str, ...] = (
    "Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"
)
CHI: Tuple[str, ...] = (
    "Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"
)
CON_GIAP: Tuple[str, ...] = (
    "Chuột", "Trâu", "Hổ", "Mèo", "Rồng", "Rắn", "Ngựa", "Dê", "Khỉ", "Gà", "Chó", "Lợn"
)

TRUC_12_NAMES: Tuple[str, ...] = (
    "Kiến", "Trừ", "Mãn", "Bình", "Định", "Chấp",
    "Phá", "Nguy", "Thành", "Thu", "Khai", "Bế",
)

STARS_28_NAMES: Tuple[str, ...] = (
    "Giác", "Cang", "Đê", "Phòng", "Tâm", "Vĩ", "Cơ",
    "Đẩu", "Ngưu", "Nữ", "Hư", "Nguy", "Thất", "Bích",
    "Khuê", "Lâu", "Vị", "Mão", "Tất", "Chủy", "Sâm",
    "Tỉnh", "Quỷ", "Liễu", "Tinh", "Trương", "Dực", "Chẩn",
)

# 24 Solar Terms ordered by ecliptic longitude step (every 15 degrees starting at 0° = Xuân Phân)
SOLAR_TERMS_24: Tuple[str, ...] = (
    "Xuân Phân", "Thanh Minh", "Cốc Vũ", "Lập Hạ", "Tiểu Mãn", "Mang Chủng",
    "Hạ Chí", "Tiểu Thử", "Đại Thử", "Lập Thu", "Xử Thử", "Bạch Lộ",
    "Thu Phân", "Hàn Lộ", "Sương Giáng", "Lập Đông", "Tiểu Tuyết", "Đại Tuyết",
    "Đông Chí", "Tiểu Hàn", "Đại Hàn", "Lập Xuân", "Vũ Thủy", "Kinh Trập",
)

# 12 Day/Hour Spirits: (name, is_hoang_dao)
SPIRITS_12: Tuple[Tuple[str, bool], ...] = (
    ("Thanh Long", True),
    ("Minh Đường", True),
    ("Thiên Hình", False),
    ("Chu Tước", False),
    ("Kim Quỹ", True),
    ("Bảo Quang", True),
    ("Bạch Hổ", False),
    ("Ngọc Đường", True),
    ("Thiên Lao", False),
    ("Huyền Vũ", False),
    ("Tư Mệnh", True),
    ("Câu Trần", False),
)

# Starting Earthly Branch of Thanh Long by Lunar Month (1..12)
THANH_LONG_START_CHI: Dict[int, int] = {
    1: 0, 7: 0,    # Tý
    2: 2, 8: 2,    # Dần
    3: 4, 9: 4,    # Thìn
    4: 6, 10: 6,   # Ngọ
    5: 8, 11: 8,   # Thân
    6: 10, 12: 10, # Tuất
}

HOUR_RANGES: Tuple[str, ...] = (
    "23:00–01:00", "01:00–03:00", "03:00–05:00", "05:00–07:00",
    "07:00–09:00", "09:00–11:00", "11:00–13:00", "13:00–15:00",
    "15:00–17:00", "17:00–19:00", "19:00–21:00", "21:00–23:00",
)

# (period_label, is_daytime, practical_priority_score) indexed by earthly branch chi_index (0..11)
HOUR_PERIOD_META: Tuple[Tuple[str, bool, float], ...] = (
    ("Đêm khuya", False, -3.5),   # 0: Tý (23:00-01:00)
    ("Đêm khuya", False, -3.5),   # 1: Sửu (01:00-03:00)
    ("Đêm khuya", False, -3.5),   # 2: Dần (03:00-05:00)
    ("Sáng sớm", True, 3.5),      # 3: Mão (05:00-07:00)
    ("Buổi sáng", True, 4.5),     # 4: Thìn (07:00-09:00)
    ("Buổi sáng", True, 4.5),     # 5: Tỵ (09:00-11:00)
    ("Buổi trưa", True, 3.2),     # 6: Ngọ (11:00-13:00)
    ("Buổi chiều", True, 4.2),    # 7: Mùi (13:00-15:00)
    ("Buổi chiều", True, 4.2),    # 8: Thân (15:00-17:00)
    ("Buổi tối", False, 1.0),     # 9: Dậu (17:00-19:00)
    ("Buổi tối", False, 1.0),     # 10: Tuất (19:00-21:00)
    ("Đêm khuya", False, -3.5),   # 11: Hợi (21:00-23:00)
)


def get_hour_period_meta(chi_index: int) -> Tuple[str, bool, float]:
    """Return (period_label, is_daytime, priority_score) for a 2-hour earthly branch."""
    return HOUR_PERIOD_META[chi_index % 12]

WEEKDAY_NAMES_VI: Tuple[str, ...] = (
    "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy", "Chủ Nhật"
)

HY_THAN_BY_CAN: Tuple[str, ...] = (
    "Đông Bắc", "Tây Bắc", "Tây Nam", "Chính Nam", "Đông Nam",
    "Đông Bắc", "Tây Bắc", "Tây Nam", "Chính Nam", "Đông Nam",
)

TAI_THAN_BY_CAN: Tuple[str, ...] = (
    "Đông Nam", "Đông Nam", "Chính Đông", "Chính Đông", "Chính Bắc",
    "Chính Nam", "Tây Nam", "Tây Nam", "Chính Tây", "Tây Bắc",
)

# Hạc Thần direction over 60 Hoa Giáp (index 0 = Giáp Tý .. 59 = Quý Hợi)
HAC_THAN_SEGMENTS: Tuple[Tuple[Tuple[int, int], str], ...] = (
    ((0, 1), "Đông Nam"),      # Canh Thân (56) .. Ất Sửu (1)
    ((2, 6), "Chính Nam"),     # Bính Dần (2) .. Canh Ngọ (6)
    ((7, 12), "Tây Nam"),      # Tân Mùi (7) .. Bính Tý (12)
    ((13, 17), "Chính Tây"),   # Đinh Sửu (13) .. Tân Tỵ (17)
    ((18, 23), "Tây Bắc"),     # Nhâm Ngọ (18) .. Đinh Hợi (23)
    ((24, 28), "Chính Bắc"),   # Mậu Tý (24) .. Nhâm Thìn (28)
    ((29, 44), "Tại Thiên (Không phạm hướng đất)"),  # Quý Tỵ (29) .. Mậu Thân (44)
    ((45, 50), "Đông Bắc"),    # Kỷ Dậu (45) .. Giáp Dần (50)
    ((51, 55), "Chính Đông"),  # Ất Mão (51) .. Kỷ Mùi (55)
    ((56, 59), "Đông Nam"),    # Canh Thân (56) .. Quý Hợi (59)
)


@dataclass(frozen=True)
class LunarDate:
    day: int
    month: int
    year: int
    is_leap: bool = False


@dataclass(frozen=True)
class HourInfo:
    chi_index: int
    chi_name: str
    can_chi: str
    time_range: str
    spirit_name: str
    is_hoang_dao: bool


@dataclass(frozen=True)
class DayCalendarInfo:
    solar_date: date
    jd: int
    weekday_vi: str
    lunar: LunarDate
    year_can_idx: int
    year_chi_idx: int
    month_can_idx: int
    month_chi_idx: int
    day_can_idx: int
    day_chi_idx: int
    year_can_chi: str
    month_can_chi: str
    day_can_chi: str
    sexagenary_index: int
    solar_term: str
    is_solar_term_transition: bool
    solar_term_month_chi_idx: int
    solar_term_month_num: int
    truc_idx: int
    truc_name: str
    star_idx: int
    star_name: str
    spirit_name: str
    is_hoang_dao: bool
    hy_than: str
    tai_than: str
    hac_than: str
    clashing_chi_idx: int
    clashing_can_chi: str
    hours: Tuple[HourInfo, ...]


def jd_from_date(dd: int, mm: int, yy: int) -> int:
    """Compute Julian Day Number (at local noon) for Gregorian/Julian date."""
    a = (14 - mm) // 12
    y = yy + 4800 - a
    m = mm + 12 * a - 3
    jd = dd + (153 * m + 2) // 5 + 365 * y + y // 4 - y // 100 + y // 400 - 32045
    if jd < 2299161:
        jd = dd + (153 * m + 2) // 5 + 365 * y + y // 4 - 32083
    return jd


def jd_to_date(jd: int) -> Tuple[int, int, int]:
    """Convert Julian Day Number back to (day, month, year)."""
    if jd > 2299160:
        a = jd + 32044
        b = (4 * a + 3) // 146097
        c = a - (b * 146097) // 4
    else:
        b = 0
        c = jd + 32082
    d = (4 * c + 3) // 1461
    e = c - (1461 * d) // 4
    m = (5 * e + 2) // 153
    day = e - (153 * m + 2) // 5 + 1
    month = m + 3 - 12 * (m // 10)
    year = b * 100 + d - 4800 + (m // 10)
    return day, month, year


def get_new_moon_day(k: int, time_zone: float = 7.0) -> int:
    """Compute Julian Day Number of the k-th new moon in local timezone."""
    t = k / 1236.85
    t2 = t * t
    t3 = t2 * t
    dr = math.pi / 180.0
    jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * t2 - 0.000000155 * t3
    jd1 += 0.00033 * math.sin((166.56 + 132.87 * t - 0.009173 * t2) * dr)
    m = 359.2242 + 29.10535608 * k - 0.0000333 * t2 - 0.00000347 * t3
    mpr = 306.0253 + 385.81691806 * k + 0.0107306 * t2 + 0.00001236 * t3
    f = 21.2964 + 390.67050646 * k - 0.0016528 * t2 - 0.00000239 * t3
    c1 = (
        (0.1734 - 0.000393 * t) * math.sin(m * dr)
        + 0.0021 * math.sin(2 * dr * m)
        - 0.4068 * math.sin(mpr * dr)
        + 0.0161 * math.sin(dr * 2 * mpr)
        - 0.0004 * math.sin(dr * 3 * mpr)
        + 0.0104 * math.sin(dr * 2 * f)
        - 0.0051 * math.sin(dr * (m + mpr))
        - 0.0074 * math.sin(dr * (m - mpr))
        + 0.0004 * math.sin(dr * (2 * f + m))
        - 0.0004 * math.sin(dr * (2 * f - m))
        - 0.0006 * math.sin(dr * (2 * f + mpr))
        + 0.0010 * math.sin(dr * (2 * f - mpr))
        + 0.0005 * math.sin(dr * (2 * mpr + m))
    )
    if t < -11:
        deltat = 0.001 + 0.000839 * t + 0.0002261 * t2 - 0.00000845 * t3 - 0.000000081 * t * t3
    else:
        deltat = -0.000278 + 0.000265 * t + 0.000262 * t2
    jd_new = jd1 + c1 - deltat
    return int(math.floor(jd_new + 0.5 + time_zone / 24.0))


def get_sun_longitude_deg(jdn_utc: float) -> float:
    """Compute true solar ecliptic longitude in degrees [0, 360) for a UT Julian day."""
    t = (jdn_utc - 2451545.0) / 36525.0
    t2 = t * t
    dr = math.pi / 180.0
    m = 357.52910 + 35999.05030 * t - 0.0001559 * t2 - 0.00000048 * t * t2
    l0 = 280.46645 + 36000.76983 * t + 0.0003032 * t2
    dl = (1.914600 - 0.004817 * t - 0.000014 * t2) * math.sin(dr * m)
    dl += (0.019993 - 0.000101 * t) * math.sin(dr * 2 * m) + 0.000290 * math.sin(dr * 3 * m)
    lon_deg = (l0 + dl) % 360.0
    return lon_deg


def get_sun_longitude_major_term(day_number: int, time_zone: float = 7.0) -> int:
    """Return 0..11 major solar term sector at local midnight of day_number."""
    deg = get_sun_longitude_deg(day_number - 0.5 - time_zone / 24.0)
    return int(deg // 30) % 12


def get_lunar_month_11(yy: int, time_zone: float = 7.0) -> int:
    """Find the Julian Day Number of the first day of Lunar Month 11 in solar year yy."""
    off = jd_from_date(31, 12, yy) - 2415021
    k = int(off / 29.530588853)
    nm = get_new_moon_day(k, time_zone)
    sun_long = get_sun_longitude_major_term(nm, time_zone)
    if sun_long >= 9:
        nm = get_new_moon_day(k - 1, time_zone)
    return nm


def get_leap_month_offset(a11: int, time_zone: float = 7.0) -> int:
    """Find which month index after Month 11 is the leap month."""
    k = int((a11 - 2415021.076998695) / 29.530588853 + 0.5)
    last = 0
    i = 1
    arc = get_sun_longitude_major_term(get_new_moon_day(k + i, time_zone), time_zone)
    while True:
        last = arc
        i += 1
        arc = get_sun_longitude_major_term(get_new_moon_day(k + i, time_zone), time_zone)
        if not (arc != last and i < 14):
            break
    return i - 1


def convert_solar_to_lunar(dd: int, mm: int, yy: int, time_zone: float = 7.0) -> LunarDate:
    """Convert Solar date (dd, mm, yy) to Vietnamese LunarDate."""
    day_number = jd_from_date(dd, mm, yy)
    k = int((day_number - 2415021.076998695) / 29.530588853)
    month_start = get_new_moon_day(k + 1, time_zone)
    if month_start > day_number:
        month_start = get_new_moon_day(k, time_zone)
    a11 = get_lunar_month_11(yy, time_zone)
    b11 = a11
    if a11 >= month_start:
        lunar_year = yy
        a11 = get_lunar_month_11(yy - 1, time_zone)
    else:
        lunar_year = yy + 1
        b11 = get_lunar_month_11(yy + 1, time_zone)
    lunar_day = day_number - month_start + 1
    diff = int((month_start - a11) / 29)
    lunar_leap = False
    lunar_month = diff + 11
    if b11 - a11 > 365:
        leap_month_diff = get_leap_month_offset(a11, time_zone)
        if diff >= leap_month_diff:
            lunar_month = diff + 10
            if diff == leap_month_diff:
                lunar_leap = True
    if lunar_month > 12:
        lunar_month -= 12
    if lunar_month >= 11 and diff < 4:
        lunar_year -= 1
    return LunarDate(day=lunar_day, month=lunar_month, year=lunar_year, is_leap=lunar_leap)


def convert_lunar_to_solar(
    lunar_day: int,
    lunar_month: int,
    lunar_year: int,
    lunar_leap: bool = False,
    time_zone: float = 7.0,
) -> date:
    """Convert Vietnamese Lunar date back to Solar date."""
    if lunar_month < 11:
        a11 = get_lunar_month_11(lunar_year - 1, time_zone)
        b11 = get_lunar_month_11(lunar_year, time_zone)
    else:
        a11 = get_lunar_month_11(lunar_year, time_zone)
        b11 = get_lunar_month_11(lunar_year + 1, time_zone)

    k = int(0.5 + (a11 - 2415021.076998695) / 29.530588853)
    off = lunar_month - 11
    if off < 0:
        off += 12
    if b11 - a11 > 365:
        leap_off = get_leap_month_offset(a11, time_zone)
        leap_month = leap_off - 2
        if leap_month < 0:
            leap_month += 12
        if lunar_leap and lunar_month != leap_month:
            raise ValueError(f"Năm {lunar_year} không có tháng {lunar_month} nhuận.")
        if lunar_leap or off >= leap_off:
            off += 1
    month_start = get_new_moon_day(k + off, time_zone)
    dd, mm, yy = jd_to_date(month_start + lunar_day - 1)
    return date(yy, mm, dd)


def sexagenary_index_from_indices(can_idx: int, chi_idx: int) -> int:
    """Return 0..59 index in the 60 Hoa Giáp cycle from Can (0..9) and Chi (0..11)."""
    for idx in range(60):
        if idx % 10 == can_idx and idx % 12 == chi_idx:
            return idx
    raise ValueError(f"Invalid Can/Chi pair parity: {can_idx}, {chi_idx}")


def get_year_can_chi_indices(lunar_year: int) -> Tuple[int, int]:
    """Return (can_idx, chi_idx) for a given lunar year."""
    return (lunar_year + 6) % 10, (lunar_year + 8) % 12


def get_year_can_chi_name(lunar_year: int) -> str:
    """Return formatted Can Chi string (e.g. 'Giáp Thìn') for a lunar year."""
    c, z = get_year_can_chi_indices(lunar_year)
    return f"{CAN[c]} {CHI[z]}"


def get_hac_than_direction(sexagenary_idx: int) -> str:
    """Return Hạc Thần direction for a 60 Hoa Giáp day index (0..59)."""
    for (start, end), direction in HAC_THAN_SEGMENTS:
        if start <= sexagenary_idx <= end:
            return direction
    return "Tại Thiên (Không phạm hướng đất)"


def get_solar_term_info(jd: int, time_zone: float = 7.0) -> Tuple[str, bool, int, int]:
    """Compute (solar_term_name, is_transition_day, month_chi_idx, month_num_1_to_12).

    In Ngọc Hạp Thông Thư, 12 Trực depend on the Solar Term Month (Tiết Khí):
    Lập Xuân (315°) begins month 1 (Dần), Kinh Trập (345°) begins month 2 (Mão), etc.
    """
    lon_start = get_sun_longitude_deg(jd - 0.5 - time_zone / 24.0)
    lon_noon = get_sun_longitude_deg(jd - time_zone / 24.0)
    lon_end = get_sun_longitude_deg(jd + 0.5 - time_zone / 24.0)

    sector_start = int(lon_start // 15) % 24
    sector_end = int(lon_end // 15) % 24
    is_transition = sector_start != sector_end
    term_idx = sector_end if is_transition else int(lon_noon // 15) % 24
    solar_term_name = SOLAR_TERMS_24[term_idx]

    # Use end-of-day longitude on exact Tiết transition days so the new Tiết applies on that day,
    # and noon longitude otherwise.
    ref_lon = lon_end if is_transition else lon_noon
    month_num = (int((ref_lon - 315.0) % 360.0) // 30) + 1
    month_chi_idx = (month_num + 1) % 12  # month 1 -> 2 (Dần), ..., month 12 -> 1 (Sửu)
    return solar_term_name, is_transition, month_chi_idx, month_num


def get_day_calendar_info(target_date: date, time_zone: float = 7.0) -> DayCalendarInfo:
    """Build complete astronomical & traditional Vietnamese calendar metadata for a solar date."""
    jd = jd_from_date(target_date.day, target_date.month, target_date.year)
    lunar = convert_solar_to_lunar(target_date.day, target_date.month, target_date.year, time_zone)

    y_can_idx, y_chi_idx = get_year_can_chi_indices(lunar.year)
    m_chi_idx = (lunar.month + 1) % 12
    m_can_idx = ((y_can_idx % 5) * 2 + 2 + (lunar.month - 1)) % 10

    d_can_idx = (jd + 9) % 10
    d_chi_idx = (jd + 1) % 12
    sexagenary_idx = sexagenary_index_from_indices(d_can_idx, d_chi_idx)

    solar_term, is_transition, term_m_chi_idx, term_m_num = get_solar_term_info(jd, time_zone)
    truc_idx = (d_chi_idx - term_m_chi_idx) % 12
    star_idx = (jd + 11) % 28

    start_chi = THANH_LONG_START_CHI[lunar.month]
    spirit_idx = (d_chi_idx - start_chi) % 12
    spirit_name, is_hoang_dao = SPIRITS_12[spirit_idx]

    # Hours in the day
    hour_group = (d_chi_idx % 6) + 1
    hour_start_chi = THANH_LONG_START_CHI[hour_group]
    hours: List[HourInfo] = []
    for h_chi in range(12):
        h_can = ((d_can_idx % 5) * 2 + h_chi) % 10
        h_spirit_idx = (h_chi - hour_start_chi) % 12
        h_spirit_name, h_hd = SPIRITS_12[h_spirit_idx]
        hours.append(
            HourInfo(
                chi_index=h_chi,
                chi_name=CHI[h_chi],
                can_chi=f"{CAN[h_can]} {CHI[h_chi]}",
                time_range=HOUR_RANGES[h_chi],
                spirit_name=h_spirit_name,
                is_hoang_dao=h_hd,
            )
        )

    # Clashing zodiac (Lục xung + Thiên Can tương khắc opposite)
    clashing_chi = (d_chi_idx + 6) % 12
    clashing_can = (d_can_idx + 4) % 10 if (d_can_idx % 2 == 0) else (d_can_idx + 6) % 10
    # Ensure parity matches for valid 60 Hoa Giáp clashing age
    if clashing_can % 2 != clashing_chi % 2:
        clashing_can = (clashing_can + 1) % 10

    return DayCalendarInfo(
        solar_date=target_date,
        jd=jd,
        weekday_vi=WEEKDAY_NAMES_VI[target_date.weekday()],
        lunar=lunar,
        year_can_idx=y_can_idx,
        year_chi_idx=y_chi_idx,
        month_can_idx=m_can_idx,
        month_chi_idx=m_chi_idx,
        day_can_idx=d_can_idx,
        day_chi_idx=d_chi_idx,
        year_can_chi=f"{CAN[y_can_idx]} {CHI[y_chi_idx]}",
        month_can_chi=f"{CAN[m_can_idx]} {CHI[m_chi_idx]}",
        day_can_chi=f"{CAN[d_can_idx]} {CHI[d_chi_idx]}",
        sexagenary_index=sexagenary_idx,
        solar_term=solar_term,
        is_solar_term_transition=is_transition,
        solar_term_month_chi_idx=term_m_chi_idx,
        solar_term_month_num=term_m_num,
        truc_idx=truc_idx,
        truc_name=TRUC_12_NAMES[truc_idx],
        star_idx=star_idx,
        star_name=STARS_28_NAMES[star_idx],
        spirit_name=spirit_name,
        is_hoang_dao=is_hoang_dao,
        hy_than=HY_THAN_BY_CAN[d_can_idx],
        tai_than=TAI_THAN_BY_CAN[d_can_idx],
        hac_than=get_hac_than_direction(sexagenary_idx),
        clashing_chi_idx=clashing_chi,
        clashing_can_chi=f"{CAN[clashing_can]} {CHI[clashing_chi]}",
        hours=tuple(hours),
    )


def iter_dates(start_date: date, end_date: date):
    """Yield every date from start_date to end_date inclusive."""
    cur = start_date
    while cur <= end_date:
        yield cur
        cur += timedelta(days=1)
