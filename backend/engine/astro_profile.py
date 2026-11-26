"""Personal astrological profile calculations (Nạp Âm, Cung Phi Bát Trạch, Day-Age Compatibility)."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Dict, List, Tuple

from backend.db.data_stars_truc import NAP_AM_30
from backend.engine.lunar_solar import (
    CAN,
    CHI,
    CON_GIAP,
    convert_solar_to_lunar,
    get_year_can_chi_indices,
    sexagenary_index_from_indices,
)

# 8 Trigrams (Bát Quái)
CUNG_PHI_NAMES: Dict[int, str] = {
    1: "Khảm",
    2: "Khôn",
    3: "Chấn",
    4: "Tốn",
    6: "Càn",
    7: "Đoài",
    8: "Cấn",
    9: "Ly",
}

CUNG_PHI_ELEMENT: Dict[str, str] = {
    "Khảm": "Thủy",
    "Khôn": "Thổ",
    "Chấn": "Mộc",
    "Tốn": "Mộc",
    "Càn": "Kim",
    "Đoài": "Kim",
    "Cấn": "Thổ",
    "Ly": "Hỏa",
}

EAST_GROUP_CUNG = {"Khảm", "Ly", "Chấn", "Tốn"}

# Bát Trạch directions per Cung Phi
# Order: Sinh Khí, Thiên Y, Diên Niên, Phục Vị | Tuyệt Mạng, Ngũ Quỷ, Lục Sát, Họa Hại
BAT_TRACH_DIRECTIONS: Dict[str, Dict[str, List[Dict[str, str]]]] = {
    "Càn": {
        "good": [
            {"direction": "Tây", "star": "Sinh Khí", "meaning": "Tài lộc, thăng tiến, vượng khí"},
            {"direction": "Đông Bắc", "star": "Thiên Y", "meaning": "Sức khỏe, quý nhân phù trợ"},
            {"direction": "Tây Nam", "star": "Diên Niên", "meaning": "Gia đạo hòa thuận, bền vững"},
            {"direction": "Tây Bắc", "star": "Phục Vị", "meaning": "Bình yên, vững tâm"},
        ],
        "bad": [
            {"direction": "Nam", "star": "Tuyệt Mạng", "meaning": "Đại hung, dễ hao tổn"},
            {"direction": "Đông", "star": "Ngũ Quỷ", "meaning": "Thị phi, trục trặc"},
            {"direction": "Bắc", "star": "Lục Sát", "meaning": "Xáo trộn tình cảm, công việc"},
            {"direction": "Đông Nam", "star": "Họa Hại", "meaning": "Trở ngại nhỏ"},
        ],
    },
    "Khảm": {
        "good": [
            {"direction": "Đông Nam", "star": "Sinh Khí", "meaning": "Tài lộc, thăng tiến"},
            {"direction": "Đông", "star": "Thiên Y", "meaning": "Sức khỏe, quý nhân"},
            {"direction": "Nam", "star": "Diên Niên", "meaning": "Hòa thuận, gắn kết"},
            {"direction": "Bắc", "star": "Phục Vị", "meaning": "Ổn định tinh thần"},
        ],
        "bad": [
            {"direction": "Tây Nam", "star": "Tuyệt Mạng", "meaning": "Tránh đặt bàn thờ, cửa chính"},
            {"direction": "Đông Bắc", "star": "Ngũ Quỷ", "meaning": "Dễ sinh bất hòa"},
            {"direction": "Tây Bắc", "star": "Lục Sát", "meaning": "Kém hanh thông"},
            {"direction": "Tây", "star": "Họa Hại", "meaning": "Trắc trở nhỏ"},
        ],
    },
    "Cấn": {
        "good": [
            {"direction": "Tây Nam", "star": "Sinh Khí", "meaning": "Phúc lộc, sinh sôi"},
            {"direction": "Tây Bắc", "star": "Thiên Y", "meaning": "Sức khỏe, trường thọ"},
            {"direction": "Tây", "star": "Diên Niên", "meaning": "Bền vững gia đạo"},
            {"direction": "Đông Bắc", "star": "Phục Vị", "meaning": "An ổn, tự chủ"},
        ],
        "bad": [
            {"direction": "Đông Nam", "star": "Tuyệt Mạng", "meaning": "Kỵ mở cửa, động thổ"},
            {"direction": "Bắc", "star": "Ngũ Quỷ", "meaning": "Bất ổn, hao tài"},
            {"direction": "Đông", "star": "Lục Sát", "meaning": "Thị phi"},
            {"direction": "Nam", "star": "Họa Hại", "meaning": "Mất hòa khí"},
        ],
    },
    "Chấn": {
        "good": [
            {"direction": "Nam", "star": "Sinh Khí", "meaning": "Vượng tài, danh vọng"},
            {"direction": "Bắc", "star": "Thiên Y", "meaning": "An khang, trợ lực"},
            {"direction": "Đông Nam", "star": "Diên Niên", "meaning": "Tốt cho quan hệ, hợp tác"},
            {"direction": "Đông", "star": "Phục Vị", "meaning": "Vững vàng sự nghiệp"},
        ],
        "bad": [
            {"direction": "Tây", "star": "Tuyệt Mạng", "meaning": "Hung hiểm"},
            {"direction": "Tây Bắc", "star": "Ngũ Quỷ", "meaning": "Khẩu thiệt, thị phi"},
            {"direction": "Đông Bắc", "star": "Lục Sát", "meaning": "Trắc trở"},
            {"direction": "Tây Nam", "star": "Họa Hại", "meaning": "Tiểu nhân quấy nhiễu"},
        ],
    },
    "Tốn": {
        "good": [
            {"direction": "Bắc", "star": "Sinh Khí", "meaning": "Tài khí dồi dào"},
            {"direction": "Nam", "star": "Thiên Y", "meaning": "Quý nhân, sức khỏe"},
            {"direction": "Đông", "star": "Diên Niên", "meaning": "Gia đạo an vui"},
            {"direction": "Đông Nam", "star": "Phục Vị", "meaning": "Thanh thản, bền bỉ"},
        ],
        "bad": [
            {"direction": "Đông Bắc", "star": "Tuyệt Mạng", "meaning": "Đại hung"},
            {"direction": "Tây Nam", "star": "Ngũ Quỷ", "meaning": "Hao tổn"},
            {"direction": "Tây", "star": "Lục Sát", "meaning": "Kém thuận"},
            {"direction": "Tây Bắc", "star": "Họa Hại", "meaning": "Trở ngại nhỏ"},
        ],
    },
    "Ly": {
        "good": [
            {"direction": "Đông", "star": "Sinh Khí", "meaning": "Hưng vượng công danh"},
            {"direction": "Đông Nam", "star": "Thiên Y", "meaning": "Bình an, khỏe mạnh"},
            {"direction": "Bắc", "star": "Diên Niên", "meaning": "Gắn kết bền lâu"},
            {"direction": "Nam", "star": "Phục Vị", "meaning": "Minh mẫn, tự tin"},
        ],
        "bad": [
            {"direction": "Tây Bắc", "star": "Tuyệt Mạng", "meaning": "Tránh hướng này"},
            {"direction": "Tây", "star": "Ngũ Quỷ", "meaning": "Dễ hao tài"},
            {"direction": "Tây Nam", "star": "Lục Sát", "meaning": "Bất hòa"},
            {"direction": "Đông Bắc", "star": "Họa Hại", "meaning": "Trắc trở"},
        ],
    },
    "Khôn": {
        "good": [
            {"direction": "Đông Bắc", "star": "Sinh Khí", "meaning": "Tích lũy điền sản"},
            {"direction": "Tây", "star": "Thiên Y", "meaning": "Phúc đức, sức khỏe"},
            {"direction": "Tây Bắc", "star": "Diên Niên", "meaning": "Thuận hòa, hậu thuẫn"},
            {"direction": "Tây Nam", "star": "Phục Vị", "meaning": "Vững chãi, an tâm"},
        ],
        "bad": [
            {"direction": "Bắc", "star": "Tuyệt Mạng", "meaning": "Kỵ mở hướng lớn"},
            {"direction": "Đông Nam", "star": "Ngũ Quỷ", "meaning": "Dễ sinh tranh chấp"},
            {"direction": "Nam", "star": "Lục Sát", "meaning": "Bất ổn"},
            {"direction": "Đông", "star": "Họa Hại", "meaning": "Trở ngại"},
        ],
    },
    "Đoài": {
        "good": [
            {"direction": "Tây Bắc", "star": "Sinh Khí", "meaning": "Tài lộc, cát tường"},
            {"direction": "Tây Nam", "star": "Thiên Y", "meaning": "Phúc thọ, quý nhân"},
            {"direction": "Đông Bắc", "star": "Diên Niên", "meaning": "Hòa hợp lâu dài"},
            {"direction": "Tây", "star": "Phục Vị", "meaning": "Tĩnh tại, tập trung"},
        ],
        "bad": [
            {"direction": "Đông", "star": "Tuyệt Mạng", "meaning": "Đại kỵ"},
            {"direction": "Nam", "star": "Ngũ Quỷ", "meaning": "Nóng nảy, thị phi"},
            {"direction": "Đông Nam", "star": "Lục Sát", "meaning": "Trắc trở"},
            {"direction": "Bắc", "star": "Họa Hại", "meaning": "Kém thuận"},
        ],
    },
}

ELEMENT_GENERATES: Dict[str, str] = {
    "Kim": "Thủy",
    "Thủy": "Mộc",
    "Mộc": "Hỏa",
    "Hỏa": "Thổ",
    "Thổ": "Kim",
}

ELEMENT_CONTROLS: Dict[str, str] = {
    "Kim": "Mộc",
    "Mộc": "Thổ",
    "Thổ": "Thủy",
    "Thủy": "Hỏa",
    "Hỏa": "Kim",
}

# Earthly Branch relationships
LUC_HOP_PAIRS = {(0, 1), (2, 11), (3, 10), (4, 9), (5, 8), (6, 7)}
TAM_HOP_GROUPS = ({8, 0, 4}, {11, 3, 7}, {2, 6, 10}, {5, 9, 1})
LUC_HAI_PAIRS = {(0, 7), (1, 6), (2, 5), (3, 4), (8, 11), (9, 10)}
TUONG_HINH_PAIRS = {(0, 3), (2, 5), (5, 8), (2, 8), (1, 10), (10, 7), (1, 7)}
TUONG_HINH_SELF = {4, 6, 9, 11}  # Thìn, Ngọ, Dậu, Hợi tự hình

# Heavenly Stem (Can) Hợp (0-5, 1-6, 2-7, 3-8, 4-9) & Xung (0-6, 1-7, 2-8, 3-9)
CAN_HOP_PAIRS = {(0, 5), (1, 6), (2, 7), (3, 8), (4, 9)}
CAN_XUNG_PAIRS = {(0, 6), (1, 7), (2, 8), (3, 9)}


@dataclass(frozen=True)
class AstroProfileInfo:
    solar_birth_year: int
    lunar_birth_year: int
    gender: str
    can_idx: int
    chi_idx: int
    can_chi_year: str
    con_giap: str
    sexagenary_index: int
    nap_am: str
    element: str
    cung_phi: str
    cung_phi_element: str
    menh_quai: str
    good_directions: List[Dict[str, str]]
    bad_directions: List[Dict[str, str]]


def compute_cung_phi(lunar_year: int, gender: str) -> str:
    """Compute exact Bát Trạch Cung Phi for any lunar year and gender."""
    offset = (lunar_year - 1900) % 9
    g = gender.strip().lower()
    if g in ("male", "nam", "m"):
        num = ((10 - offset - 1) % 9) + 1
        if num == 5:
            num = 2  # Khôn
    else:
        num = ((4 + offset) % 9) + 1
        if num == 5:
            num = 8  # Cấn
    return CUNG_PHI_NAMES[num]


def build_astro_profile(
    birth_year: int,
    birth_month: int = 6,
    birth_day: int = 1,
    gender: str = "male",
) -> AstroProfileInfo:
    """Construct complete astrological profile for a person."""
    lunar = convert_solar_to_lunar(birth_day, birth_month, birth_year)
    c_idx, z_idx = get_year_can_chi_indices(lunar.year)
    sex_idx = sexagenary_index_from_indices(c_idx, z_idx)
    nap_am, element = NAP_AM_30[sex_idx // 2]
    cung = compute_cung_phi(lunar.year, gender)
    menh_quai = "Đông Tứ Mệnh" if cung in EAST_GROUP_CUNG else "Tây Tứ Mệnh"
    dirs = BAT_TRACH_DIRECTIONS[cung]

    return AstroProfileInfo(
        solar_birth_year=birth_year,
        lunar_birth_year=lunar.year,
        gender="male" if gender.strip().lower() in ("male", "nam", "m") else "female",
        can_idx=c_idx,
        chi_idx=z_idx,
        can_chi_year=f"{CAN[c_idx]} {CHI[z_idx]}",
        con_giap=CON_GIAP[z_idx],
        sexagenary_index=sex_idx,
        nap_am=nap_am,
        element=element,
        cung_phi=cung,
        cung_phi_element=CUNG_PHI_ELEMENT[cung],
        menh_quai=menh_quai,
        good_directions=dirs["good"],
        bad_directions=dirs["bad"],
    )


def evaluate_element_relation(el_a: str, el_b: str) -> str:
    """Return relation string: tuong_sinh | binh_hoa | tuong_khac."""
    if el_a == el_b:
        return "binh_hoa"
    if ELEMENT_GENERATES[el_a] == el_b or ELEMENT_GENERATES[el_b] == el_a:
        return "tuong_sinh"
    if ELEMENT_CONTROLS[el_a] == el_b or ELEMENT_CONTROLS[el_b] == el_a:
        return "tuong_khac"
    return "binh_hoa"


def evaluate_chi_relation(chi_a: int, chi_b: int) -> Tuple[str, float, str]:
    """Evaluate Earthly Branch compatibility returning (code, score_delta, label_vi)."""
    if (chi_a + 6) % 12 == chi_b:
        return "luc_xung", -3.0, f"Lục Xung ({CHI[chi_a]} – {CHI[chi_b]})"
    pair = (min(chi_a, chi_b), max(chi_a, chi_b))
    if pair in LUC_HOP_PAIRS:
        return "luc_hop", 1.0, f"Lục Hợp ({CHI[chi_a]} – {CHI[chi_b]})"
    if any(chi_a in grp and chi_b in grp for grp in TAM_HOP_GROUPS) and chi_a != chi_b:
        return "tam_hop", 1.0, f"Tam Hợp ({CHI[chi_a]} – {CHI[chi_b]})"
    if pair in LUC_HAI_PAIRS:
        return "luc_hai", -1.0, f"Lục Hại ({CHI[chi_a]} – {CHI[chi_b]})"
    if pair in TUONG_HINH_PAIRS or (chi_a == chi_b and chi_a in TUONG_HINH_SELF):
        return "tuong_hinh", -0.75, f"Tương Hình ({CHI[chi_a]} – {CHI[chi_b]})"
    return "binh", 0.0, "Địa Chi bình hòa"


def evaluate_day_owner_compatibility(
    day_can_idx: int,
    day_chi_idx: int,
    day_sex_idx: int,
    owner: AstroProfileInfo,
) -> Dict[str, object]:
    """Evaluate compatibility between a candidate calendar day and the owner's profile."""
    day_nap_am, day_element = NAP_AM_30[day_sex_idx // 2]
    chi_code, chi_delta, chi_label = evaluate_chi_relation(day_chi_idx, owner.chi_idx)
    el_rel = evaluate_element_relation(day_element, owner.element)

    can_pair = (min(day_can_idx, owner.can_idx), max(day_can_idx, owner.can_idx))
    can_delta = 0.0
    can_label = "Thiên Can bình hòa"
    if can_pair in CAN_HOP_PAIRS:
        can_delta = 0.5
        can_label = f"Thiên Can Hợp ({CAN[day_can_idx]} – {CAN[owner.can_idx]})"
    elif can_pair in CAN_XUNG_PAIRS:
        can_delta = -0.5
        can_label = f"Thiên Can Xung ({CAN[day_can_idx]} – {CAN[owner.can_idx]})"

    el_delta = 0.5 if el_rel == "tuong_sinh" else (-0.5 if el_rel == "tuong_khac" else 0.0)
    el_label = (
        f"Nạp Âm Tương Sinh ({day_element} – {owner.element})"
        if el_rel == "tuong_sinh"
        else (
            f"Nạp Âm Tương Khắc ({day_element} – {owner.element})"
            if el_rel == "tuong_khac"
            else f"Nạp Âm Bình Hòa ({day_element})"
        )
    )

    total_delta = chi_delta + el_delta + can_delta
    clashes = chi_code == "luc_xung"
    return {
        "total_delta": round(total_delta, 2),
        "clashes_with_owner": clashes,
        "chi_relation": chi_code,
        "chi_label": chi_label,
        "can_label": can_label,
        "element_label": el_label,
        "day_nap_am": day_nap_am,
        "day_element": day_element,
    }
