/**
 * Calendar View: Full-Width "Lịch Vạn Niên Cá Nhân Hóa" with Month/Year/Affair Selectors
 * & Pastel Color Coding.
 */

import { api } from './api.js?v=7';
import {
  escapeHtml,
  formatIsoToDisplay,
  getCanChiYearName,
  getHourPeriodBadge,
  getStatusDotClass,
  openAllAffairsModal,
  renderAppleScorePill,
  renderLoadingState,
  renderScoreRing,
} from './components.js?v=7';
import { openActionSheetModal } from './sheet_action_plan.js?v=7';
import { getEffectiveOwner, store, toIsoDate } from './state.js?v=7';

export async function renderCalendarSection(onDataChanged, { switchView, force = false } = {}) {
  const mount = document.getElementById('calendar-section-mount');
  if (!mount) return;

  const owner = getEffectiveOwner();
  const effectiveYear = store.overrideBirthYear || owner.birth_year;
  const effectiveGender = store.overrideBirthYear ? store.overrideGender : owner.gender;
  const todayIso = toIsoDate(new Date());

  const sig = `${store.selectedCalendarDate}|${store.heatmapYear}|${store.heatmapMonth}|${store.selectedAffairId}|${effectiveYear}|${effectiveGender}`;
  const hasExisting = Boolean(mount.querySelector('.cal-dot-cell'));
  if (!force && mount.dataset.renderedSig === sig && hasExisting) {
    mount.style.opacity = '1';
    return;
  }

  if (!hasExisting) {
    mount.innerHTML = renderLoadingState('Đang tải Lịch Vạn Niên & chấm điểm theo tuổi...');
  } else {
    mount.style.opacity = '0.65';
  }

  try {
    const [dayData, heatmapData] = await Promise.all([
      api.getCalendarToday({
        targetDate: store.selectedCalendarDate,
        birthYear: effectiveYear,
        gender: effectiveGender,
        affairId: store.selectedAffairId,
      }),
      api.getMonthHeatmap({
        year: store.heatmapYear,
        month: store.heatmapMonth,
        affairId: store.selectedAffairId,
        birthYear: effectiveYear,
        gender: effectiveGender,
      }),
    ]);

    const ev = dayData.day_evaluation;
    const goodHours = (dayData.optimal_hours || []).filter((h) => !h.clashes_owner);
    const daytimeHours = goodHours.filter((h) => h.is_daytime).slice(0, 3);
    const displayHours = daytimeHours.length > 0 ? daytimeHours : goodHours.slice(0, 3);
    const isToday = store.selectedCalendarDate === todayIso;
    const activeAffair = store.affairs.find((a) => a.order_index === store.selectedAffairId);

    const curYear = new Date().getFullYear();
    const yearOpts = [];
    for (let y = curYear - 2; y <= curYear + 8; y++) yearOpts.push(y);

    mount.dataset.renderedSig = sig;
    mount.innerHTML = `
      <div class="space-y-8">
        <!-- Header Bar -->
        <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 class="text-2xl sm:text-4xl font-semibold tracking-tight text-[#1d1d1f]">Lịch Vạn Niên cá nhân hóa</h1>
            <p class="text-sm text-[#6e6e73] mt-1.5">
              Chấm điểm từng ngày theo tuổi <strong class="text-[#1d1d1f]">${effectiveYear} (${getCanChiYearName(effectiveYear)})</strong> cho việc
              <button type="button" id="cal-change-affair" class="font-semibold text-[#0071e3] hover:underline cursor-pointer">${escapeHtml(activeAffair ? activeAffair.modern_name : 'Khai trương')}</button>.
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-3 text-xs">
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e8f8ee] text-[#15803d] font-medium"><span class="w-2 h-2 rounded-full bg-[#16a34a]"></span>Rất đẹp</span>
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#eff6ff] text-[#0071e3] font-medium"><span class="w-2 h-2 rounded-full bg-[#0071e3]"></span>Ngày tốt</span>
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-black/[0.06] text-[#6e6e73] font-medium"><span class="w-2 h-2 rounded-full bg-[#d97706]"></span>Bình hòa</span>
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fee2e2] text-[#dc2626] font-medium"><span class="w-2 h-2 rounded-full bg-[#dc2626]"></span>Nên tránh</span>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <!-- LEFT: Selected Day Summary Card -->
          <div class="lg:col-span-4 apple-card rounded-[28px] p-6 sm:p-8 space-y-5">
            <div class="flex items-start justify-between gap-3">
              <div>
                <div class="flex items-center gap-2">
                  <span class="text-xs font-semibold text-[#0071e3]">${isToday ? 'Hôm nay · ' : ''}${escapeHtml(ev.weekday_vi)}</span>
                  ${ev.is_solar_term_transition ? `<span class="px-2 py-0.5 rounded-full bg-[#fef3c7] text-[#b45309] text-[10px] font-semibold">Tiết ${escapeHtml(ev.solar_term)}</span>` : ''}
                </div>
                <h2 class="text-3xl font-semibold tracking-tight text-[#1d1d1f] tabular-nums mt-1">${escapeHtml(formatIsoToDisplay(ev.solar_date))}</h2>
                <div class="text-xs text-[#6e6e73] mt-1 tabular-nums">Âm lịch ${escapeHtml(ev.lunar_date.display)} · Năm ${escapeHtml(ev.can_chi.year)}</div>
              </div>
              ${renderScoreRing({ score: ev.score, tierCode: ev.tier_code, size: 62 })}
            </div>

            ${renderAppleScorePill({ score: ev.score, tierCode: ev.tier_code })}

            ${(ev.taboos.length > 0 || ev.clashes_with_owner) ? `
              <div class="p-3.5 rounded-2xl bg-[#fee2e2] text-[#dc2626] text-xs font-medium">
                Lưu ý: ${[...ev.taboos.map((t) => t.name), ...(ev.clashes_with_owner ? ['Ngày xung tuổi đang xem'] : [])].map(escapeHtml).join(' · ')}
              </div>
            ` : ''}

            <div class="divide-y divide-black/[0.06] border-y border-black/[0.06] text-xs">
              <div class="py-3 flex justify-between gap-2">
                <span class="text-[#6e6e73]">Can chi &amp; Tiết khí</span>
                <span class="font-medium text-[#1d1d1f] text-right">${escapeHtml(ev.can_chi.day)} · ${escapeHtml(ev.can_chi.month)} · ${escapeHtml(ev.solar_term)}</span>
              </div>
              <div class="py-3 flex justify-between gap-2">
                <span class="text-[#6e6e73]">Sao &amp; Trực</span>
                <span class="font-medium text-[#1d1d1f] text-right">Sao ${escapeHtml(ev.star_28.name)} · Trực ${escapeHtml(ev.truc_12.name)} · ${ev.spirit.is_hoang_dao ? 'Hoàng Đạo' : 'Hắc Đạo'}</span>
              </div>
              <div class="py-3 flex justify-between gap-2">
                <span class="text-[#6e6e73]">Tuổi xung theo ngày</span>
                <span class="font-medium text-[#1d1d1f] text-right">${escapeHtml(ev.clashing_age || '—')}</span>
              </div>
              <div class="py-3 flex justify-between gap-2">
                <span class="text-[#6e6e73]">Hướng tốt</span>
                <span class="font-medium text-[#1d1d1f] text-right">Tài ${escapeHtml(dayData.directions.tai_than)} · Hỷ ${escapeHtml(dayData.directions.hy_than)}</span>
              </div>
            </div>

            <div class="space-y-2">
              <div class="text-xs font-medium text-[#6e6e73]">Giờ đẹp ban ngày (tuổi ${effectiveYear})</div>
              <div class="flex flex-wrap gap-1.5">
                ${displayHours.map((h) => {
                  const badge = getHourPeriodBadge(h.period_label);
                  return `
                    <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#f5f5f7] text-[#1d1d1f] text-[11px] font-medium tabular-nums">
                      <span class="material-symbols-outlined text-[13px] ${badge.colorClass}">${badge.icon}</span>
                      <span>${escapeHtml(h.time_range)} · ${escapeHtml(h.chi_name)}</span>
                    </span>
                  `;
                }).join('')}
              </div>
            </div>

            <button type="button" id="cal-open-sheet-btn" class="w-full py-3 px-4 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-semibold transition-colors cursor-pointer">
              Xem giờ cúng &amp; Bài văn khấn ngày này
            </button>
          </div>

          <!-- RIGHT: Monthly Grid -->
          <div class="lg:col-span-8 apple-card rounded-[28px] p-5 sm:p-8 space-y-5">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-center gap-2">
                <select id="cal-select-month" aria-label="Chọn tháng" class="apple-select rounded-xl bg-[#f5f5f7] px-3 py-1.5 text-sm font-semibold text-[#1d1d1f] cursor-pointer">
                  ${Array.from({ length: 12 }, (_, idx) => {
                    const m = idx + 1;
                    return `<option value="${m}" ${m === store.heatmapMonth ? 'selected' : ''}>Tháng ${m}</option>`;
                  }).join('')}
                </select>
                <select id="cal-select-year" aria-label="Chọn năm" class="apple-select rounded-xl bg-[#f5f5f7] px-3 py-1.5 text-sm font-semibold text-[#1d1d1f] tabular-nums cursor-pointer">
                  ${yearOpts.map((y) => `<option value="${y}" ${y === store.heatmapYear ? 'selected' : ''}>${y}</option>`).join('')}
                </select>
              </div>

              <div class="inline-flex items-center rounded-full bg-[#f5f5f7] p-1">
                <button type="button" id="cal-prev-month" class="w-8 h-8 rounded-full hover:bg-white flex items-center justify-center text-[#1d1d1f] cursor-pointer" title="Tháng trước">
                  <span class="material-symbols-outlined text-[18px]">chevron_left</span>
                </button>
                <button type="button" id="cal-today-btn" class="px-3.5 py-1 rounded-full hover:bg-white text-xs font-semibold text-[#1d1d1f] cursor-pointer whitespace-nowrap">Hôm nay</button>
                <button type="button" id="cal-next-month" class="w-8 h-8 rounded-full hover:bg-white flex items-center justify-center text-[#1d1d1f] cursor-pointer" title="Tháng sau">
                  <span class="material-symbols-outlined text-[18px]">chevron_right</span>
                </button>
              </div>
            </div>

            <div>
              <div class="grid grid-cols-7 gap-2 mb-2.5 text-center text-xs font-semibold text-[#6e6e73]">
                <div>Thứ 2</div>
                <div>Thứ 3</div>
                <div>Thứ 4</div>
                <div>Thứ 5</div>
                <div>Thứ 6</div>
                <div class="text-[#0071e3]">Thứ 7</div>
                <div class="text-[#dc2626]">Chủ Nhật</div>
              </div>
              <div class="grid grid-cols-7 gap-1.5 sm:gap-2">
                ${renderCalendarGrid(heatmapData.days, store.selectedCalendarDate, todayIso)}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    mount.querySelector('#cal-change-affair')?.addEventListener('click', () => {
      openAllAffairsModal(async (affairId) => {
        store.selectedAffairId = affairId;
        store.pinnedDates = [];
        await renderCalendarSection(onDataChanged, { switchView });
        if (onDataChanged) await onDataChanged(true);
      });
    });

    mount.querySelector('#cal-open-sheet-btn')?.addEventListener('click', () => {
      openActionSheetModal({
        targetDate: store.selectedCalendarDate,
        affairId: store.selectedAffairId,
        birthYear: effectiveYear,
        gender: effectiveGender,
        onSaved: onDataChanged,
      });
    });

    mount.querySelector('#cal-select-month')?.addEventListener('change', (e) => {
      store.heatmapMonth = Number(e.target.value);
      store.selectedCalendarDate = `${store.heatmapYear}-${String(store.heatmapMonth).padStart(2, '0')}-01`;
      renderCalendarSection(onDataChanged, { switchView });
    });

    mount.querySelector('#cal-select-year')?.addEventListener('change', (e) => {
      store.heatmapYear = Number(e.target.value);
      store.selectedCalendarDate = `${store.heatmapYear}-${String(store.heatmapMonth).padStart(2, '0')}-01`;
      renderCalendarSection(onDataChanged, { switchView });
    });

    mount.querySelector('#cal-today-btn')?.addEventListener('click', () => {
      const now = new Date();
      store.selectedCalendarDate = toIsoDate(now);
      store.heatmapYear = now.getFullYear();
      store.heatmapMonth = now.getMonth() + 1;
      renderCalendarSection(onDataChanged, { switchView });
    });

    mount.querySelector('#cal-prev-month')?.addEventListener('click', () => {
      if (store.heatmapMonth === 1) {
        store.heatmapMonth = 12;
        store.heatmapYear -= 1;
      } else {
        store.heatmapMonth -= 1;
      }
      store.selectedCalendarDate = `${store.heatmapYear}-${String(store.heatmapMonth).padStart(2, '0')}-01`;
      renderCalendarSection(onDataChanged, { switchView });
    });

    mount.querySelector('#cal-next-month')?.addEventListener('click', () => {
      if (store.heatmapMonth === 12) {
        store.heatmapMonth = 1;
        store.heatmapYear += 1;
      } else {
        store.heatmapMonth += 1;
      }
      store.selectedCalendarDate = `${store.heatmapYear}-${String(store.heatmapMonth).padStart(2, '0')}-01`;
      renderCalendarSection(onDataChanged, { switchView });
    });

    mount.querySelectorAll('.cal-dot-cell').forEach((cell) => {
      cell.addEventListener('click', () => {
        const d = cell.getAttribute('data-cal-date');
        if (d) {
          store.selectedCalendarDate = d;
          renderCalendarSection(onDataChanged, { switchView });
        }
      });
    });
  } catch (err) {
    delete mount.dataset.renderedSig;
    mount.innerHTML = `<div class="apple-card p-6 rounded-[24px] bg-[#fee2e2] text-[#dc2626] text-sm">Không thể tải lịch tháng: ${escapeHtml(err.message)}</div>`;
  } finally {
    mount.style.opacity = '1';
  }
}

function getCalendarCellTint(d) {
  if (d.has_major_taboo || d.clashes_with_owner || d.tier_code === 'ky') {
    return 'bg-[#fef2f2]/85 hover:bg-[#fee2e2] border border-[#fecaca]/60';
  }
  if (d.tier_code === 'dai_cat') {
    return 'bg-[#f0fdf4] hover:bg-[#dcfce7] border border-[#bbf7d0]/80';
  }
  if (d.tier_code === 'thuong_cat') {
    return 'bg-[#f0f7ff] hover:bg-[#e0effe] border border-[#bfdbfe]/80';
  }
  return 'bg-[#f9f9fb] hover:bg-[#f0f0f4] border border-black/[0.05]';
}

function renderCalendarGrid(days, selectedDate, todayIso) {
  if (!days || days.length === 0) return '';
  const leading = days[0].weekday_index;
  let html = '';
  for (let i = 0; i < leading; i++) {
    html += `<div class="h-16 sm:h-20 rounded-2xl bg-[#f5f5f7]/50"></div>`;
  }
  for (const d of days) {
    const isSelected = d.solar_date === selectedDate;
    const isToday = d.solar_date === todayIso;
    const dotClass = getStatusDotClass(d);
    const specialLunar = d.lunar_day === 1 || d.lunar_day === 15;
    const cellTint = getCalendarCellTint(d);

    html += `
      <button
        type="button"
        data-cal-date="${d.solar_date}"
        class="cal-dot-cell h-16 sm:h-20 p-2 sm:p-2.5 rounded-2xl text-left transition-all cursor-pointer flex flex-col justify-between ${cellTint} ${
          isSelected ? 'ring-2 ring-[#0071e3] shadow-sm' : ''
        }"
      >
        <div class="flex items-start justify-between w-full gap-1">
          <span class="inline-flex items-center justify-center text-sm sm:text-base font-semibold tabular-nums ${
            isToday ? 'w-6 h-6 rounded-full bg-[#1d1d1f] text-white text-xs' : 'text-[#1d1d1f]'
          }">${d.solar_day}</span>
          <span class="text-[11px] tabular-nums ${specialLunar ? 'px-1.5 py-0.2 rounded-full bg-[#fee2e2] text-[#dc2626] font-semibold' : 'text-[#6e6e73]'}">
            ${d.lunar_day}/${d.lunar_month}${d.lunar_is_leap ? 'N' : ''}
          </span>
        </div>
        <div class="flex items-center justify-between w-full">
          <span class="w-2 h-2 rounded-full ${dotClass}"></span>
          <span class="hidden sm:inline text-[11px] font-medium text-[#424245] tabular-nums">${d.score.toFixed(1)}</span>
        </div>
      </button>
    `;
  }
  return html;
}
