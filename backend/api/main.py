"""FastAPI backend exposing all 5 MVP modules for Ngọc Hạp Trạch Cát."""

from __future__ import annotations

from contextlib import asynccontextmanager
from datetime import date, timedelta
from pathlib import Path
from typing import Any, Dict, List, Optional

from fastapi import Depends, FastAPI, HTTPException, Query, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy import or_, select
from sqlalchemy.orm import Session, joinedload

from backend.api.schemas import (
    CompareDatesRequest,
    CompatibilityRequest,
    HousePrecheckRequest,
    ProfileCreate,
    SavedEventCreate,
    SearchDaysRequest,
)
from backend.db.models import Affair83, AffairCategory, SavedEvent, UserProfile
from backend.db.seed import init_and_seed_db
from backend.db.session import get_db
from backend.engine.action_plan import build_action_plan, generate_ics_content
from backend.engine.astro_profile import BAT_TRACH_DIRECTIONS, build_astro_profile
from backend.engine.lunar_solar import get_day_calendar_info
from backend.engine.precheck import (
    check_house_building_year,
    check_two_person_compatibility,
)
from backend.engine.scoring_83 import (
    build_month_heatmap,
    compare_candidate_dates,
    search_auspicious_days,
)


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Ensure SQLite tables and Ngọc Hạp knowledge base are seeded on startup."""
    init_and_seed_db(force_reseed_knowledge=False)
    yield


app = FastAPI(
    title="Ngọc Hạp Trạch Cát API",
    description="Hệ thống tra cứu 83 vụ Ngọc Hạp Thông Thư, Lịch Vạn Niên, Thẩm định đại sự và Kịch bản hành sự.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def disable_static_cache(request: Request, call_next):
    """Ensure HTML and ES module assets are always revalidated cleanly."""
    response = await call_next(request)
    path = request.url.path
    if path == "/" or path.startswith("/static/"):
        response.headers["Cache-Control"] = "no-store, must-revalidate"
    return response


@app.get("/api/health")
def health_check(db: Session = Depends(get_db)) -> Dict[str, Any]:
    """Verify service and database readiness."""
    affairs_count = len(db.scalars(select(Affair83.id)).all())
    return {"status": "ok", "affairs_83_count": affairs_count}


@app.get("/api/categories")
def list_categories(db: Session = Depends(get_db)) -> List[Dict[str, Any]]:
    """List the 7 affair categories."""
    cats = db.scalars(select(AffairCategory).order_by(AffairCategory.sort_order)).all()
    return [
        {
            "id": c.id,
            "code": c.code,
            "name": c.name,
            "description": c.description,
        }
        for c in cats
    ]


@app.get("/api/affairs")
def list_affairs(
    category_code: Optional[str] = None,
    q: Optional[str] = None,
    common_only: bool = False,
    db: Session = Depends(get_db),
) -> List[Dict[str, Any]]:
    """Search and filter the full 83 Ngọc Hạp Thông Thư affairs."""
    stmt = select(Affair83).options(joinedload(Affair83.category)).order_by(Affair83.order_index)
    if common_only:
        stmt = stmt.where(Affair83.is_common.is_(True))
    if category_code:
        stmt = stmt.join(AffairCategory).where(AffairCategory.code == category_code)
    if q:
        pattern = f"%{q.strip()}%"
        stmt = stmt.where(
            or_(
                Affair83.classic_name.ilike(pattern),
                Affair83.modern_name.ilike(pattern),
                Affair83.keywords.ilike(pattern),
            )
        )
    rows = db.scalars(stmt).all()
    return [
        {
            "order_index": a.order_index,
            "category_code": a.category.code,
            "category_name": a.category.name,
            "classic_name": a.classic_name,
            "modern_name": a.modern_name,
            "keywords": a.keywords,
            "is_common": a.is_common,
            "caution_notes": a.caution_notes,
        }
        for a in rows
    ]


@app.get("/api/calendar/today")
def get_day_overview(
    target_date: Optional[date] = None,
    birth_year: Optional[int] = None,
    gender: str = "male",
    affair_id: int = Query(46, ge=1, le=83),
    db: Session = Depends(get_db),
) -> Dict[str, Any]:
    """Return full daily astronomical, Ngọc Hạp, and personalized overview for a date."""
    d = target_date or date.today()
    plan = build_action_plan(db, d, affair_id=affair_id, birth_year=birth_year, gender=gender)
    cal = get_day_calendar_info(d)
    return {
        "day_evaluation": plan["day_evaluation"],
        "optimal_hours": plan["optimal_hours"],
        "directions": plan["directions"],
        "all_hours": [
            {
                "chi_name": h.chi_name,
                "can_chi": h.can_chi,
                "time_range": h.time_range,
                "spirit_name": h.spirit_name,
                "is_hoang_dao": h.is_hoang_dao,
            }
            for h in cal.hours
        ],
    }


@app.get("/api/calendar/heatmap")
def get_month_heatmap(
    year: int = Query(..., ge=1950, le=2099),
    month: int = Query(..., ge=1, le=12),
    affair_id: int = Query(46, ge=1, le=83),
    birth_year: Optional[int] = Query(None, ge=1920, le=2099),
    gender: str = "male",
    db: Session = Depends(get_db),
) -> Dict[str, Any]:
    """Return personalized monthly heatmap for Lịch Vạn Niên."""
    return build_month_heatmap(db, year, month, affair_id=affair_id, birth_year=birth_year, gender=gender)


@app.post("/api/trach-cat/search")
def search_dates(payload: SearchDaysRequest, db: Session = Depends(get_db)) -> Dict[str, Any]:
    """Search and score candidate days across a range for one of the 83 affairs."""
    if payload.end_date < payload.start_date:
        raise HTTPException(status_code=400, detail="Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.")
    if (payload.end_date - payload.start_date) > timedelta(days=180):
        raise HTTPException(status_code=400, detail="Khoảng tìm kiếm tối đa 180 ngày mỗi lần tra cứu.")
    try:
        return search_auspicious_days(
            db,
            affair_id=payload.affair_id,
            start_date=payload.start_date,
            end_date=payload.end_date,
            birth_year=payload.birth_year,
            gender=payload.gender,
            hide_taboo=payload.hide_taboo,
            limit=payload.limit,
        )
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.post("/api/trach-cat/compare")
def compare_dates(payload: CompareDatesRequest, db: Session = Depends(get_db)) -> Dict[str, Any]:
    """Compare 2 to 5 selected dates side-by-side."""
    try:
        return compare_candidate_dates(
            db,
            affair_id=payload.affair_id,
            dates=payload.dates,
            birth_year=payload.birth_year,
            gender=payload.gender,
        )
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.get("/api/trach-cat/action-plan")
def get_action_plan(
    target_date: date,
    affair_id: int = Query(..., ge=1, le=83),
    birth_year: Optional[int] = Query(None, ge=1920, le=2099),
    gender: str = "male",
    db: Session = Depends(get_db),
) -> Dict[str, Any]:
    """Generate full Kịch bản Hành sự Trong Ngày (hours, directions, partner ages, ritual guide)."""
    try:
        return build_action_plan(db, target_date, affair_id=affair_id, birth_year=birth_year, gender=gender)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.get("/api/trach-cat/export-ics")
def export_action_plan_ics(
    target_date: date,
    affair_id: int = Query(..., ge=1, le=83),
    birth_year: Optional[int] = Query(None, ge=1920, le=2099),
    gender: str = "male",
    db: Session = Depends(get_db),
) -> Response:
    """Download an .ics calendar event for Google Calendar / Apple Calendar."""
    try:
        plan = build_action_plan(db, target_date, affair_id=affair_id, birth_year=birth_year, gender=gender)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    ics_text = generate_ics_content(plan)
    filename = f"trach-cat-vu-{affair_id}-{target_date.isoformat()}.ics"
    return Response(
        content=ics_text,
        media_type="text/calendar; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@app.post("/api/precheck/house-building")
def precheck_house(payload: HousePrecheckRequest) -> Dict[str, Any]:
    """Check Tam Tai, Kim Lâu, Hoang Ốc and suggest good years + borrowed ages."""
    return check_house_building_year(
        birth_year=payload.birth_year,
        target_year=payload.target_year,
        gender=payload.gender,
        birth_month=payload.birth_month,
        birth_day=payload.birth_day,
    )


@app.post("/api/precheck/compatibility")
def precheck_compatibility(payload: CompatibilityRequest) -> Dict[str, Any]:
    """Evaluate 2-person astrological compatibility for marriage or business partnership."""
    return check_two_person_compatibility(
        person_a_year=payload.person_a_year,
        person_a_gender=payload.person_a_gender,
        person_b_year=payload.person_b_year,
        person_b_gender=payload.person_b_gender,
        purpose=payload.purpose,
    )


@app.get("/api/astro/preview")
def preview_astro_profile(
    birth_year: int = Query(..., ge=1920, le=2099),
    gender: str = Query("male"),
    birth_month: int = Query(6, ge=1, le=12),
    birth_day: int = Query(1, ge=1, le=31),
) -> Dict[str, Any]:
    """Compute complete Can Chi, Nạp Âm, Cung Phi Bát Trạch & directions without saving."""
    astro = build_astro_profile(birth_year, birth_month, birth_day, gender)
    return {
        "solar_birth_year": astro.solar_birth_year,
        "lunar_birth_year": astro.lunar_birth_year,
        "gender": astro.gender,
        "can_chi_year": astro.can_chi_year,
        "con_giap": astro.con_giap,
        "nap_am": astro.nap_am,
        "element": astro.element,
        "cung_phi": astro.cung_phi,
        "cung_phi_element": astro.cung_phi_element,
        "menh_quai": astro.menh_quai,
        "good_directions": astro.good_directions,
        "bad_directions": astro.bad_directions,
    }


@app.get("/api/profiles")
def list_profiles(db: Session = Depends(get_db)) -> List[Dict[str, Any]]:
    """List saved astrological profiles."""
    rows = db.scalars(select(UserProfile).order_by(UserProfile.is_default.desc(), UserProfile.id.asc())).all()
    return [
        {
            "id": p.id,
            "full_name": p.full_name,
            "birth_year": p.birth_year,
            "birth_month": p.birth_month,
            "birth_day": p.birth_day,
            "gender": p.gender,
            "lunar_birth_year": p.lunar_birth_year,
            "can_chi_year": p.can_chi_year,
            "nap_am": p.nap_am,
            "element": p.element,
            "cung_phi": p.cung_phi,
            "menh_quai": p.menh_quai,
            "is_default": p.is_default,
            "good_directions": BAT_TRACH_DIRECTIONS.get(p.cung_phi, {}).get("good", []),
            "bad_directions": BAT_TRACH_DIRECTIONS.get(p.cung_phi, {}).get("bad", []),
        }
        for p in rows
    ]


@app.post("/api/profiles", status_code=201)
def create_profile(payload: ProfileCreate, db: Session = Depends(get_db)) -> Dict[str, Any]:
    """Create and persist a new family/personal astrological profile."""
    astro = build_astro_profile(payload.birth_year, payload.birth_month, payload.birth_day, payload.gender)
    if payload.is_default:
        for existing in db.scalars(select(UserProfile)).all():
            existing.is_default = False
    profile = UserProfile(
        full_name=payload.full_name.strip(),
        birth_year=payload.birth_year,
        birth_month=payload.birth_month,
        birth_day=payload.birth_day,
        gender=astro.gender,
        lunar_birth_year=astro.lunar_birth_year,
        can_chi_year=astro.can_chi_year,
        nap_am=astro.nap_am,
        element=astro.element,
        cung_phi=astro.cung_phi,
        menh_quai=astro.menh_quai,
        is_default=payload.is_default,
    )
    db.add(profile)
    db.commit()
    db.refresh(profile)
    return {
        "id": profile.id,
        "full_name": profile.full_name,
        "birth_year": profile.birth_year,
        "birth_month": profile.birth_month,
        "birth_day": profile.birth_day,
        "gender": profile.gender,
        "lunar_birth_year": profile.lunar_birth_year,
        "can_chi_year": profile.can_chi_year,
        "nap_am": profile.nap_am,
        "element": profile.element,
        "cung_phi": profile.cung_phi,
        "menh_quai": profile.menh_quai,
        "is_default": profile.is_default,
        "good_directions": astro.good_directions,
        "bad_directions": astro.bad_directions,
    }


@app.put("/api/profiles/{profile_id}/default")
def set_default_profile(profile_id: int, db: Session = Depends(get_db)) -> Dict[str, Any]:
    """Set a profile as the active default owner profile."""
    target = db.get(UserProfile, profile_id)
    if target is None:
        raise HTTPException(status_code=404, detail="Không tìm thấy hồ sơ bản mệnh.")
    for existing in db.scalars(select(UserProfile)).all():
        existing.is_default = existing.id == profile_id
    db.commit()
    db.refresh(target)
    return {
        "id": target.id,
        "full_name": target.full_name,
        "is_default": target.is_default,
    }


@app.delete("/api/profiles/{profile_id}")
def delete_profile(profile_id: int, db: Session = Depends(get_db)) -> Dict[str, Any]:
    """Delete a saved profile and unlink any events referencing it."""
    target = db.get(UserProfile, profile_id)
    if target is None:
        raise HTTPException(status_code=404, detail="Không tìm thấy hồ sơ bản mệnh.")
    was_default = target.is_default
    for ev in db.scalars(select(SavedEvent).where(SavedEvent.profile_id == profile_id)).all():
        ev.profile_id = None
    db.delete(target)
    db.flush()
    if was_default:
        first_remaining = db.scalars(select(UserProfile).order_by(UserProfile.id.asc())).first()
        if first_remaining is not None:
            first_remaining.is_default = True
    db.commit()
    return {"deleted_id": profile_id}


@app.get("/api/events")
def list_saved_events(db: Session = Depends(get_db)) -> List[Dict[str, Any]]:
    """List saved Phiếu Trạch Cát events."""
    rows = db.scalars(select(SavedEvent).order_by(SavedEvent.target_date.asc(), SavedEvent.id.desc())).all()
    return [
        {
            "id": e.id,
            "profile_id": e.profile_id,
            "affair_id": e.affair_id,
            "target_date": e.target_date.isoformat(),
            "title": e.title,
            "score": e.score,
            "tier": e.tier,
            "notes": e.notes,
        }
        for e in rows
    ]


@app.get("/api/events/{event_id}")
def get_saved_event(event_id: int, db: Session = Depends(get_db)) -> Dict[str, Any]:
    """Return full saved Phiếu Trạch Cát including snapshot."""
    ev = db.get(SavedEvent, event_id)
    if ev is None:
        raise HTTPException(status_code=404, detail="Không tìm thấy Phiếu Trạch Cát đã lưu.")
    return {
        "id": ev.id,
        "profile_id": ev.profile_id,
        "affair_id": ev.affair_id,
        "target_date": ev.target_date.isoformat(),
        "title": ev.title,
        "score": ev.score,
        "tier": ev.tier,
        "notes": ev.notes,
        "action_plan_snapshot": ev.action_plan_snapshot,
    }


@app.post("/api/events", status_code=201)
def create_saved_event(payload: SavedEventCreate, db: Session = Depends(get_db)) -> Dict[str, Any]:
    """Save a chosen date & generated action plan snapshot as a Phiếu Trạch Cát."""
    profile = db.get(UserProfile, payload.profile_id) if payload.profile_id else None
    birth_year = profile.birth_year if profile else None
    gender = profile.gender if profile else "male"
    try:
        plan = build_action_plan(db, payload.target_date, payload.affair_id, birth_year=birth_year, gender=gender)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc

    affair = db.scalar(select(Affair83).where(Affair83.order_index == payload.affair_id))
    title = payload.title or f"{plan['affair']['modern_name']} — {payload.target_date.isoformat()}"
    ev = SavedEvent(
        profile_id=profile.id if profile else None,
        affair_id=affair.id,
        target_date=payload.target_date,
        title=title,
        score=plan["day_evaluation"]["score"],
        tier=plan["day_evaluation"]["tier"],
        action_plan_snapshot=plan,
        notes=payload.notes,
    )
    db.add(ev)
    db.commit()
    db.refresh(ev)
    return {
        "id": ev.id,
        "profile_id": ev.profile_id,
        "affair_id": ev.affair_id,
        "title": ev.title,
        "target_date": ev.target_date.isoformat(),
        "score": ev.score,
        "tier": ev.tier,
    }


@app.delete("/api/events/{event_id}")
def delete_saved_event(event_id: int, db: Session = Depends(get_db)) -> Dict[str, Any]:
    """Delete a saved Phiếu Trạch Cát."""
    ev = db.get(SavedEvent, event_id)
    if ev is None:
        raise HTTPException(status_code=404, detail="Không tìm thấy Phiếu Trạch Cát đã lưu.")
    db.delete(ev)
    db.commit()
    return {"deleted_id": event_id}


FRONTEND_DIR = Path(__file__).resolve().parents[2] / "frontend"
if FRONTEND_DIR.exists():
    app.mount("/static", StaticFiles(directory=str(FRONTEND_DIR)), name="static")


@app.get("/favicon.ico", include_in_schema=False)
def serve_favicon() -> Response:
    """Serve SVG seal icon cleanly to avoid 404 favicon requests."""
    fav = FRONTEND_DIR / "favicon.svg"
    if fav.exists():
        return FileResponse(fav, media_type="image/svg+xml")
    return Response(status_code=204)


@app.get("/", include_in_schema=False)
def serve_frontend() -> Response:
    """Serve the Stitch-approved Oriental web application."""
    index_file = FRONTEND_DIR / "index.html"
    if not index_file.exists():
        raise HTTPException(status_code=404, detail="Frontend index.html not found.")
    return FileResponse(index_file)
