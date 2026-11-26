"""Ngọc Hạp Thông Thư 83-Affair Scoring Engine, Heatmap & Date Comparator."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date
from typing import Any, Dict, List, Optional, Tuple

from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from backend.db.models import (
    Affair83,
    AffairBaseDay,
    Star28,
    TabooRule,
    ThanSatRule,
    Truc12,
)
from backend.engine.astro_profile import (
    AstroProfileInfo,
    build_astro_profile,
    evaluate_chi_relation,
    evaluate_day_owner_compatibility,
)
from backend.engine.lunar_solar import (
    DayCalendarInfo,
    get_day_calendar_info,
    get_hour_period_meta,
    iter_dates,
)


@dataclass
class KnowledgeCache:
    """In-memory view of Ngọc Hạp tables for fast range evaluation."""

    stars_by_id: Dict[int, Star28]
    trucs_by_id: Dict[int, Truc12]
    than_sats: List[ThanSatRule]
    taboos: List[TabooRule]


def _load_knowledge_cache(db: Session) -> KnowledgeCache:
    stars = db.scalars(select(Star28)).all()
    trucs = db.scalars(select(Truc12)).all()
    than_sats = db.scalars(select(ThanSatRule)).all()
    taboos = db.scalars(select(TabooRule)).all()
    return KnowledgeCache(
        stars_by_id={s.id: s for s in stars},
        trucs_by_id={t.id: t for t in trucs},
        than_sats=list(than_sats),
        taboos=list(taboos),
    )


def _match_than_sat(rule: ThanSatRule, cal: DayCalendarInfo) -> bool:
    m_key = str(cal.lunar.month)
    mapping = rule.rule_mapping
    if rule.rule_type == "lunar_month_chi":
        return mapping.get(m_key) == cal.day_chi_idx
    if rule.rule_type == "lunar_month_can":
        return mapping.get(m_key) == cal.day_can_idx
    if rule.rule_type == "lunar_month_can_or_chi":
        pair = mapping.get(m_key)
        if not pair or len(pair) != 2:
            return False
        kind, val = pair[0], pair[1]
        return (cal.day_can_idx == val) if kind == "can" else (cal.day_chi_idx == val)
    return False


def _match_taboo(rule: TabooRule, cal: DayCalendarInfo) -> bool:
    mapping = rule.rule_mapping
    if rule.rule_type == "lunar_day":
        return cal.lunar.day in mapping.get("days", [])
    if rule.rule_type == "lunar_month_day":
        return cal.lunar.day in mapping.get(str(cal.lunar.month), [])
    if rule.rule_type == "lunar_month_chi":
        return mapping.get(str(cal.lunar.month)) == cal.day_chi_idx
    if rule.rule_type == "truc_index":
        return mapping.get("truc_idx") == cal.truc_idx
    return False


def score_single_day(
    cal: DayCalendarInfo,
    affair: Affair83,
    base_day_weights: Dict[int, Tuple[float, str]],
    cache: KnowledgeCache,
    owner: Optional[AstroProfileInfo] = None,
) -> Dict[str, Any]:
    """Evaluate and explain a single day against a selected affair from the 83 Ngọc Hạp list."""
    cat_code = affair.category.code
    breakdown: List[Dict[str, Any]] = []

    # 1. Base day from 83 vụ
    if cal.sexagenary_index in base_day_weights:
        weight, note = base_day_weights[cal.sexagenary_index]
        base_score = 5.0 + (0.25 if weight > 1.0 else 0.0)
        is_base_day = True
        breakdown.append({
            "factor": "Ngày Căn Bản (83 Vụ)",
            "delta": base_score,
            "status": "positive",
            "detail": f"Ngày {cal.day_can_chi} thuộc danh sách {note} cho vụ '{affair.modern_name}'.",
        })
    else:
        base_score = 2.5
        is_base_day = False
        breakdown.append({
            "factor": "Ngày Căn Bản (83 Vụ)",
            "delta": base_score,
            "status": "neutral",
            "detail": f"Ngày {cal.day_can_chi} không nằm trong danh sách ngày căn bản gốc của vụ này (điểm nền 2.5).",
        })

    score = base_score

    # 2. 28 Sao Nhị Thập Bát Tú
    star = cache.stars_by_id[cal.star_idx]
    if cat_code in star.good_for_groups:
        star_delta = 1.5
        star_status = "positive"
        star_note = f"Sao {star.full_name} ({star.nature.upper()}) rất hợp nhóm việc này."
    elif cat_code in star.bad_for_groups:
        star_delta = -2.0
        star_status = "negative"
        star_note = f"Sao {star.full_name} kỵ với nhóm việc này: {star.poetry_summary}"
    elif star.nature == "cat":
        star_delta = 0.5
        star_status = "positive"
        star_note = f"Sao {star.full_name} là cát tinh hỗ trợ."
    elif star.nature == "hung":
        star_delta = -0.5
        star_status = "negative"
        star_note = f"Sao {star.full_name} là hung tinh nhẹ."
    else:
        star_delta = 0.0
        star_status = "neutral"
        star_note = f"Sao {star.full_name} ở mức bình hòa."
    score += star_delta
    breakdown.append({
        "factor": f"Nhị Thập Bát Tú: Sao {star.name}",
        "delta": star_delta,
        "status": star_status,
        "detail": star_note,
    })

    # 3. 12 Trực (theo Tháng Tiết Khí)
    truc = cache.trucs_by_id[cal.truc_idx]
    # Special rule: Vụ 34 (Phá dỡ nhà cũ) & Vụ 76 (Trừ sâu) actually favor Trực Phá/Trừ
    is_demolition_affair = affair.order_index in (34, 76)
    if cat_code in truc.good_for_groups or (is_demolition_affair and truc.name in ("Phá", "Trừ")):
        truc_delta = 1.5
        truc_status = "positive"
        truc_note = f"Trực {truc.name} (tháng tiết {cal.solar_term}) rất thuận lợi."
    elif cat_code in truc.bad_for_groups:
        truc_delta = -2.0
        truc_status = "negative"
        truc_note = f"Trực {truc.name} xung kỵ việc này: {truc.meaning}"
    elif truc.nature == "cat":
        truc_delta = 0.5
        truc_status = "positive"
        truc_note = f"Trực {truc.name} thuộc nhóm Trực tốt."
    elif truc.nature == "hung":
        truc_delta = -0.5
        truc_status = "negative"
        truc_note = f"Trực {truc.name} thuộc nhóm Trực bất lợi."
    else:
        truc_delta = 0.0
        truc_status = "neutral"
        truc_note = f"Trực {truc.name} bình hòa."
    score += truc_delta
    breakdown.append({
        "factor": f"Thập Nhị Kiến Trừ: Trực {truc.name}",
        "delta": truc_delta,
        "status": truc_status,
        "detail": truc_note,
    })

    # 4. Hoàng Đạo / Hắc Đạo
    hd_delta = 0.5 if cal.is_hoang_dao else -0.5
    score += hd_delta
    breakdown.append({
        "factor": f"{cal.spirit_name} ({'Hoàng Đạo' if cal.is_hoang_dao else 'Hắc Đạo'})",
        "delta": hd_delta,
        "status": "positive" if cal.is_hoang_dao else "negative",
        "detail": (
            f"Ngày Hoàng Đạo {cal.spirit_name} tăng thêm cát khí."
            if cal.is_hoang_dao
            else f"Ngày Hắc Đạo {cal.spirit_name}, giảm nhẹ điểm thuận lợi."
        ),
    })

    # 5. Thần Sát (Cát Tinh / Hung Tinh)
    good_stars: List[str] = []
    bad_stars: List[str] = []
    than_sat_delta = 0.0
    for rule in cache.than_sats:
        if _match_than_sat(rule, cal):
            applies = (cat_code in rule.affected_groups) or not rule.affected_groups
            if rule.nature == "cat":
                good_stars.append(rule.name)
                than_sat_delta += rule.score_delta if applies else 0.25
            else:
                bad_stars.append(rule.name)
                if applies:
                    than_sat_delta += rule.score_delta  # already negative in DB
    than_sat_delta = max(-2.5, min(2.0, round(than_sat_delta, 2)))
    if good_stars or bad_stars:
        score += than_sat_delta
        detail_parts = []
        if good_stars:
            detail_parts.append("Cát tinh: " + ", ".join(good_stars))
        if bad_stars:
            detail_parts.append("Hung tinh: " + ", ".join(bad_stars))
        breakdown.append({
            "factor": "Thần Sát Ngọc Hạp",
            "delta": than_sat_delta,
            "status": "positive" if than_sat_delta >= 0 else "negative",
            "detail": " | ".join(detail_parts),
        })

    # 6. Major Taboo Filter
    matched_taboos: List[Dict[str, str]] = []
    for taboo in cache.taboos:
        if is_demolition_affair and taboo.code == "nguyet_pha":
            continue
        if _match_taboo(taboo, cal):
            matched_taboos.append({"code": taboo.code, "name": taboo.name, "description": taboo.description})

    has_major_taboo = len(matched_taboos) > 0
    if has_major_taboo:
        taboo_penalty = -4.0
        score += taboo_penalty
        breakdown.append({
            "factor": "Cảnh báo Ngày Đại Kỵ",
            "delta": taboo_penalty,
            "status": "negative",
            "detail": "Phạm: " + ", ".join(t["name"] for t in matched_taboos),
        })

    # 7. Owner Age Compatibility
    owner_compat: Optional[Dict[str, Any]] = None
    clashes_with_owner = False
    if owner is not None:
        owner_compat = evaluate_day_owner_compatibility(
            cal.day_can_idx, cal.day_chi_idx, cal.sexagenary_index, owner
        )
        owner_delta = float(owner_compat["total_delta"])
        clashes_with_owner = bool(owner_compat["clashes_with_owner"])
        score += owner_delta
        breakdown.append({
            "factor": f"Hợp Tuổi Gia Chủ ({owner.can_chi_year})",
            "delta": owner_delta,
            "status": "positive" if owner_delta > 0 else ("negative" if owner_delta < 0 else "neutral"),
            "detail": f"{owner_compat['chi_label']}; {owner_compat['element_label']}; {owner_compat['can_label']}.",
        })

    final_score = round(max(0.0, min(10.0, score)), 1)

    if has_major_taboo or clashes_with_owner or final_score < 5.0:
        tier = "Cẩn Trọng / Kỵ"
        tier_code = "ky"
    elif final_score >= 8.0:
        tier = "Đại Cát"
        tier_code = "dai_cat"
    elif final_score >= 6.5:
        tier = "Thượng Cát"
        tier_code = "thuong_cat"
    else:
        tier = "Trung Bình"
        tier_code = "trung_binh"

    hoang_dao_hours_raw = []
    for h in cal.hours:
        if not h.is_hoang_dao:
            continue
        period_label, is_daytime, period_priority = get_hour_period_meta(h.chi_index)
        clashes_hour_owner = False
        harmony_bonus = 0.0
        if owner is not None:
            chi_code, _, _ = evaluate_chi_relation(h.chi_index, owner.chi_idx)
            if chi_code == "luc_xung":
                clashes_hour_owner = True
                harmony_bonus = -10.0
            elif chi_code in ("luc_hop", "tam_hop"):
                harmony_bonus = 2.0
        hoang_dao_hours_raw.append({
            "chi_index": h.chi_index,
            "chi": h.chi_name,
            "can_chi": h.can_chi,
            "time_range": h.time_range,
            "spirit": h.spirit_name,
            "period_label": period_label,
            "is_daytime": is_daytime,
            "clashes_owner": clashes_hour_owner,
            "_sort": period_priority + harmony_bonus,
        })
    hoang_dao_hours_raw.sort(key=lambda item: (-item["_sort"], item["chi_index"]))
    hoang_dao_hours = [
        {k: v for k, v in item.items() if k != "_sort"}
        for item in hoang_dao_hours_raw
    ]

    return {
        "solar_date": cal.solar_date.isoformat(),
        "weekday_vi": cal.weekday_vi,
        "lunar_date": {
            "day": cal.lunar.day,
            "month": cal.lunar.month,
            "year": cal.lunar.year,
            "is_leap": cal.lunar.is_leap,
            "display": f"{cal.lunar.day:02d}/{cal.lunar.month:02d}/{cal.lunar.year}" + (" (Nhuận)" if cal.lunar.is_leap else ""),
        },
        "can_chi": {
            "day": cal.day_can_chi,
            "month": cal.month_can_chi,
            "year": cal.year_can_chi,
        },
        "solar_term": cal.solar_term,
        "is_solar_term_transition": cal.is_solar_term_transition,
        "star_28": {"name": star.name, "full_name": star.full_name, "nature": star.nature},
        "truc_12": {"name": truc.name, "nature": truc.nature},
        "spirit": {"name": cal.spirit_name, "is_hoang_dao": cal.is_hoang_dao},
        "is_base_day": is_base_day,
        "good_stars": good_stars,
        "bad_stars": bad_stars,
        "taboos": matched_taboos,
        "has_major_taboo": has_major_taboo,
        "clashes_with_owner": clashes_with_owner,
        "owner_compatibility": owner_compat,
        "directions": {
            "hy_than": cal.hy_than,
            "tai_than": cal.tai_than,
            "hac_than": cal.hac_than,
        },
        "clashing_age": cal.clashing_can_chi,
        "hoang_dao_hours": hoang_dao_hours,
        "score": final_score,
        "tier": tier,
        "tier_code": tier_code,
        "breakdown": breakdown,
    }


def search_auspicious_days(
    db: Session,
    affair_id: int,
    start_date: date,
    end_date: date,
    birth_year: Optional[int] = None,
    gender: str = "male",
    hide_taboo: bool = True,
    limit: int = 30,
) -> Dict[str, Any]:
    """Score and rank candidate days in [start_date, end_date] for one of the 83 affairs."""
    affair = db.scalar(
        select(Affair83)
        .options(joinedload(Affair83.category))
        .where(Affair83.order_index == affair_id)
    )
    if affair is None:
        raise ValueError(f"Không tìm thấy vụ việc số {affair_id} trong 83 vụ Ngọc Hạp.")

    base_rows = db.scalars(
        select(AffairBaseDay).where(AffairBaseDay.affair_id == affair.id)
    ).all()
    base_weights = {row.sexagenary_id: (row.priority_weight, row.note) for row in base_rows}

    cache = _load_knowledge_cache(db)
    owner = build_astro_profile(birth_year, 6, 1, gender) if birth_year else None

    results: List[Dict[str, Any]] = []
    filtered_out_count = 0
    for d in iter_dates(start_date, end_date):
        cal = get_day_calendar_info(d)
        scored = score_single_day(cal, affair, base_weights, cache, owner)
        if hide_taboo and (scored["has_major_taboo"] or scored["clashes_with_owner"]):
            filtered_out_count += 1
            continue
        results.append(scored)

    results.sort(key=lambda x: (-x["score"], not x["is_base_day"], x["solar_date"]))

    return {
        "affair": {
            "order_index": affair.order_index,
            "classic_name": affair.classic_name,
            "modern_name": affair.modern_name,
            "category": affair.category.name,
            "caution_notes": affair.caution_notes,
        },
        "owner_profile": (
            {
                "birth_year": owner.solar_birth_year,
                "can_chi_year": owner.can_chi_year,
                "nap_am": owner.nap_am,
                "element": owner.element,
                "cung_phi": owner.cung_phi,
            }
            if owner
            else None
        ),
        "range": {"start_date": start_date.isoformat(), "end_date": end_date.isoformat()},
        "total_candidates": len(results),
        "filtered_taboo_count": filtered_out_count,
        "days": results[:limit],
    }


def compare_candidate_dates(
    db: Session,
    affair_id: int,
    dates: List[date],
    birth_year: Optional[int] = None,
    gender: str = "male",
) -> Dict[str, Any]:
    """Compare 2 to 5 specific dates side-by-side for an affair."""
    affair = db.scalar(
        select(Affair83)
        .options(joinedload(Affair83.category))
        .where(Affair83.order_index == affair_id)
    )
    if affair is None:
        raise ValueError(f"Không tìm thấy vụ việc số {affair_id}.")

    base_rows = db.scalars(
        select(AffairBaseDay).where(AffairBaseDay.affair_id == affair.id)
    ).all()
    base_weights = {row.sexagenary_id: (row.priority_weight, row.note) for row in base_rows}
    cache = _load_knowledge_cache(db)
    owner = build_astro_profile(birth_year, 6, 1, gender) if birth_year else None

    comparisons: List[Dict[str, Any]] = []
    for d in dates:
        cal = get_day_calendar_info(d)
        scored = score_single_day(cal, affair, base_weights, cache, owner)
        scored["is_weekend"] = d.weekday() >= 5
        comparisons.append(scored)

    best = max(comparisons, key=lambda x: x["score"]) if comparisons else None
    return {
        "affair": {
            "order_index": affair.order_index,
            "classic_name": affair.classic_name,
            "modern_name": affair.modern_name,
        },
        "recommended_best_date": best["solar_date"] if best else None,
        "comparisons": comparisons,
    }


def build_month_heatmap(
    db: Session,
    year: int,
    month: int,
    affair_id: int = 46,
    birth_year: Optional[int] = None,
    gender: str = "male",
) -> Dict[str, Any]:
    """Generate a personalized monthly heatmap calendar for Lịch Vạn Niên."""
    start_d = date(year, month, 1)
    if month == 12:
        end_d = date(year + 1, 1, 1)
    else:
        end_d = date(year, month + 1, 1)
    from datetime import timedelta

    end_d = end_d - timedelta(days=1)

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

    days: List[Dict[str, Any]] = []
    for d in iter_dates(start_d, end_d):
        cal = get_day_calendar_info(d)
        scored = score_single_day(cal, affair, base_weights, cache, owner)
        days.append(
            {
                "solar_date": scored["solar_date"],
                "solar_day": d.day,
                "weekday_index": d.weekday(),
                "lunar_day": cal.lunar.day,
                "lunar_month": cal.lunar.month,
                "lunar_is_leap": cal.lunar.is_leap,
                "day_can_chi": cal.day_can_chi,
                "is_hoang_dao": cal.is_hoang_dao,
                "solar_term": cal.solar_term if cal.is_solar_term_transition else None,
                "score": scored["score"],
                "tier": scored["tier"],
                "tier_code": scored["tier_code"],
                "has_major_taboo": scored["has_major_taboo"],
                "clashes_with_owner": scored["clashes_with_owner"],
            }
        )

    return {
        "year": year,
        "month": month,
        "affair_id": affair.order_index,
        "affair_name": affair.modern_name,
        "days": days,
    }
