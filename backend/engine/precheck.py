"""Pre-Check Engine: Tam Tai, Kim Lâu, Hoang Ốc, Borrowed Age (Mượn Tuổi) & 2-Person Compatibility."""

from __future__ import annotations

from typing import Any, Dict, List, Optional

from backend.engine.astro_profile import (
    CAN_HOP_PAIRS,
    CAN_XUNG_PAIRS,
    EAST_GROUP_CUNG,
    AstroProfileInfo,
    build_astro_profile,
    evaluate_chi_relation,
    evaluate_element_relation,
)
from backend.engine.lunar_solar import CAN, CHI, get_year_can_chi_indices

# Tam Tai cycles mapped by birth year Earthly Branch index -> list of 3 bad year Chi indices
TAM_TAI_BY_CHI: Dict[int, List[int]] = {
    8: [2, 3, 4],   # Thân, Tý, Thìn -> Dần, Mão, Thìn
    0: [2, 3, 4],
    4: [2, 3, 4],
    2: [8, 9, 10],  # Dần, Ngọ, Tuất -> Thân, Dậu, Tuất
    6: [8, 9, 10],
    10: [8, 9, 10],
    5: [11, 0, 1],  # Tỵ, Dậu, Sửu -> Hợi, Tý, Sửu
    9: [11, 0, 1],
    1: [11, 0, 1],
    11: [5, 6, 7],  # Hợi, Mão, Mùi -> Tỵ, Ngọ, Mùi
    3: [5, 6, 7],
    7: [5, 6, 7],
}

KIM_LAU_MAP: Dict[int, str] = {
    1: "Kim Lâu Thân (kỵ bản thân gia chủ)",
    3: "Kim Lâu Thê (kỵ người phối ngẫu)",
    6: "Kim Lâu Tử (kỵ con cái)",
    8: "Kim Lâu Súc (kỵ gia súc, kinh tế làm ăn)",
}

HOANG_OC_PALACES: List[Dict[str, Any]] = [
    {"index": 0, "name": "Nhất Cát", "is_bad": False, "note": "An cư thông đạt, rất tốt để làm nhà."},
    {"index": 1, "name": "Nhì Nghi", "is_bad": False, "note": "Hưng vượng giàu có, rất tốt để làm nhà."},
    {"index": 2, "name": "Tam Địa Sát", "is_bad": True, "note": "Bất lợi sức khỏe, nên tránh hoặc mượn tuổi."},
    {"index": 3, "name": "Tứ Tấn Tài", "is_bad": False, "note": "Phúc lộc tới, rất tốt để làm nhà."},
    {"index": 4, "name": "Ngũ Thọ Tử", "is_bad": True, "note": "Sinh ly tử biệt, chia rẽ; cần tránh hoặc mượn tuổi."},
    {"index": 5, "name": "Lục Hoang Ốc", "is_bad": True, "note": "Khó thành đạt, lạnh lẽo; nên tránh hoặc mượn tuổi."},
]


def _check_tam_tai(birth_chi_idx: int, target_chi_idx: int) -> Dict[str, Any]:
    bad_chis = TAM_TAI_BY_CHI[birth_chi_idx]
    is_violated = target_chi_idx in bad_chis
    bad_names = [CHI[i] for i in bad_chis]
    return {
        "violated": is_violated,
        "status": "Phạm Tam Tai" if is_violated else "Không phạm Tam Tai",
        "bad_years_chi": bad_names,
        "detail": (
            f"Tuổi {CHI[birth_chi_idx]} gặp hạn Tam Tai vào các năm {', '.join(bad_names)} "
            f"(năm dự kiến là năm {CHI[target_chi_idx]})."
        ),
    }


def _check_kim_lau(age_mu: int) -> Dict[str, Any]:
    rem = age_mu % 9
    label = KIM_LAU_MAP.get(rem)
    is_violated = label is not None
    return {
        "violated": is_violated,
        "remainder": rem,
        "status": f"Phạm {label}" if is_violated else "Không phạm Kim Lâu",
        "detail": (
            f"Tuổi mụ {age_mu} chia 9 dư {rem}"
            + (f" — rơi vào cung {label}." if is_violated else " (ngoài các dư 1, 3, 6, 8) nên an toàn.")
        ),
    }


def _check_hoang_oc(age_mu: int) -> Dict[str, Any]:
    if age_mu < 10:
        idx = (age_mu - 1) % 6
    else:
        tens = age_mu // 10
        ones = age_mu % 10
        idx = (tens + ones - 1) % 6
    palace = HOANG_OC_PALACES[idx]
    return {
        "violated": palace["is_bad"],
        "palace_name": palace["name"],
        "status": f"Phạm {palace['name']}" if palace["is_bad"] else f"Đắc cung {palace['name']}",
        "detail": f"Tuổi mụ {age_mu} rơi vào cung {palace['name']}: {palace['note']}",
    }


def check_house_building_year(
    birth_year: int,
    target_year: int,
    gender: str = "male",
    birth_month: int = 6,
    birth_day: int = 1,
    include_suggestions: bool = True,
) -> Dict[str, Any]:
    """Evaluate Tam Tai, Kim Lâu, Hoang Ốc and suggest good years + borrowed ages if violated."""
    owner = build_astro_profile(birth_year, birth_month, birth_day, gender)
    age_mu = target_year - owner.lunar_birth_year + 1
    target_can_idx, target_chi_idx = get_year_can_chi_indices(target_year)
    target_can_chi = f"{CAN[target_can_idx]} {CHI[target_chi_idx]}"

    tam_tai = _check_tam_tai(owner.chi_idx, target_chi_idx)
    kim_lau = _check_kim_lau(age_mu)
    hoang_oc = _check_hoang_oc(age_mu)

    violated_count = sum([tam_tai["violated"], kim_lau["violated"], hoang_oc["violated"]])
    is_good = violated_count == 0
    if is_good:
        verdict = "Đại Cát — Tuổi đẹp làm nhà"
        recommendation = "Gia chủ không phạm cả Tam Tai, Kim Lâu và Hoang Ốc trong năm này; có thể tự đứng tên động thổ."
    elif violated_count == 1 and not hoang_oc["violated"] and not kim_lau["violated"]:
        verdict = "Cân nhắc — Phạm nhẹ Tam Tai"
        recommendation = "Chỉ phạm Tam Tai, vẫn nên mượn tuổi người thân hợp mệnh để đứng lễ động thổ cho trọn vẹn an tâm."
    else:
        verdict = "Nên Mượn Tuổi hoặc Dời Năm"
        recommendation = "Gia chủ phạm hạn nặng trong năm dự kiến. Khuyến nghị chọn năm đẹp gần nhất hoặc thực hiện nghi thức Mượn Tuổi động thổ."

    next_good_years: List[Dict[str, Any]] = []
    borrowed_ages: List[Dict[str, Any]] = []

    if include_suggestions:
        # Find next 3 clean years within 25 years
        for y in range(target_year, target_year + 25):
            y_can, y_chi = get_year_can_chi_indices(y)
            y_age = y - owner.lunar_birth_year + 1
            if y_age < 18:
                continue
            tt = _check_tam_tai(owner.chi_idx, y_chi)
            kl = _check_kim_lau(y_age)
            ho = _check_hoang_oc(y_age)
            if not tt["violated"] and not kl["violated"] and not ho["violated"]:
                next_good_years.append(
                    {
                        "year": y,
                        "can_chi": f"{CAN[y_can]} {CHI[y_chi]}",
                        "age_mu": y_age,
                        "hoang_oc_palace": ho["palace_name"],
                    }
                )
            if len(next_good_years) >= 3:
                break

        # Suggest top 6 borrowed ages (25..68 age_mu) clean of all 3 taboos & harmonious with owner
        candidates: List[Dict[str, Any]] = []
        for cand_birth in range(target_year - 67, target_year - 23):
            cand = build_astro_profile(cand_birth, 6, 1, "male")
            c_age = target_year - cand.lunar_birth_year + 1
            tt = _check_tam_tai(cand.chi_idx, target_chi_idx)
            kl = _check_kim_lau(c_age)
            ho = _check_hoang_oc(c_age)
            if tt["violated"] or kl["violated"] or ho["violated"]:
                continue

            chi_code, chi_delta, chi_label = evaluate_chi_relation(cand.chi_idx, owner.chi_idx)
            if chi_code == "luc_xung":
                continue
            el_rel = evaluate_element_relation(cand.element, owner.element)
            if el_rel == "tuong_khac":
                continue

            rank_score = 5.0 + chi_delta + (1.5 if el_rel == "tuong_sinh" else 0.5)
            if ho["palace_name"] in ("Nhất Cát", "Tứ Tấn Tài"):
                rank_score += 0.5
            reasons = [f"Đắc cung {ho['palace_name']}"]
            if chi_code in ("luc_hop", "tam_hop"):
                reasons.append(chi_label)
            if el_rel == "tuong_sinh":
                reasons.append(f"Mệnh {cand.element} tương sinh gia chủ ({owner.element})")
            elif el_rel == "binh_hoa":
                reasons.append(f"Mệnh {cand.element} bình hòa với gia chủ")

            candidates.append(
                {
                    "birth_year": cand_birth,
                    "can_chi": cand.can_chi_year,
                    "age_mu": c_age,
                    "nap_am": cand.nap_am,
                    "element": cand.element,
                    "hoang_oc_palace": ho["palace_name"],
                    "compatibility_score": round(rank_score, 2),
                    "reasons": reasons,
                }
            )

        candidates.sort(key=lambda item: (-item["compatibility_score"], abs(item["age_mu"] - 42)))
        borrowed_ages = candidates[:6]

    return {
        "owner": {
            "birth_year": birth_year,
            "lunar_birth_year": owner.lunar_birth_year,
            "can_chi_year": owner.can_chi_year,
            "nap_am": owner.nap_am,
            "element": owner.element,
            "cung_phi": owner.cung_phi,
            "menh_quai": owner.menh_quai,
        },
        "target_year": target_year,
        "target_can_chi": target_can_chi,
        "age_mu": age_mu,
        "is_good_year": is_good,
        "verdict": verdict,
        "recommendation": recommendation,
        "checks": {
            "tam_tai": tam_tai,
            "kim_lau": kim_lau,
            "hoang_oc": hoang_oc,
        },
        "next_good_years": next_good_years,
        "borrowed_ages_suggestions": borrowed_ages,
    }


def check_two_person_compatibility(
    person_a_year: int,
    person_a_gender: str,
    person_b_year: int,
    person_b_gender: str,
    purpose: str = "marriage",
) -> Dict[str, Any]:
    """Score compatibility across Nạp Âm, Thiên Can, Địa Chi, and Cung Phi Bát Trạch."""
    pa = build_astro_profile(person_a_year, 6, 1, person_a_gender)
    pb = build_astro_profile(person_b_year, 6, 1, person_b_gender)

    # 1. Nạp Âm (max 3.0)
    el_rel = evaluate_element_relation(pa.element, pb.element)
    if el_rel == "tuong_sinh":
        el_score, el_status, el_note = 3.0, "Tương Sinh (Đại Cát)", f"{pa.nap_am} ({pa.element}) và {pb.nap_am} ({pb.element}) tương sinh hỗ trợ nhau."
    elif el_rel == "binh_hoa":
        el_score, el_status, el_note = 2.2, "Bình Hòa (Tốt)", f"Hai mệnh {pa.element} – {pb.element} cân bằng, hòa hợp."
    else:
        el_score, el_status, el_note = 0.8, "Tương Khắc (Cần hóa giải)", f"Ngũ hành {pa.element} và {pb.element} khắc chế nhẹ, cần chọn ngày cưới/hợp tác trung hòa."

    # 2. Thiên Can (max 2.0)
    can_pair = (min(pa.can_idx, pb.can_idx), max(pa.can_idx, pb.can_idx))
    if can_pair in CAN_HOP_PAIRS:
        can_score, can_status = 2.0, f"Thiên Can Nhị Hợp ({CAN[pa.can_idx]} – {CAN[pb.can_idx]})"
        can_note = "Thiên Can hóa hợp giúp đồng thuận tư tưởng, dễ chung chí hướng."
    elif can_pair in CAN_XUNG_PAIRS:
        can_score, can_status = 0.5, f"Thiên Can Xung ({CAN[pa.can_idx]} – {CAN[pb.can_idx]})"
        can_note = "Hai Thiên Can có phần đối nghịch, cần nhường nhịn và phân định vai trò rõ ràng."
    else:
        can_score, can_status = 1.4, f"Thiên Can Bình Hòa ({CAN[pa.can_idx]} – {CAN[pb.can_idx]})"
        can_note = "Hai Thiên Can không xung khắc, giữ thế ổn định trong giao tiếp và hợp tác."

    # 3. Địa Chi (max 2.5)
    chi_code, _, chi_label = evaluate_chi_relation(pa.chi_idx, pb.chi_idx)
    if chi_code in ("luc_hop", "tam_hop"):
        chi_score = 2.5
        chi_note = "Con giáp tương hợp mạnh, hỗ trợ tốt về nhân duyên, gia đạo và quý nhân."
    elif chi_code == "binh":
        chi_score = 1.6
        chi_note = "Địa Chi không phạm Lục Xung hay Lục Hại, nếp sinh hoạt tương đối hài hòa."
    elif chi_code in ("luc_hai", "tuong_hinh"):
        chi_score = 0.9
        chi_note = "Địa Chi có nét khắc nhẹ, nên chọn ngày Tam Hợp hoặc Thiên Đức để hóa giải khi hành lễ."
    else:
        chi_score = 0.3
        chi_note = "Địa Chi trực xung, cần chọn ngày Hoàng Đạo có cát tinh hòa giải (Thiên Đức, Nguyệt Đức)."

    # 4. Cung Phi Bát Trạch (max 2.5)
    same_group = (pa.cung_phi in EAST_GROUP_CUNG) == (pb.cung_phi in EAST_GROUP_CUNG)
    if same_group:
        cung_score = 2.5
        cung_status = f"Đồng {pa.menh_quai} ({pa.cung_phi} & {pb.cung_phi}) — Tốt"
        cung_note = f"Cùng thuộc {pa.menh_quai}, thuận lợi khi chọn chung hướng nhà, hướng bàn làm việc."
    else:
        cung_score = 1.0
        cung_status = f"Khác nhóm Mệnh ({pa.cung_phi} vs {pb.cung_phi}) — Trung bình"
        cung_note = "Khác Đông/Tây Tứ Mệnh, có thể cân bằng bằng cách bố trí hướng bếp theo người phối ngẫu."

    total = round(min(10.0, el_score + can_score + chi_score + cung_score), 1)
    if total >= 8.0:
        verdict = "Đại Cát — Rất tương hợp"
    elif total >= 6.5:
        verdict = "Thượng Cát — Tương hợp tốt"
    elif total >= 5.0:
        verdict = "Trung Bình — Có thể tiến hành khi chọn ngày đẹp"
    else:
        verdict = "Cần Chọn Ngày Cát Lợi Để Trung Hòa"

    return {
        "purpose": purpose,
        "person_a": {
            "birth_year": person_a_year,
            "can_chi_year": pa.can_chi_year,
            "nap_am": pa.nap_am,
            "element": pa.element,
            "cung_phi": pa.cung_phi,
            "menh_quai": pa.menh_quai,
        },
        "person_b": {
            "birth_year": person_b_year,
            "can_chi_year": pb.can_chi_year,
            "nap_am": pb.nap_am,
            "element": pb.element,
            "cung_phi": pb.cung_phi,
            "menh_quai": pb.menh_quai,
        },
        "total_score": total,
        "verdict": verdict,
        "layers": [
            {"layer": "Ngũ Hành Nạp Âm", "score": el_score, "max_score": 3.0, "status": el_status, "detail": el_note},
            {"layer": "Thiên Can", "score": can_score, "max_score": 2.0, "status": can_status, "detail": can_note},
            {"layer": "Địa Chi", "score": chi_score, "max_score": 2.5, "status": chi_label, "detail": chi_note},
            {"layer": "Cung Phi Bát Trạch", "score": cung_score, "max_score": 2.5, "status": cung_status, "detail": cung_note},
        ],
    }
