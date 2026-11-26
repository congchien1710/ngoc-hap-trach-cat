/**
 * Finder View: Today Quick Ribbon + Guided 3-Step Apple Configurator + Contextual Advisor
 * + Spotlight Date Recommendations + Bento Grid + Floating Compare Glass Dock.
 */

import { api } from './api.js?v=7';
import {
  escapeHtml,
  formatIsoToDayMonth,
  formatIsoToDisplay,
  formatIsoToFullVi,
  getAppleTierMeta,
  getCanChiYearName,
  getHourPeriodBadge,
  openAllAffairsModal,
  renderAppleScorePill,
  renderBirthYearOptions,
  renderInlineSvg,
  renderLoadingState,
  renderScoreRing,
  showToast,
  summarizeHumanReasons,
} from './components.js?v=7';
import { openProfilesDrawer } from './drawer_profiles.js?v=7';
import { openActionSheetModal } from './sheet_action_plan.js?v=7';
import { addDaysIso, getEffectiveOwner, store, toIsoDate } from './state.js?v=7';

const GOAL_TILES = [
  { id: 46, icon: 'storefront', bgClass: 'from-[#f59e0b] to-[#ea580c]', title: 'Khai trương', sub: 'Mở tiệm, công ty' },
  { id: 22, icon: 'foundation', bgClass: 'from-[#10b981] to-[#059669]', title: 'Làm nhà & Động thổ', sub: 'Xây dựng, sửa sang' },
  { id: 11, icon: 'favorite', bgClass: 'from-[#f43f5e] to-[#e11d48]', title: 'Cưới hỏi', sub: 'Thành hôn, dạm ngõ' },
  { id: 30, icon: 'home', bgClass: 'from-[#6366f1] to-[#4f46e5]', title: 'Nhập trạch', sub: 'Về nhà mới' },
  { id: 58, icon: 'directions_car', bgClass: 'from-[#0ea5e9] to-[#0284c7]', title: 'Mua xe mới', sub: 'Nhận xe, xuất hành' },
  { id: 47, icon: 'edit_document', bgClass: 'from-[#8b5cf6] to-[#7c3aed]', title: 'Ký hợp đồng', sub: 'Giao dịch, nhà đất' },
];

let latestActionParams = null;
let latestOnDataChanged = null;

export function updateFloatingCompareDock() {
  const dock = document.getElementById('floating-compare-dock');
  if (!dock) return;

  if (store.activeView !== 'finder' || store.pinnedDates.length === 0) {
    dock.classList.add('hidden');
    dock.innerHTML = '';
    return;
  }

  const count = store.pinnedDates.length;
  dock.classList.remove('hidden');
  dock.innerHTML = `
    <div class="pointer-events-auto apple-glass-dock rounded-full px-4 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 text-white fade-in-up">
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-xs font-semibold tabular-nums">So sánh (${count}/4):</span>
        <div class="flex flex-wrap items-center gap-1.5">
          ${store.pinnedDates.map((d) => `
            <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-medium tabular-nums">
              <span>${escapeHtml(formatIsoToDayMonth(d))}</span>
              <button type="button" data-dock-remove="${d}" class="dock-remove-date hover:text-[#ff6961] cursor-pointer leading-none" title="Bỏ ngày này">×</button>
            </span>
          `).join('')}
        </div>
      </div>

      <div class="flex items-center gap-2 shrink-0 ml-auto">
        <button type="button" id="dock-clear-all" class="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-medium cursor-pointer whitespace-nowrap">
          Bỏ chọn
        </button>
        ${count >= 2 ? `
          <button type="button" id="dock-jump-compare" class="px-4 py-1.5 rounded-full bg-[#0071e3] hover:bg-[#2997ff] text-white text-xs font-semibold cursor-pointer whitespace-nowrap">
            Đối chiếu ngay ↓
          </button>
        ` : `
          <span class="text-[11px] text-white/75 whitespace-nowrap">Chọn thêm 1 ngày nữa</span>
        `}
      </div>
    </div>
  `;

  dock.querySelector('#dock-jump-compare')?.addEventListener('click', () => {
    document.getElementById('compare-strip-mount')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  dock.querySelector('#dock-clear-all')?.addEventListener('click', () => {
    window.dispatchEvent(new CustomEvent('ngochap:clear-compare'));
  });

  dock.querySelectorAll('.dock-remove-date').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-dock-remove');
      window.dispatchEvent(new CustomEvent('ngochap:remove-compare-date', { detail: target }));
    });
  });
}

export async function renderHeroAndResults(onDataChanged, { switchView } = {}) {
  const ribbonMount = document.getElementById('today-ribbon-mount');
  const heroMount = document.getElementById('hero-section-mount');
  const resultsMount = document.getElementById('results-section-mount');
  if (!heroMount || !resultsMount) return;

  latestOnDataChanged = onDataChanged;
  const owner = getEffectiveOwner();
  const activeAffair = store.affairs.find((a) => a.order_index === store.selectedAffairId) || store.affairs[0];
  const effectiveYear = store.overrideBirthYear || owner.birth_year;
  const effectiveGender = store.overrideBirthYear ? store.overrideGender : owner.gender;
  latestActionParams = { affairId: store.selectedAffairId, birthYear: effectiveYear, gender: effectiveGender };

  const isHouseContext = activeAffair && activeAffair.category_code === 'xay_dung';
  const isPairContext = activeAffair && (activeAffair.category_code === 'hon_nhan' || activeAffair.order_index === 57);

  renderHeroShell(heroMount, activeAffair, owner, effectiveYear, effectiveGender, isHouseContext, isPairContext);
  resultsMount.innerHTML = renderLoadingState(`Đang tìm ngày đẹp cho "${activeAffair.modern_name}"...`);

  try {
    const startYear = Number(store.startDate.split('-')[0]) || new Date().getFullYear();
    const todayIso = toIsoDate(new Date());

    const searchPromise = api.searchDays({
      affair_id: store.selectedAffairId,
      start_date: store.startDate,
      end_date: store.endDate,
      birth_year: effectiveYear,
      gender: effectiveGender,
      hide_taboo: store.hideTaboo,
      limit: 40,
    });

    const todayPromise = api.getCalendarToday({
      targetDate: todayIso,
      birthYear: effectiveYear,
      gender: effectiveGender,
      affairId: store.selectedAffairId,
    }).catch(() => null);

    let contextPromise = Promise.resolve(null);
    if (isHouseContext) {
      contextPromise = api.precheckHouseBuilding({
        birth_year: owner.birth_year,
        target_year: startYear,
        gender: owner.gender,
      });
    } else if (isPairContext) {
      contextPromise = api.precheckCompatibility({
        person_a_year: owner.birth_year,
        person_a_gender: owner.gender,
        person_b_year: store.partnerBirthYear,
        person_b_gender: store.partnerGender,
        purpose: activeAffair.category_code === 'hon_nhan' ? 'marriage' : 'business',
      });
    }

    const [searchData, todayData, contextData] = await Promise.all([
      searchPromise,
      todayPromise,
      contextPromise,
    ]);

    if (ribbonMount && todayData) {
      renderTodayRibbon(ribbonMount, todayData, activeAffair, effectiveYear, effectiveGender, onDataChanged, switchView);
    }

    // Update live astro summary in Step 2 panel
    const astroEl = heroMount.querySelector('#cfg-astro-summary');
    if (astroEl && searchData.owner_profile) {
      const op = searchData.owner_profile;
      astroEl.textContent = `Mệnh ${op.nap_am} (${op.element}) · Cung phi ${op.cung_phi}`;
    }

    // Contextual precheck banner
    const contextMount = heroMount.querySelector('#contextual-precheck-mount');
    if (contextMount) {
      if (isHouseContext && contextData) {
        contextMount.innerHTML = renderContextualHouseBanner(contextData, owner, startYear);
        wireContextualHouseEvents(contextMount, onDataChanged, switchView);
      } else if (isPairContext && contextData) {
        contextMount.innerHTML = renderContextualPairBanner(contextData, owner);
        wireContextualPairEvents(contextMount, onDataChanged, switchView);
      } else {
        contextMount.innerHTML = '';
      }
    }

    let candidates = searchData.days || [];
    let filteredLowCount = 0;
    if (store.hideTaboo) {
      const beforeLen = candidates.length;
      candidates = candidates.filter((d) => d.score >= 5.0 && d.tier_code !== 'ky');
      filteredLowCount = beforeLen - candidates.length;
    }
    if (store.weekendOnly) {
      candidates = candidates.filter((d) => d.weekday_vi === 'Thứ Bảy' || d.weekday_vi === 'Chủ Nhật');
    }

    const validSet = new Set(candidates.map((d) => d.solar_date));
    store.pinnedDates = store.pinnedDates.filter((d) => validSet.has(d));

    let compareData = null;
    if (store.pinnedDates.length >= 2) {
      compareData = await api.compareDates({
        affair_id: store.selectedAffairId,
        dates: store.pinnedDates.slice(0, 4),
        birth_year: effectiveYear,
        gender: effectiveGender,
      });
    }

    renderResultsGrid(resultsMount, searchData, candidates, filteredLowCount, compareData, activeAffair, effectiveYear, effectiveGender, onDataChanged);
    updateFloatingCompareDock();
  } catch (err) {
    resultsMount.innerHTML = `<div class="apple-card p-6 rounded-[24px] bg-[#fee2e2] text-[#dc2626] text-sm">Không thể tải ngày tốt: ${escapeHtml(err.message)}</div>`;
  }

  wireHeroEvents(heroMount, onDataChanged, switchView);
}

function renderTodayRibbon(mount, todayData, activeAffair, effectiveYear, effectiveGender, onDataChanged, switchView) {
  const ev = todayData.day_evaluation;
  const meta = getAppleTierMeta(ev.tier_code);
  const daytimeGood = (todayData.optimal_hours || [])
    .filter((h) => !h.clashes_owner && h.is_daytime)
    .slice(0, 2);
  const displayHours = daytimeGood.length > 0
    ? daytimeGood
    : (todayData.optimal_hours || []).filter((h) => !h.clashes_owner).slice(0, 2);

  mount.innerHTML = `
    <div class="apple-card rounded-2xl sm:rounded-full px-4 sm:px-6 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
      <div class="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
        <span class="inline-flex items-center gap-2 font-semibold text-[#1d1d1f]">
          <span class="w-2 h-2 rounded-full ${meta.dotClass}"></span>
          <span>Hôm nay: ${escapeHtml(ev.weekday_vi)}, ${escapeHtml(formatIsoToDisplay(ev.solar_date))}</span>
        </span>
        <span class="text-[#6e6e73] tabular-nums">Âm lịch ${ev.lunar_date.day}/${ev.lunar_date.month} · Ngày ${escapeHtml(ev.can_chi.day)} · Tiết ${escapeHtml(ev.solar_term)}</span>
        ${displayHours.length > 0 ? `
          <span class="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#f5f5f7] text-[#1d1d1f] font-medium tabular-nums">
            <span class="material-symbols-outlined text-[14px] text-[#d97706]">wb_sunny</span>
            <span>Giờ đẹp: ${displayHours.map((h) => h.time_range).join(', ')}</span>
          </span>
        ` : ''}
      </div>

      <div class="flex items-center gap-3 shrink-0 text-xs font-medium">
        <button type="button" id="ribbon-open-today" class="text-[#0071e3] hover:underline cursor-pointer whitespace-nowrap">
          Xem chi tiết hôm nay
        </button>
        <span class="text-black/15">|</span>
        <button type="button" id="ribbon-open-calendar" class="text-[#1d1d1f] hover:text-[#0071e3] cursor-pointer whitespace-nowrap">
          Mở Lịch tháng →
        </button>
      </div>
    </div>
  `;

  mount.querySelector('#ribbon-open-today')?.addEventListener('click', () => {
    openActionSheetModal({
      targetDate: ev.solar_date,
      affairId: activeAffair.order_index,
      birthYear: effectiveYear,
      gender: effectiveGender,
      onSaved: onDataChanged,
    });
  });

  mount.querySelector('#ribbon-open-calendar')?.addEventListener('click', () => {
    if (switchView) switchView('calendar');
  });
}

function renderHeroShell(heroMount, activeAffair, owner, effectiveYear, effectiveGender, isHouseContext, isPairContext) {
  const isKnownGoal = GOAL_TILES.some((g) => g.id === store.selectedAffairId);
  const profiles = store.profiles || [];

  heroMount.innerHTML = `
    <div class="space-y-8">
      <!-- Editorial Headline -->
      <div class="text-center max-w-4xl mx-auto space-y-3 pt-1">
        <div class="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white border border-black/[0.06] shadow-xs text-[#1d1d1f] text-xs font-medium">
          <span class="w-1.5 h-1.5 rounded-full bg-[#0071e3]"></span>
          Ngọc Hạp Chánh Tông · Cá nhân hóa theo tuổi gia chủ
        </div>
        <h1 class="text-3xl sm:text-5xl lg:text-[52px] font-semibold tracking-[-0.03em] leading-[1.08] text-[#1d1d1f]">
          Chọn ngày lành. Khởi đầu an tâm.
        </h1>
        <p class="text-sm sm:text-lg text-[#6e6e73] max-w-2xl mx-auto leading-relaxed">
          Chỉ cần chọn việc, tuổi và khoảng thời gian bên dưới. Hệ thống tự loại bỏ ngày đại kỵ, đề xuất giờ ban ngày đẹp nhất và soạn sẵn lễ vật, văn khấn.
        </p>
      </div>

      <!-- STEP 1: Choose Affair -->
      <div class="space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2.5">
            <span class="px-2.5 py-0.5 rounded-full bg-[#1d1d1f] text-white text-[11px] font-semibold">Bước 1</span>
            <h2 class="text-base sm:text-lg font-semibold text-[#1d1d1f]">Bạn dự định làm việc gì?</h2>
          </div>

          <button type="button" id="hero-open-83-modal" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-[#eff6ff] border border-black/[0.07] text-xs font-medium text-[#0071e3] shadow-xs transition-colors cursor-pointer whitespace-nowrap">
            ${renderInlineSvg('search', 'w-4 h-4 text-[#0071e3]')}
            <span>Tìm trong toàn bộ 83 vụ (Ctrl+K)</span>
          </button>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
          ${GOAL_TILES.map((g) => {
            const active = g.id === store.selectedAffairId;
            return `
              <button type="button" data-goal-id="${g.id}" class="goal-tile apple-card apple-card-hover relative text-left p-5 rounded-[24px] cursor-pointer flex flex-col justify-between min-h-[132px] ${
                active
                  ? '!border-[#0071e3] ring-2 ring-[#0071e3]/80 bg-gradient-to-b from-[#ffffff] to-[#f4f9ff]'
                  : 'bg-white'
              }">
                <div class="flex items-start justify-between gap-2">
                  <span class="w-10 h-10 rounded-xl bg-gradient-to-br ${g.bgClass} text-white flex items-center justify-center shadow-xs">
                    ${renderInlineSvg(g.icon, 'w-5 h-5 text-white')}
                  </span>
                  ${active ? `<span class="w-5 h-5 rounded-full bg-[#0071e3] text-white flex items-center justify-center">${renderInlineSvg('check', 'w-3.5 h-3.5 text-white')}</span>` : ''}
                </div>
                <div class="mt-4">
                  <div class="text-sm font-semibold text-[#1d1d1f] leading-snug">${escapeHtml(g.title)}</div>
                  <div class="text-xs text-[#6e6e73] mt-0.5">${escapeHtml(g.sub)}</div>
                </div>
              </button>
            `;
          }).join('')}
        </div>

        ${!isKnownGoal ? `
          <div class="apple-card rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 border-[#0071e3]/30 bg-[#f4f9ff]">
            <div class="flex items-center gap-2.5 text-sm">
              <span class="material-symbols-outlined text-[#0071e3] text-[20px]">task_alt</span>
              <span>Đang xem cho: <strong class="text-[#1d1d1f]">${escapeHtml(activeAffair.modern_name)}</strong> <span class="text-xs text-[#6e6e73]">(Vụ #${activeAffair.order_index} · ${escapeHtml(activeAffair.classic_name)})</span></span>
            </div>
            <button type="button" id="cfg-pick-affair" class="text-xs font-semibold text-[#0071e3] hover:underline cursor-pointer">Đổi sang việc khác →</button>
          </div>
        ` : ''}
      </div>

      <!-- STEP 2 & STEP 3 Side-by-Side Apple Configurator Panels -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <!-- STEP 2: Who is it for? -->
        <div class="lg:col-span-6 apple-card rounded-[28px] p-6 sm:p-7 space-y-5">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2.5">
              <span class="px-2.5 py-0.5 rounded-full bg-[#1d1d1f] text-white text-[11px] font-semibold">Bước 2</span>
              <h2 class="text-base font-semibold text-[#1d1d1f]">Xem cho tuổi của ai?</h2>
            </div>
            <button type="button" id="step2-manage-profiles" class="text-xs font-medium text-[#0071e3] hover:underline cursor-pointer whitespace-nowrap">
              + Quản lý gia đình
            </button>
          </div>

          <!-- Saved Family Quick Switcher Pills -->
          ${profiles.length > 0 ? `
            <div class="flex flex-wrap items-center gap-2">
              ${profiles.map((p) => {
                const isSelected = !store.overrideBirthYear && p.is_default;
                return `
                  <button type="button" data-quick-profile="${p.id}" class="quick-profile-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#1d1d1f] text-white shadow-xs'
                      : 'bg-[#f5f5f7] text-[#1d1d1f] hover:bg-[#e8e8ed]'
                  }">
                    ${isSelected ? '<span class="w-1.5 h-1.5 rounded-full bg-[#30d158]"></span>' : ''}
                    <span>${escapeHtml(p.full_name)} · ${p.birth_year}</span>
                  </button>
                `;
              }).join('')}
              ${store.overrideBirthYear ? `
                <button type="button" id="cfg-reset-borrow" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#eff6ff] text-[#0071e3] text-xs font-semibold cursor-pointer">
                  <span>Đang xem tuổi ${effectiveYear} · Quay về ${owner.birth_year}</span>
                  <span>×</span>
                </button>
              ` : ''}
            </div>
          ` : ''}

          <!-- Custom Birth Year & Gender Selector -->
          <div class="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
            <div class="sm:col-span-7">
              <label for="cfg-birth-year" class="block text-xs font-medium text-[#6e6e73] mb-1.5">Năm sinh (Dương lịch · Can Chi)</label>
              <select id="cfg-birth-year" class="apple-select w-full rounded-xl bg-[#f5f5f7] hover:bg-[#ededf0] px-3.5 py-2.5 text-sm font-semibold text-[#1d1d1f] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0071e3] cursor-pointer">
                ${renderBirthYearOptions(effectiveYear)}
              </select>
            </div>

            <div class="sm:col-span-5">
              <div class="text-xs font-medium text-[#6e6e73] mb-1.5">Giới tính (để tính Cung Phi)</div>
              <div class="grid grid-cols-2 rounded-xl bg-[#f5f5f7] p-1">
                <button type="button" data-gender-val="male" class="cfg-gender-pill py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                  effectiveGender === 'male' ? 'bg-white text-[#1d1d1f] shadow-xs' : 'text-[#6e6e73] hover:text-[#1d1d1f]'
                }">Nam</button>
                <button type="button" data-gender-val="female" class="cfg-gender-pill py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                  effectiveGender === 'female' ? 'bg-white text-[#1d1d1f] shadow-xs' : 'text-[#6e6e73] hover:text-[#1d1d1f]'
                }">Nữ</button>
              </div>
            </div>
          </div>

          <div id="cfg-astro-summary" class="text-xs text-[#6e6e73] flex items-center gap-1.5 pt-1">
            <span class="material-symbols-outlined text-[15px] text-[#0071e3]">auto_awesome</span>
            <span>Tuổi ${effectiveYear} (${getCanChiYearName(effectiveYear)})</span>
          </div>
        </div>

        <!-- STEP 3: When & Preferences -->
        <div class="lg:col-span-6 apple-card rounded-[28px] p-6 sm:p-7 space-y-5">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2.5">
              <span class="px-2.5 py-0.5 rounded-full bg-[#1d1d1f] text-white text-[11px] font-semibold">Bước 3</span>
              <h2 class="text-base font-semibold text-[#1d1d1f]">Dự kiến làm khi nào?</h2>
            </div>
            <span class="text-xs text-[#6e6e73] tabular-nums">${escapeHtml(formatIsoToDisplay(store.startDate))} – ${escapeHtml(formatIsoToDisplay(store.endDate))}</span>
          </div>

          <div>
            <div class="text-xs font-medium text-[#6e6e73] mb-2">Khoảng thời gian tìm kiếm</div>
            <div class="flex flex-wrap items-center gap-2">
              ${[15, 30, 60, 90].map((d) => {
                const active = !store.customRangeMode && store.timeframeDays === d;
                return `
                  <button type="button" data-tf-days="${d}" class="tf-pill px-3.5 py-2 rounded-full text-xs font-semibold cursor-pointer transition-all ${
                    active ? 'bg-[#1d1d1f] text-white shadow-xs' : 'bg-[#f5f5f7] text-[#1d1d1f] hover:bg-[#e8e8ed]'
                  }">${d} ngày tới</button>
                `;
              }).join('')}
              <button type="button" id="cfg-custom-range-btn" class="px-3.5 py-2 rounded-full text-xs font-semibold cursor-pointer transition-all ${
                store.customRangeMode ? 'bg-[#0071e3] text-white shadow-xs' : 'bg-[#f5f5f7] text-[#1d1d1f] hover:bg-[#e8e8ed]'
              }">Chọn ngày cụ thể</button>
            </div>

            ${store.customRangeMode ? `
              <div class="grid grid-cols-2 gap-3 mt-3 p-3 rounded-2xl bg-[#f5f5f7]">
                <div>
                  <label for="cfg-date-start" class="block text-[11px] text-[#6e6e73] mb-1">Từ ngày</label>
                  <input id="cfg-date-start" type="date" value="${store.startDate}" class="w-full rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-[#1d1d1f] focus:outline-none focus:ring-2 focus:ring-[#0071e3]" />
                </div>
                <div>
                  <label for="cfg-date-end" class="block text-[11px] text-[#6e6e73] mb-1">Đến ngày</label>
                  <input id="cfg-date-end" type="date" value="${store.endDate}" class="w-full rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-[#1d1d1f] focus:outline-none focus:ring-2 focus:ring-[#0071e3]" />
                </div>
              </div>
            ` : ''}
          </div>

          <!-- iOS Toggles -->
          <div class="pt-2 border-t border-black/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
            <label class="inline-flex items-center gap-3 text-xs font-medium text-[#1d1d1f] cursor-pointer select-none">
              <input id="cfg-weekend-only" type="checkbox" class="sr-only" ${store.weekendOnly ? 'checked' : ''} />
              <span class="apple-switch"></span>
              <span>Chỉ xem Thứ Bảy &amp; Chủ Nhật</span>
            </label>

            <label class="inline-flex items-center gap-3 text-xs font-medium text-[#1d1d1f] cursor-pointer select-none">
              <input id="cfg-hide-taboo" type="checkbox" class="sr-only" ${store.hideTaboo ? 'checked' : ''} />
              <span class="apple-switch"></span>
              <span>Ẩn ngày đại kỵ &amp; xung tuổi</span>
            </label>
          </div>
        </div>
      </div>

      <!-- Contextual Advisor Mount -->
      <div id="contextual-precheck-mount">${isHouseContext || isPairContext ? '<div class="text-xs text-[#6e6e73] text-center py-2">Đang đối chiếu tuổi cho công việc này...</div>' : ''}</div>
    </div>
  `;
}

function renderContextualHouseBanner(houseRes, owner, targetYear) {
  const { tam_tai, kim_lau, hoang_oc } = houseRes.checks;
  const violatedList = [
    tam_tai.violated ? 'Tam Tai' : null,
    kim_lau.violated ? kim_lau.status : null,
    hoang_oc.violated ? `Hoang Ốc (${hoang_oc.palace_name})` : null,
  ].filter(Boolean);

  if (houseRes.is_good_year) {
    return `
      <div class="apple-card rounded-[24px] bg-gradient-to-r from-[#ecfdf5] to-white border-[#86efac]/60 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="flex items-start gap-3.5">
          <span class="w-10 h-10 rounded-full bg-[#16a34a] text-white flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[20px]">verified</span>
          </span>
          <div>
            <div class="text-sm font-semibold text-[#1d1d1f]">
              Tuổi ${owner.birth_year} (${escapeHtml(houseRes.owner.can_chi_year)}) rất đẹp để tự đứng tên làm nhà năm ${targetYear}
            </div>
            <p class="text-xs text-[#15803d] mt-1">Không phạm Tam Tai, không phạm Kim Lâu và đắc cung ${escapeHtml(hoang_oc.palace_name)}.</p>
          </div>
        </div>
        <button type="button" id="ctx-open-precheck-view" class="text-xs font-semibold text-[#15803d] hover:underline shrink-0 cursor-pointer">Xem chi tiết 3 hạn →</button>
      </div>
    `;
  }

  const borrowed = (houseRes.borrowed_ages_suggestions || []).slice(0, 4);
  return `
    <div class="apple-card rounded-[24px] bg-gradient-to-r from-[#fff7ed] to-white border-[#fdba74]/70 p-5 sm:p-6 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex items-start gap-3.5">
          <span class="w-10 h-10 rounded-full bg-[#ea580c] text-white flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[20px]">lightbulb</span>
          </span>
          <div>
            <div class="text-sm font-semibold text-[#1d1d1f]">
              Lưu ý làm nhà năm ${targetYear}: Tuổi ${owner.birth_year} (${escapeHtml(houseRes.owner.can_chi_year)}) phạm ${escapeHtml(violatedList.join(' & '))}
            </div>
            <p class="text-xs text-[#6e6e73] mt-1">
              Theo dân gian nên mượn tuổi người hợp dưới đây để động thổ thay (bấm 1 chạm để xem ngày tốt theo tuổi mượn):
            </p>
          </div>
        </div>
        <button type="button" id="ctx-open-precheck-view" class="text-xs font-semibold text-[#0071e3] hover:underline shrink-0 cursor-pointer">Kiểm tra năm đẹp khác →</button>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        ${borrowed.map((b) => {
          const active = store.overrideBirthYear === b.birth_year;
          return `
            <button type="button" data-borrow-pick="${b.birth_year}" class="ctx-borrow-pill px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              active
                ? 'bg-[#0071e3] text-white shadow-sm'
                : 'bg-white border border-black/[0.08] text-[#1d1d1f] hover:border-[#0071e3] hover:text-[#0071e3]'
            }">
              Mượn tuổi ${b.birth_year} (${escapeHtml(b.can_chi)})
            </button>
          `;
        }).join('')}
        ${store.overrideBirthYear ? `
          <button type="button" id="ctx-clear-borrow" class="px-3.5 py-2 rounded-full text-xs font-medium text-[#6e6e73] hover:text-[#1d1d1f] cursor-pointer">
            Quay về tuổi ${owner.birth_year}
          </button>
        ` : ''}
      </div>
    </div>
  `;
}

function renderContextualPairBanner(compatRes, owner) {
  const pa = compatRes.person_a;
  const pb = compatRes.person_b;
  const isGood = compatRes.total_score >= 6.5;

  return `
    <div class="apple-card rounded-[24px] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div class="flex items-start sm:items-center gap-3.5">
        <span class="w-10 h-10 rounded-full bg-[#eff6ff] text-[#0071e3] flex items-center justify-center shrink-0">
          <span class="material-symbols-outlined text-[20px]">diversity_1</span>
        </span>
        <div>
          <div class="text-sm font-semibold text-[#1d1d1f]">
            Độ hợp tuổi 2 người: ${escapeHtml(pa.can_chi_year)} (${owner.birth_year}) &amp; ${escapeHtml(pb.can_chi_year)} (${store.partnerBirthYear}) —
            <span class="${isGood ? 'text-[#15803d]' : 'text-[#b45309]'}">${compatRes.total_score}/10 (${escapeHtml(compatRes.verdict)})</span>
          </div>
          <p class="text-xs text-[#6e6e73] mt-1">
            ${escapeHtml(compatRes.layers.map((l) => `${l.layer}: ${l.score}/${l.max_score}`).join(' · '))}
          </p>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2.5 shrink-0">
        <span class="text-xs text-[#6e6e73]">Tuổi người thứ 2:</span>
        <select id="ctx-partner-year" aria-label="Năm sinh người thứ hai" class="apple-select rounded-xl bg-[#f5f5f7] px-3 py-1.5 text-xs font-semibold text-[#1d1d1f] cursor-pointer">
          ${renderBirthYearOptions(store.partnerBirthYear)}
        </select>
        <div class="inline-flex rounded-xl bg-[#f5f5f7] p-0.5">
          <button type="button" data-partner-g="female" class="ctx-partner-gender-pill px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer ${store.partnerGender === 'female' ? 'bg-white text-[#1d1d1f] shadow-xs' : 'text-[#6e6e73]'}">Nữ</button>
          <button type="button" data-partner-g="male" class="ctx-partner-gender-pill px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer ${store.partnerGender === 'male' ? 'bg-white text-[#1d1d1f] shadow-xs' : 'text-[#6e6e73]'}">Nam</button>
        </div>
      </div>
    </div>
  `;
}

function renderResultsGrid(resultsMount, searchData, candidates, filteredLowCount, compareData, activeAffair, effectiveYear, effectiveGender, onDataChanged) {
  if (candidates.length === 0) {
    resultsMount.innerHTML = `
      <div class="apple-card rounded-[28px] p-10 sm:p-14 text-center space-y-4 max-w-3xl mx-auto">
        <span class="inline-flex w-12 h-12 rounded-full bg-[#f5f5f7] text-[#6e6e73] items-center justify-center">
          <span class="material-symbols-outlined text-[24px]">event_busy</span>
        </span>
        <h2 class="text-xl font-semibold text-[#1d1d1f]">Chưa có ngày tốt (từ 5.0 điểm trở lên) trong khoảng đang chọn</h2>
        <p class="text-sm text-[#6e6e73]">Hãy thử mở rộng khoảng tìm kiếm lên 90 ngày tới, hoặc tắt bộ lọc chỉ xem cuối tuần.</p>
        <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button type="button" id="res-expand-90" class="px-5 py-2.5 rounded-full bg-[#0071e3] text-white text-xs font-semibold cursor-pointer">
            Tìm trong 90 ngày tới
          </button>
          ${store.weekendOnly ? `
            <button type="button" id="res-unfilter-wknd" class="px-5 py-2.5 rounded-full bg-[#f5f5f7] text-[#1d1d1f] text-xs font-semibold cursor-pointer">
              Xem cả ngày trong tuần
            </button>
          ` : ''}
        </div>
      </div>
    `;

    resultsMount.querySelector('#res-expand-90')?.addEventListener('click', () => {
      const todayIso = toIsoDate(new Date());
      store.customRangeMode = false;
      store.timeframeDays = 90;
      store.startDate = todayIso;
      store.endDate = addDaysIso(todayIso, 90);
      renderHeroAndResults(onDataChanged);
    });
    resultsMount.querySelector('#res-unfilter-wknd')?.addEventListener('click', () => {
      store.weekendOnly = false;
      renderHeroAndResults(onDataChanged);
    });
    return;
  }

  const bestDay = candidates[0];
  const goodWeekendBest = candidates.find(
    (d) =>
      d.solar_date !== bestDay.solar_date
      && d.score >= 6.0
      && (d.weekday_vi === 'Thứ Bảy' || d.weekday_vi === 'Chủ Nhật')
  );
  const altDay = goodWeekendBest || (candidates.length > 1 ? candidates[1] : null);
  const altBadgeLabel = goodWeekendBest ? 'Cuối tuần đẹp nhất' : 'Phương án tốt thứ 2';
  const totalFilteredCount = (searchData.filtered_taboo_count || 0) + filteredLowCount;

  const remaining = candidates
    .filter((d) => d.solar_date !== bestDay.solar_date && d.solar_date !== altDay?.solar_date)
    .slice(0, 12);

  resultsMount.innerHTML = `
    <div class="space-y-8">
      <!-- Results Title Bar -->
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 class="text-2xl sm:text-3xl font-semibold tracking-tight text-[#1d1d1f]">
            Gợi ý tốt nhất cho ${escapeHtml(activeAffair.modern_name)}
          </h2>
          <p class="text-sm text-[#6e6e73] mt-1">
            Tìm thấy <strong class="text-[#1d1d1f]">${candidates.length} ngày phù hợp</strong> cho tuổi <strong class="text-[#1d1d1f]">${effectiveYear} (${getCanChiYearName(effectiveYear)})</strong>
            ${totalFilteredCount > 0 ? ` · đã ẩn ${totalFilteredCount} ngày kỵ, xung tuổi hoặc điểm thấp` : ''}.
          </p>
        </div>
        <div class="text-xs text-[#6e6e73]">
          Bấm <strong class="text-[#1d1d1f]">+ So sánh</strong> ở tối đa 4 ngày để đối chiếu song song
        </div>
      </div>

      <!-- Top Spotlight Row -->
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <div class="${altDay ? 'xl:col-span-7' : 'xl:col-span-12'}">
          ${renderSpotlightCard(bestDay, activeAffair, store.pinnedDates.includes(bestDay.solar_date), {
            isPrimary: true,
            badgeText: 'Lựa chọn số 1 khuyên dùng',
          })}
        </div>
        ${altDay ? `
          <div class="xl:col-span-5">
            ${renderSpotlightCard(altDay, activeAffair, store.pinnedDates.includes(altDay.solar_date), {
              isPrimary: false,
              badgeText: altBadgeLabel,
            })}
          </div>
        ` : ''}
      </div>

      <!-- Inline Comparison Strip (auto appears when >= 2 dates pinned) -->
      <div id="compare-strip-mount" class="scroll-mt-24">${compareData && compareData.comparisons.length >= 2 ? renderAppleCompareStrip(compareData) : ''}</div>

      <!-- Remaining Good Dates Grid -->
      ${remaining.length > 0 ? `
        <div class="space-y-4">
          <h3 class="text-lg font-semibold text-[#1d1d1f]">Các ngày tốt khác bạn có thể cân nhắc</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            ${remaining.map((d) => renderAppleDateCard(d, store.pinnedDates.includes(d.solar_date))).join('')}
          </div>
        </div>
      ` : ''}
    </div>
  `;

  wireResultsInteractions(resultsMount, effectiveYear, effectiveGender, onDataChanged);
}

function renderSpotlightCard(d, activeAffair, isPinned, { isPrimary, badgeText }) {
  const reasons = summarizeHumanReasons(d, activeAffair.modern_name);
  const topHours = (d.hoang_dao_hours || []).filter((h) => !h.clashes_owner).slice(0, 3);
  const isWeekend = d.weekday_vi === 'Thứ Bảy' || d.weekday_vi === 'Chủ Nhật';

  return `
    <article class="${isPrimary ? 'apple-spotlight-card' : 'apple-card apple-card-hover'} h-full rounded-[30px] p-6 sm:p-8 flex flex-col justify-between gap-6">
      <div class="space-y-5">
        <!-- Top Row: Badge + Ring -->
        <div class="flex items-start justify-between gap-4">
          <div class="space-y-2">
            <div class="flex flex-wrap items-center gap-2">
              <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                isPrimary ? 'bg-[#0071e3] text-white' : 'bg-[#f5f5f7] text-[#1d1d1f]'
              }">
                <span class="material-symbols-outlined text-[14px]">${isPrimary ? 'star' : 'weekend'}</span>
                <span>${escapeHtml(badgeText)}</span>
              </span>
              ${isWeekend ? '<span class="px-2.5 py-1 rounded-full bg-white border border-black/[0.06] text-[#6e6e73] text-[11px] font-medium">Cuối tuần</span>' : ''}
            </div>

            <div>
              <h3 class="text-2xl sm:text-3xl font-semibold tracking-tight text-[#1d1d1f] tabular-nums">
                ${escapeHtml(d.weekday_vi)}, ${escapeHtml(formatIsoToFullVi(d.solar_date))}
              </h3>
              <p class="text-xs sm:text-sm text-[#6e6e73] mt-1 tabular-nums">
                Âm lịch ${escapeHtml(d.lunar_date.day + '/' + d.lunar_date.month)} · Ngày ${escapeHtml(d.can_chi.day)} · Tiết ${escapeHtml(d.solar_term)}
              </p>
            </div>
          </div>

          ${renderScoreRing({ score: d.score, tierCode: d.tier_code, size: isPrimary ? 74 : 64 })}
        </div>

        <!-- Plain Vietnamese Reasons -->
        <div class="rounded-2xl ${isPrimary ? 'bg-white/85 border border-black/[0.05]' : 'bg-[#f5f5f7]'} p-4 space-y-2">
          <div class="text-xs font-semibold text-[#1d1d1f]">Vì sao nên chọn ngày này?</div>
          <ul class="space-y-1.5 text-xs text-[#424245]">
            ${reasons.slice(0, isPrimary ? 3 : 2).map((r) => `
              <li class="flex items-start gap-2">
                <span class="material-symbols-outlined text-[#16a34a] text-[15px] mt-0.5 shrink-0">check_circle</span>
                <span>${escapeHtml(r)}</span>
              </li>
            `).join('')}
          </ul>
        </div>

        <!-- Daytime Hours + Directions -->
        <div class="space-y-2">
          <div class="text-xs font-medium text-[#6e6e73]">Giờ tốt thuận tiện ban ngày:</div>
          <div class="flex flex-wrap gap-2">
            ${topHours.map((h) => {
              const badge = getHourPeriodBadge(h.period_label);
              return `
                <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-black/[0.06] text-xs font-medium text-[#1d1d1f] tabular-nums shadow-2xs">
                  <span class="material-symbols-outlined text-[14px] ${badge.colorClass}">${badge.icon}</span>
                  <span>${escapeHtml(h.time_range)} · Giờ ${escapeHtml(h.chi)}</span>
                </span>
              `;
            }).join('')}
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-black/[0.06]">
        <button type="button" data-pin-date="${d.solar_date}" class="pin-compare-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
          isPinned ? 'btn-compare-active' : 'btn-compare-idle'
        }">
          ${renderInlineSvg(isPinned ? 'check' : 'plus', 'w-3.5 h-3.5')}
          <span>${isPinned ? 'Đang so sánh' : 'So sánh'}</span>
        </button>

        <button type="button" data-action-date="${d.solar_date}" class="open-action-sheet-btn inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs sm:text-sm font-medium shadow-xs transition-colors cursor-pointer">
          <span>${isPrimary ? 'Xem giờ cúng & Bài văn khấn' : 'Xem kế hoạch ngày này'}</span>
          <span class="material-symbols-outlined text-[16px]">arrow_forward</span>
        </button>
      </div>
    </article>
  `;
}

function renderAppleDateCard(d, isPinned) {
  const isWeekend = d.weekday_vi === 'Thứ Bảy' || d.weekday_vi === 'Chủ Nhật';
  const topHours = (d.hoang_dao_hours || []).filter((h) => !h.clashes_owner).slice(0, 2);

  return `
    <article class="apple-card apple-card-hover rounded-[26px] p-6 flex flex-col justify-between gap-5">
      <div class="space-y-4">
        <div class="flex items-start justify-between gap-3">
          <div>
            <div class="flex items-center gap-2">
              <span class="text-xs font-medium text-[#6e6e73]">${escapeHtml(d.weekday_vi)}</span>
              ${isWeekend ? '<span class="px-2 py-0.5 rounded-full bg-[#f5f5f7] text-[#1d1d1f] text-[10px] font-semibold">Cuối tuần</span>' : ''}
            </div>
            <h4 class="text-xl font-semibold tracking-tight text-[#1d1d1f] tabular-nums mt-0.5">
              ${escapeHtml(formatIsoToFullVi(d.solar_date))}
            </h4>
            <p class="text-xs text-[#6e6e73] mt-0.5 tabular-nums">
              Âm lịch ${escapeHtml(d.lunar_date.day + '/' + d.lunar_date.month)} · Ngày ${escapeHtml(d.can_chi.day)}
            </p>
          </div>

          ${renderScoreRing({ score: d.score, tierCode: d.tier_code, size: 54 })}
        </div>

        <p class="text-xs text-[#424245] leading-relaxed">
          Sao ${escapeHtml(d.star_28.name)} · Trực ${escapeHtml(d.truc_12.name)} · ${d.spirit.is_hoang_dao ? 'Hoàng Đạo' : 'Hắc Đạo'}${d.owner_compatibility ? ` · ${escapeHtml(d.owner_compatibility.chi_label)}` : ''}
        </p>

        <div class="flex flex-wrap gap-1.5">
          ${topHours.map((h) => {
            const badge = getHourPeriodBadge(h.period_label);
            return `
              <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#f5f5f7] text-[#1d1d1f] text-[11px] font-medium tabular-nums">
                <span class="material-symbols-outlined text-[13px] ${badge.colorClass}">${badge.icon}</span>
                <span>${escapeHtml(h.time_range)} · ${escapeHtml(h.chi)}</span>
              </span>
            `;
          }).join('')}
        </div>
      </div>

      <div class="flex items-center justify-between gap-3 pt-4 border-t border-black/[0.06]">
        <button type="button" data-pin-date="${d.solar_date}" class="pin-compare-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
          isPinned ? 'btn-compare-active' : 'btn-compare-idle'
        }">
          ${renderInlineSvg(isPinned ? 'check' : 'plus', 'w-3.5 h-3.5')}
          <span>${isPinned ? 'Đang so sánh' : 'So sánh'}</span>
        </button>

        <button type="button" data-action-date="${d.solar_date}" class="open-action-sheet-btn inline-flex items-center gap-1 text-xs font-semibold text-[#0071e3] hover:underline cursor-pointer">
          <span>Xem kế hoạch</span>
          <span class="material-symbols-outlined text-[15px]">chevron_right</span>
        </button>
      </div>
    </article>
  `;
}

function renderAppleCompareStrip(compareData) {
  const cols = compareData.comparisons;
  const bestDate = compareData.recommended_best_date;

  const rows = [
    { label: 'Điểm tổng', render: (c) => renderAppleScorePill({ score: c.score, tierCode: c.tier_code }) },
    { label: 'Âm lịch & Can Chi', render: (c) => `${escapeHtml(c.lunar_date.display)} · Ngày ${escapeHtml(c.can_chi.day)}` },
    { label: 'Sao & Trực', render: (c) => `Sao ${escapeHtml(c.star_28.name)} · Trực ${escapeHtml(c.truc_12.name)} (${c.spirit.is_hoang_dao ? 'Hoàng Đạo' : 'Hắc Đạo'})` },
    { label: 'Độ hợp tuổi', render: (c) => c.owner_compatibility ? escapeHtml(c.owner_compatibility.chi_label) : '—' },
    { label: 'Hướng tốt', render: (c) => `Tài Thần: ${escapeHtml(c.directions.tai_than)} · Hỷ Thần: ${escapeHtml(c.directions.hy_than)}` },
  ];

  return `
    <div class="apple-card rounded-[28px] p-6 sm:p-8 space-y-5 border-[#0071e3]/20 fade-in-up">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 class="text-lg font-semibold text-[#1d1d1f]">Đối chiếu ${cols.length} ngày đang chọn</h3>
          <p class="text-xs text-[#6e6e73] mt-0.5">So sánh trực tiếp điểm Ngọc Hạp, hợp tuổi và hướng xuất hành để chốt ngày phù hợp nhất.</p>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" id="clear-compare-btn" class="px-3.5 py-1.5 rounded-full bg-[#f5f5f7] hover:bg-[#e8e8ed] text-xs font-medium text-[#1d1d1f] cursor-pointer">Bỏ chọn tất cả</button>
          ${bestDate ? `
            <button type="button" data-action-date="${bestDate}" class="open-action-sheet-btn px-4 py-1.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-semibold cursor-pointer">
              Chọn ngày tốt nhất (${formatIsoToDisplay(bestDate)})
            </button>
          ` : ''}
        </div>
      </div>

      <div class="overflow-x-auto rounded-2xl border border-black/[0.06]">
        <table class="w-full text-left border-collapse text-xs sm:text-sm">
          <thead class="bg-[#f5f5f7]">
            <tr class="border-b border-black/[0.06]">
              <th class="py-3 px-4 font-semibold text-[#6e6e73] w-40">Tiêu chí</th>
              ${cols.map((c) => `
                <th class="py-3 px-4 font-semibold text-[#1d1d1f] ${c.solar_date === bestDate ? 'bg-[#eff6ff]/70' : ''}">
                  ${c.solar_date === bestDate ? '<span class="inline-block px-2 py-0.5 rounded-full bg-[#0071e3] text-white text-[10px] mr-1.5">Khuyên chọn</span>' : ''}
                  <span>${escapeHtml(c.weekday_vi)}, ${escapeHtml(formatIsoToDisplay(c.solar_date))}</span>
                </th>
              `).join('')}
            </tr>
          </thead>
          <tbody class="divide-y divide-black/[0.05] bg-white">
            ${rows.map((r) => `
              <tr>
                <td class="py-3.5 px-4 text-[#6e6e73] font-medium">${r.label}</td>
                ${cols.map((c) => `<td class="py-3.5 px-4 text-[#1d1d1f] ${c.solar_date === bestDate ? 'bg-[#eff6ff]/30' : ''}">${r.render(c)}</td>`).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function wireResultsInteractions(resultsMount, effectiveYear, effectiveGender, onDataChanged) {
  const syncPinButtonsUi = () => {
    resultsMount.querySelectorAll('.pin-compare-btn').forEach((btn) => {
      const dateStr = btn.getAttribute('data-pin-date');
      const active = store.pinnedDates.includes(dateStr);
      btn.className = `pin-compare-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
        active ? 'btn-compare-active' : 'btn-compare-idle'
      }`;
      btn.innerHTML = `
        ${renderInlineSvg(active ? 'check' : 'plus', 'w-3.5 h-3.5')}
        <span>${active ? 'Đang so sánh' : 'So sánh'}</span>
      `;
    });
  };

  const wireCompareStripEvents = (scopeEl) => {
    scopeEl.querySelector('#clear-compare-btn')?.addEventListener('click', () => {
      store.pinnedDates = [];
      syncPinButtonsUi();
      refreshCompareStrip();
    });
    scopeEl.querySelectorAll('.open-action-sheet-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        openActionSheetModal({
          targetDate: btn.getAttribute('data-action-date'),
          affairId: store.selectedAffairId,
          birthYear: effectiveYear,
          gender: effectiveGender,
          onSaved: onDataChanged,
        });
      });
    });
  };

  const refreshCompareStrip = async () => {
    updateFloatingCompareDock();
    const stripMount = resultsMount.querySelector('#compare-strip-mount');
    if (!stripMount) return;
    if (store.pinnedDates.length < 2) {
      stripMount.innerHTML = '';
      return;
    }
    try {
      const cmp = await api.compareDates({
        affair_id: store.selectedAffairId,
        dates: store.pinnedDates.slice(0, 4),
        birth_year: effectiveYear,
        gender: effectiveGender,
      });
      stripMount.innerHTML = cmp && cmp.comparisons.length >= 2 ? renderAppleCompareStrip(cmp) : '';
      wireCompareStripEvents(stripMount);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const stripMountInitial = resultsMount.querySelector('#compare-strip-mount');
  if (stripMountInitial) wireCompareStripEvents(stripMountInitial);

  resultsMount.querySelectorAll('.pin-compare-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dateStr = btn.getAttribute('data-pin-date');
      if (store.pinnedDates.includes(dateStr)) {
        store.pinnedDates = store.pinnedDates.filter((x) => x !== dateStr);
      } else {
        if (store.pinnedDates.length >= 4) {
          showToast('Chỉ so sánh tối đa 4 ngày cùng lúc.', 'error');
          return;
        }
        store.pinnedDates.push(dateStr);
      }
      syncPinButtonsUi();
      refreshCompareStrip();
    });
  });

  resultsMount.querySelectorAll('.open-action-sheet-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      openActionSheetModal({
        targetDate: btn.getAttribute('data-action-date'),
        affairId: store.selectedAffairId,
        birthYear: effectiveYear,
        gender: effectiveGender,
        onSaved: onDataChanged,
      });
    });
  });

  // Bind dock events cleanly without accumulating duplicate global handlers
  window.onClearCompareFromDock = () => {
    store.pinnedDates = [];
    syncPinButtonsUi();
    refreshCompareStrip();
  };
  window.onRemoveCompareFromDock = (targetDate) => {
    store.pinnedDates = store.pinnedDates.filter((d) => d !== targetDate);
    syncPinButtonsUi();
    refreshCompareStrip();
  };
}

if (!window.__ngochapDockEventsRegistered) {
  window.__ngochapDockEventsRegistered = true;
  window.addEventListener('ngochap:clear-compare', () => window.onClearCompareFromDock?.());
  window.addEventListener('ngochap:remove-compare-date', (e) => window.onRemoveCompareFromDock?.(e.detail));
}

function wireHeroEvents(heroMount, onDataChanged, switchView) {
  const openAffairPicker = () => {
    openAllAffairsModal((affairId) => {
      store.selectedAffairId = affairId;
      store.pinnedDates = [];
      renderHeroAndResults(onDataChanged, { switchView });
    });
  };

  heroMount.querySelector('#hero-open-83-modal')?.addEventListener('click', openAffairPicker);
  heroMount.querySelector('#cfg-pick-affair')?.addEventListener('click', openAffairPicker);

  heroMount.querySelectorAll('.goal-tile').forEach((tile) => {
    tile.addEventListener('click', () => {
      store.selectedAffairId = Number(tile.getAttribute('data-goal-id'));
      store.pinnedDates = [];
      renderHeroAndResults(onDataChanged, { switchView });
    });
  });

  heroMount.querySelector('#step2-manage-profiles')?.addEventListener('click', () => {
    openProfilesDrawer((rerender) => {
      if (onDataChanged) return onDataChanged(rerender);
    });
  });

  heroMount.querySelectorAll('.quick-profile-pill').forEach((pill) => {
    pill.addEventListener('click', async () => {
      const id = Number(pill.getAttribute('data-quick-profile'));
      try {
        await api.setDefaultProfile(id);
        store.overrideBirthYear = null;
        store.pinnedDates = [];
        showToast('Đã chuyển hồ sơ tuổi đang xem.');
        if (onDataChanged) await onDataChanged(true);
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });

  heroMount.querySelector('#cfg-reset-borrow')?.addEventListener('click', () => {
    store.overrideBirthYear = null;
    store.pinnedDates = [];
    renderHeroAndResults(onDataChanged, { switchView });
  });

  const applyYearOrGender = (newGender = null) => {
    const owner = getEffectiveOwner();
    const by = Number(heroMount.querySelector('#cfg-birth-year').value);
    const g = newGender || (store.overrideBirthYear ? store.overrideGender : owner.gender);
    if (by && (by !== owner.birth_year || g !== owner.gender)) {
      store.overrideBirthYear = by;
      store.overrideGender = g;
    } else {
      store.overrideBirthYear = null;
      store.overrideGender = g;
    }
    store.pinnedDates = [];
    renderHeroAndResults(onDataChanged, { switchView });
  };

  heroMount.querySelector('#cfg-birth-year')?.addEventListener('change', () => applyYearOrGender(null));
  heroMount.querySelectorAll('.cfg-gender-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyYearOrGender(btn.getAttribute('data-gender-val'));
    });
  });

  heroMount.querySelectorAll('.tf-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      const days = Number(pill.getAttribute('data-tf-days'));
      const todayIso = toIsoDate(new Date());
      store.customRangeMode = false;
      store.timeframeDays = days;
      store.startDate = todayIso;
      store.endDate = addDaysIso(todayIso, days);
      store.pinnedDates = [];
      renderHeroAndResults(onDataChanged, { switchView });
    });
  });

  heroMount.querySelector('#cfg-custom-range-btn')?.addEventListener('click', () => {
    store.customRangeMode = !store.customRangeMode;
    renderHeroAndResults(onDataChanged, { switchView });
  });

  const applyCustomDates = () => {
    const s = heroMount.querySelector('#cfg-date-start')?.value;
    const e = heroMount.querySelector('#cfg-date-end')?.value;
    if (!s || !e) return;
    store.startDate = s;
    store.endDate = e >= s ? e : addDaysIso(s, 30);
    store.pinnedDates = [];
    renderHeroAndResults(onDataChanged, { switchView });
  };

  heroMount.querySelector('#cfg-date-start')?.addEventListener('change', applyCustomDates);
  heroMount.querySelector('#cfg-date-end')?.addEventListener('change', applyCustomDates);

  heroMount.querySelector('#cfg-weekend-only')?.addEventListener('change', (e) => {
    store.weekendOnly = e.target.checked;
    renderHeroAndResults(onDataChanged, { switchView });
  });

  heroMount.querySelector('#cfg-hide-taboo')?.addEventListener('change', (e) => {
    store.hideTaboo = e.target.checked;
    store.pinnedDates = [];
    renderHeroAndResults(onDataChanged, { switchView });
  });
}

function wireContextualHouseEvents(contextMount, onDataChanged, switchView) {
  contextMount.querySelector('#ctx-open-precheck-view')?.addEventListener('click', () => {
    store.precheckTab = 'house';
    if (switchView) switchView('precheck');
  });

  contextMount.querySelectorAll('.ctx-borrow-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      const y = Number(btn.getAttribute('data-borrow-pick'));
      store.overrideBirthYear = y;
      store.overrideGender = 'male';
      store.pinnedDates = [];
      showToast(`Đang xem ngày động thổ theo tuổi mượn ${y} (${getCanChiYearName(y)})`);
      renderHeroAndResults(onDataChanged, { switchView });
    });
  });

  contextMount.querySelector('#ctx-clear-borrow')?.addEventListener('click', () => {
    store.overrideBirthYear = null;
    store.pinnedDates = [];
    renderHeroAndResults(onDataChanged, { switchView });
  });
}

function wireContextualPairEvents(contextMount, onDataChanged, switchView) {
  contextMount.querySelector('#ctx-partner-year')?.addEventListener('change', (e) => {
    store.partnerBirthYear = Number(e.target.value) || 1995;
    renderHeroAndResults(onDataChanged, { switchView });
  });

  contextMount.querySelectorAll('.ctx-partner-gender-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.partnerGender = btn.getAttribute('data-partner-g');
      renderHeroAndResults(onDataChanged, { switchView });
    });
  });
}
