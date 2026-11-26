"""In-Day Action Plan Engine: Optimal Hours, Directions, Opening/Helper Ages, Rituals & ICS Export."""

from __future__ import annotations

from datetime import date, datetime, timedelta, timezone
from typing import Any, Dict, List, Optional

from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from backend.db.models import Affair83, AffairBaseDay, RitualGuide
from backend.engine.astro_profile import (
    AstroProfileInfo,
    build_astro_profile,
    evaluate_chi_relation,
    evaluate_element_relation,
)
from backend.engine.lunar_solar import get_day_calendar_info, get_hour_period_meta
from backend.engine.scoring_83 import _load_knowledge_cache, score_single_day


def _suggest_opening_partner_ages(
    day_chi_idx: int,
    day_element: str,
    owner: Optional[AstroProfileInfo],
    reference_year: int,
) -> List[Dict[str, Any]]:
    """Find top 5 birth years harmonious with both the chosen day and the homeowner."""
    candidates: List[Dict[str, Any]] = []
    for birth_year in range(reference_year - 60, reference_year - 21):
        cand = build_astro_profile(birth_year, 6, 1, "male")
        d_code, d_delta, d_label = evaluate_chi_relation(cand.chi_idx, day_chi_idx)
        if d_code in ("luc_xung", "luc_hai"):
            continue
        d_el = evaluate_element_relation(cand.element, day_element)
        if d_el == "tuong_khac":
            continue

        score = 5.0 + d_delta + (1.0 if d_el == "tuong_sinh" else 0.3)
        reasons = []
        if d_code in ("luc_hop", "tam_hop"):
            reasons.append(f"Tuổi {cand.can_chi_year} {d_label} với ngày")
        if d_el == "tuong_sinh":
            reasons.append(f"Mệnh {cand.element} tương sinh với ngày ({day_element})")

        if owner is not None:
            o_code, o_delta, o_label = evaluate_chi_relation(cand.chi_idx, owner.chi_idx)
            if o_code == "luc_xung":
                continue
            o_el = evaluate_element_relation(cand.element, owner.element)
            if o_el == "tuong_khac":
                continue
            score += o_delta + (1.0 if o_el == "tuong_sinh" else 0.2)
            if o_code in ("luc_hop", "tam_hop"):
                reasons.append(f"{o_label} với gia chủ")
            if o_el == "tuong_sinh":
                reasons.append(f"Hỗ trợ mệnh gia chủ ({owner.element})")

        if not reasons:
            reasons.append(f"Bình hòa Can Chi & Ngũ hành ({cand.nap_am})")

        candidates.append(
            {
                "birth_year": birth_year,
                "can_chi": cand.can_chi_year,
                "con_giap": cand.con_giap,
                "nap_am": cand.nap_am,
                "element": cand.element,
                "score": round(score, 2),
                "reasons": reasons,
            }
        )

    candidates.sort(key=lambda item: (-item["score"], -item["birth_year"]))
    # Deduplicate by can_chi to offer diverse zodiac recommendations
    unique: List[Dict[str, Any]] = []
    seen_chi = set()
    for item in candidates:
        if item["can_chi"] not in seen_chi:
            unique.append(item)
            seen_chi.add(item["can_chi"])
        if len(unique) >= 5:
            break
    return unique


def build_action_plan(
    db: Session,
    target_date: date,
    affair_id: int,
    birth_year: Optional[int] = None,
    gender: str = "male",
) -> Dict[str, Any]:
    """Generate the complete 'Kịch bản Hành sự Trong Ngày' for a finalized date & affair."""
    affair = db.scalar(
        select(Affair83)
        .options(joinedload(Affair83.category))
        .where(Affair83.order_index == affair_id)
    )
    if affair is None:
        raise ValueError(f"Không tìm thấy vụ việc số {affair_id}.")

    base_rows = db.scalars(select(AffairBaseDay).where(AffairBaseDay.affair_id == affair.id)).all()
    base_weights = {row.sexagenary_id: (row.priority_weight, row.note) for row in base_rows}
    cache = _load_knowledge_cache(db)
    owner = build_astro_profile(birth_year, 6, 1, gender) if birth_year else None

    cal = get_day_calendar_info(target_date)
    day_eval = score_single_day(cal, affair, base_weights, cache, owner)

    # Filter & rank Hoàng Đạo hours: strongly prioritize practical daytime hours & owner harmony
    optimal_hours: List[Dict[str, Any]] = []
    for h in cal.hours:
        if not h.is_hoang_dao:
            continue
        period_label, is_daytime, daytime_bonus = get_hour_period_meta(h.chi_index)
        clashes_owner = False
        owner_note = "Giờ Hoàng Đạo cát lành"
        rank_bonus = 0.0
        if owner is not None:
            chi_code, _, chi_label = evaluate_chi_relation(h.chi_index, owner.chi_idx)
            if chi_code == "luc_xung":
                clashes_owner = True
                owner_note = f"Xung tuổi gia chủ ({chi_label}) — nên tránh"
                rank_bonus = -10.0
            elif chi_code in ("luc_hop", "tam_hop"):
                owner_note = f"Rất hợp tuổi gia chủ ({chi_label})"
                rank_bonus = 2.0
        if not clashes_owner and h.chi_index in (0, 1, 2, 11):
            owner_note = f"{owner_note} · Giờ đêm (ít dùng hành lễ)"

        optimal_hours.append(
            {
                "chi_index": h.chi_index,
                "chi_name": h.chi_name,
                "can_chi": h.can_chi,
                "time_range": h.time_range,
                "spirit_name": h.spirit_name,
                "period_label": period_label,
                "is_daytime": is_daytime,
                "clashes_owner": clashes_owner,
                "note": owner_note,
                "is_top_recommended": False,
                "_sort": rank_bonus + daytime_bonus,
            }
        )

    optimal_hours.sort(key=lambda item: (-item["_sort"], item["chi_index"]))
    top_count = 0
    for item in optimal_hours:
        item.pop("_sort", None)
        if not item["clashes_owner"] and top_count < 3:
            item["is_top_recommended"] = True
            top_count += 1

    # Directions intersection with Bát Trạch
    day_directions: Dict[str, Any] = {
        "hy_than": cal.hy_than,
        "tai_than": cal.tai_than,
        "hac_than": cal.hac_than,
        "owner_bat_trach_good": owner.good_directions if owner else [],
        "owner_bat_trach_bad": owner.bad_directions if owner else [],
        "synergy_directions": [],
    }
    if owner is not None:
        good_dir_names = {d["direction"] for d in owner.good_directions}
        synergy = []
        if cal.hy_than in good_dir_names:
            synergy.append(f"Hướng {cal.hy_than} (Hỷ Thần trùng hướng tốt Bát Trạch)")
        if cal.tai_than in good_dir_names and cal.tai_than != cal.hy_than:
            synergy.append(f"Hướng {cal.tai_than} (Tài Thần trùng hướng tốt Bát Trạch)")
        day_directions["synergy_directions"] = synergy

    # Helper / Opening partner ages
    from backend.db.data_stars_truc import NAP_AM_30

    _, exact_day_element = NAP_AM_30[cal.sexagenary_index // 2]
    partner_ages = _suggest_opening_partner_ages(
        cal.day_chi_idx, exact_day_element, owner, target_date.year
    )

    # Ritual guide from DB
    ritual = db.scalar(
        select(RitualGuide).where(RitualGuide.group_code == affair.ritual_group_code)
    )
    ritual_payload = (
        {
            "title": ritual.title,
            "offerings_checklist": ritual.offerings_checklist,
            "prayer_text": ritual.prayer_text,
            "execution_tips": ritual.execution_tips,
        }
        if ritual
        else {
            "title": "Nghi lễ chuẩn bị",
            "offerings_checklist": [],
            "prayer_text": "",
            "execution_tips": [],
        }
    )

    return {
        "affair": {
            "order_index": affair.order_index,
            "classic_name": affair.classic_name,
            "modern_name": affair.modern_name,
            "category": affair.category.name,
            "caution_notes": affair.caution_notes,
        },
        "day_evaluation": day_eval,
        "optimal_hours": optimal_hours,
        "directions": day_directions,
        "suggested_partner_ages": partner_ages,
        "ritual_guide": ritual_payload,
    }


def generate_ics_content(action_plan: Dict[str, Any]) -> str:
    """Create a valid RFC-5545 iCalendar (.ics) file for Google Calendar import."""
    day_eval = action_plan["day_evaluation"]
    affair = action_plan["affair"]
    target_d = date.fromisoformat(day_eval["solar_date"])

    top_hours = [h for h in action_plan["optimal_hours"] if h["is_top_recommended"]]
    chosen_hour = top_hours[0] if top_hours else action_plan["optimal_hours"][0]

    # Parse start/end hour from "HH:MM–HH:MM"
    start_str, end_str = chosen_hour["time_range"].split("–")
    sh, sm = map(int, start_str.split(":"))
    eh, em = map(int, end_str.split(":"))

    if sh == 23:
        start_dt = datetime(target_d.year, target_d.month, target_d.day, 23, 0)
        end_dt = start_dt + timedelta(hours=2)
    else:
        start_dt = datetime(target_d.year, target_d.month, target_d.day, sh, sm)
        end_dt = datetime(target_d.year, target_d.month, target_d.day, eh, em)

    hours_summary = ", ".join(f"{h['chi_name']} ({h['time_range']})" for h in top_hours)
    offerings = "; ".join(
        f"{o['item']} ({o['quantity']})"
        for o in action_plan["ritual_guide"].get("offerings_checklist", [])
    )
    desc_lines = [
        f"Đại sự: {affair['modern_name']} (Vụ số {affair['order_index']} - {affair['classic_name']})",
        f"Âm lịch: {day_eval['lunar_date']['display']} - Ngày {day_eval['can_chi']['day']}",
        f"Điểm Trạch Cát: {day_eval['score']}/10 ({day_eval['tier']})",
        f"Giờ Hoàng Đạo tối ưu: {hours_summary}",
        f"Hướng Hỷ Thần: {action_plan['directions']['hy_than']} | Tài Thần: {action_plan['directions']['tai_than']} | Tránh Hạc Thần: {action_plan['directions']['hac_than']}",
        f"Lễ vật gợi ý: {offerings}",
    ]
    description_escaped = "\\n".join(desc_lines)
    summary = f"[Trạch Cát {day_eval['score']}/10] {affair['modern_name']}"
    uid = f"ngochap-{affair['order_index']}-{day_eval['solar_date']}@trachcat.local"
    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")

    lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Ngoc Hap Trach Cat//MVP 1.0//VI",
        "CALSCALE:GREGORIAN",
        "BEGIN:VEVENT",
        f"UID:{uid}",
        f"DTSTAMP:{stamp}",
        f"DTSTART;TZID=Asia/Ho_Chi_Minh:{start_dt.strftime('%Y%m%dT%H%M%S')}",
        f"DTEND;TZID=Asia/Ho_Chi_Minh:{end_dt.strftime('%Y%m%dT%H%M%S')}",
        f"SUMMARY:{summary}",
        f"DESCRIPTION:{description_escaped}",
        "END:VEVENT",
        "END:VCALENDAR",
    ]
    return "\r\n".join(lines) + "\r\n"
