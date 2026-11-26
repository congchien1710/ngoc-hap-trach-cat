/**
 * Flagship Apple Sheet Modal: In-Day Action Plan, Daytime Hours, Directions,
 * Partner Ages, Offerings Progress Checklist & Reading-Friendly Văn Khấn.
 */

import { api } from './api.js?v=7';
import {
  escapeHtml,
  formatIsoToDisplay,
  formatIsoToFullVi,
  getHourPeriodBadge,
  renderAppleScorePill,
  renderLoadingState,
  renderScoreRing,
  showToast,
  summarizeHumanReasons,
} from './components.js?v=7';
import { getEffectiveOwner } from './state.js?v=7';

let activeSheetEscHandler = null;

export async function openActionSheetModal({ targetDate, affairId, birthYear, gender, onSaved }) {
  const modal = document.getElementById('action-sheet-modal');
  const panel = document.getElementById('action-sheet-panel');
  if (!modal || !panel) return;

  const closeModal = () => {
    modal.classList.add('hidden');
    if (activeSheetEscHandler) {
      document.removeEventListener('keydown', activeSheetEscHandler);
      activeSheetEscHandler = null;
    }
  };

  if (activeSheetEscHandler) document.removeEventListener('keydown', activeSheetEscHandler);
  activeSheetEscHandler = (e) => {
    if (e.key === 'Escape') closeModal();
  };
  document.addEventListener('keydown', activeSheetEscHandler);

  modal.classList.remove('hidden');
  panel.innerHTML = `<div class="p-8">${renderLoadingState('Đang lập kế hoạch chi tiết cho ngày đã chọn...')}</div>`;
  modal.onclick = (e) => {
    if (e.target === modal) closeModal();
  };

  try {
    const owner = getEffectiveOwner();
    const useYear = birthYear || owner.birth_year;
    const useGender = gender || owner.gender;

    const plan = await api.getActionPlan({
      targetDate,
      affairId,
      birthYear: useYear,
      gender: useGender,
    });

    const ev = plan.day_evaluation;
    const affair = plan.affair;
    const hours = plan.optimal_hours || [];
    const topHours = hours.filter((h) => h.is_top_recommended);
    const otherHours = hours.filter((h) => !h.is_top_recommended && !h.clashes_owner);
    const clashingHours = hours.filter((h) => h.clashes_owner);
    const dirs = plan.directions;
    const partners = plan.suggested_partner_ages || [];
    const ritual = plan.ritual_guide;
    const reasons = summarizeHumanReasons(ev, affair.modern_name);

    const filledPrayer = (ritual.prayer_text || '')
      .replace('... (họ gia chủ)', owner.full_name)
      .replace('ngày ... tháng ... năm ... (Âm lịch)', `ngày ${ev.lunar_date.day} tháng ${ev.lunar_date.month} năm ${ev.can_chi.year} (Âm lịch)`)
      .replace('tiết ...,', `tiết ${ev.solar_term},`)
      .replace('... (nêu tên đại sự)', affair.modern_name);

    const checklistKey = `ngochap_checklist_${affair.order_index}_${ev.solar_date}`;
    const savedChecked = JSON.parse(localStorage.getItem(checklistKey) || '{}');
    const items = ritual.offerings_checklist || [];
    const checkedCount = items.filter((_, i) => savedChecked[i]).length;
    const pctDone = items.length ? Math.round((checkedCount / items.length) * 100) : 0;

    const icsAttrs = api.getIcsDownloadAttrs(plan, {
      targetDate,
      affairId,
      birthYear: useYear,
      gender: useGender,
    });

    panel.innerHTML = `
      <div>
        <!-- Sticky Frosted Top Header -->
        <div class="apple-modal-header-blur sticky top-0 z-20 px-6 sm:px-9 py-5 border-b border-black/[0.06] flex items-center justify-between gap-4">
          <div class="space-y-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-xs font-semibold text-[#0071e3]">${escapeHtml(affair.modern_name)} · Vụ #${affair.order_index}</span>
              ${renderAppleScorePill({ score: ev.score, tierCode: ev.tier_code })}
            </div>
            <h2 class="text-xl sm:text-2xl font-semibold tracking-tight text-[#1d1d1f] tabular-nums truncate">
              ${escapeHtml(ev.weekday_vi)}, ${escapeHtml(formatIsoToFullVi(ev.solar_date))}
            </h2>
            <p class="text-xs text-[#6e6e73] tabular-nums truncate">
              Âm lịch ${escapeHtml(ev.lunar_date.display)} · Ngày ${escapeHtml(ev.can_chi.day)} · Sao ${escapeHtml(ev.star_28.name)} · Trực ${escapeHtml(ev.truc_12.name)}
            </p>
          </div>

          <div class="flex items-center gap-3 shrink-0">
            ${renderScoreRing({ score: ev.score, tierCode: ev.tier_code, size: 58 })}
            <button type="button" id="sheet-close-btn" class="no-print w-9 h-9 rounded-full bg-[#f5f5f7] hover:bg-[#e8e8ed] flex items-center justify-center text-[#1d1d1f] cursor-pointer" title="Đóng (Esc)">
              <span class="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
        </div>

        <!-- Modal Body -->
        <div class="p-6 sm:p-9 space-y-6 bg-[#f5f5f7]/55">
          <!-- Primary Actions Bar -->
          <div class="no-print flex flex-wrap items-center gap-2.5">
            <button type="button" id="sheet-save-btn" class="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer">
              <span class="material-symbols-outlined text-[16px]">bookmark_add</span>
              <span>Lưu ngày này</span>
            </button>
            <a href="${icsAttrs.href}" download="${escapeHtml(icsAttrs.filename)}" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-black/[0.08] hover:bg-[#f5f5f7] text-[#1d1d1f] text-xs font-medium transition-colors">
              <span class="material-symbols-outlined text-[16px]">calendar_add_on</span>
              <span>Thêm vào Lịch (.ics)</span>
            </a>
            <button type="button" id="sheet-print-btn" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-black/[0.08] hover:bg-[#f5f5f7] text-[#1d1d1f] text-xs font-medium transition-colors cursor-pointer">
              <span class="material-symbols-outlined text-[16px]">print</span>
              <span>In phiếu / Lưu PDF</span>
            </button>
          </div>

          ${ev.taboos.length > 0 ? `
            <div class="p-4 rounded-2xl bg-[#fee2e2] border border-[#fca5a5]/60 text-[#dc2626] text-xs font-medium flex items-center gap-2.5">
              <span class="material-symbols-outlined text-[18px]">warning</span>
              <span>Lưu ý ngày kỵ: ${ev.taboos.map((t) => escapeHtml(t.name)).join(', ')}</span>
            </div>
          ` : ''}

          <!-- Summary of Reasons -->
          <div class="apple-card rounded-[24px] p-5 space-y-2.5">
            <div class="text-xs font-semibold text-[#1d1d1f] flex items-center gap-1.5">
              <span class="material-symbols-outlined text-[16px] text-[#0071e3]">insights</span>
              <span>Nhận định nhanh cho tuổi ${useYear}</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[#424245]">
              ${reasons.map((r) => `
                <div class="p-3 rounded-xl bg-[#f5f5f7] flex items-start gap-2">
                  <span class="material-symbols-outlined text-[#16a34a] text-[15px] mt-0.5 shrink-0">check_circle</span>
                  <span>${escapeHtml(r)}</span>
                </div>
              `).join('')}
            </div>
            ${affair.caution_notes ? `<p class="text-xs text-[#6e6e73] pt-1">Ghi chú sách cổ: ${escapeHtml(affair.caution_notes)}</p>` : ''}
          </div>

          <!-- Hours & Directions 2-Col Bento -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <!-- Optimal Daytime Hours -->
            <div class="apple-card rounded-[24px] p-5 space-y-3.5">
              <div class="flex items-center justify-between gap-2">
                <h3 class="text-sm font-semibold text-[#1d1d1f]">Giờ Hoàng Đạo ưu tiên (tuổi ${useYear})</h3>
                <span class="text-[11px] font-medium text-[#15803d]">Ưu tiên ban ngày</span>
              </div>

              <div class="space-y-2.5">
                ${topHours.map((h, i) => {
                  const badge = getHourPeriodBadge(h.period_label);
                  return `
                    <div class="p-3.5 rounded-2xl ${i === 0 ? 'bg-[#f0fdf4] ring-1 ring-[#16a34a]/30' : 'bg-[#f5f5f7]'} flex items-center justify-between gap-3">
                      <div class="space-y-0.5">
                        <div class="flex items-center gap-1.5">
                          <span class="material-symbols-outlined text-[15px] ${badge.colorClass}">${badge.icon}</span>
                          <span class="text-sm font-semibold text-[#1d1d1f] tabular-nums">${escapeHtml(h.time_range)} · Giờ ${escapeHtml(h.chi_name)}</span>
                        </div>
                        <div class="text-xs text-[#6e6e73]">${escapeHtml(badge.label)} · ${escapeHtml(h.can_chi)} · ${escapeHtml(h.note)}</div>
                      </div>
                      ${i === 0 ? '<span class="px-2.5 py-1 rounded-full bg-[#16a34a] text-white text-[10px] font-semibold shrink-0 whitespace-nowrap">Đẹp nhất #1</span>' : ''}
                    </div>
                  `;
                }).join('')}
              </div>

              ${otherHours.length > 0 ? `
                <details class="pt-1">
                  <summary class="text-xs font-medium text-[#0071e3] cursor-pointer flex items-center gap-1">
                    <span>Xem thêm ${otherHours.length} khung giờ Hoàng Đạo khác</span>
                    <span class="material-symbols-outlined text-[16px] chevron-rotate transition-transform">expand_more</span>
                  </summary>
                  <div class="mt-2 space-y-1.5 text-xs text-[#6e6e73]">
                    ${otherHours.map((h) => `
                      <div class="flex justify-between py-1 border-b border-black/[0.04]">
                        <span>${escapeHtml(h.time_range)} · Giờ ${escapeHtml(h.chi_name)} (${escapeHtml(h.period_label)})</span>
                        <span>${escapeHtml(h.note)}</span>
                      </div>
                    `).join('')}
                  </div>
                </details>
              ` : ''}

              ${clashingHours.length > 0 ? `
                <p class="text-xs text-[#dc2626] bg-[#fef2f2] px-3 py-2 rounded-xl">
                  Tránh giờ xung tuổi: ${clashingHours.map((h) => `${escapeHtml(h.chi_name)} (${escapeHtml(h.time_range)})`).join(', ')}.
                </p>
              ` : ''}
            </div>

            <!-- Auspicious Directions -->
            <div class="apple-card rounded-[24px] p-5 space-y-3.5">
              <h3 class="text-sm font-semibold text-[#1d1d1f]">Hướng tốt xuất hành &amp; đặt lễ</h3>
              <div class="space-y-2.5">
                <div class="p-3.5 rounded-2xl bg-[#f5f5f7] flex items-center justify-between gap-2">
                  <div>
                    <div class="text-xs font-semibold text-[#1d1d1f]">Hướng Tài Thần</div>
                    <div class="text-[11px] text-[#6e6e73]">Cầu tài lộc, khai trương, ký kết</div>
                  </div>
                  <span class="px-3 py-1 rounded-full bg-white text-xs font-semibold text-[#0071e3] shadow-2xs">${escapeHtml(dirs.tai_than)}</span>
                </div>

                <div class="p-3.5 rounded-2xl bg-[#f5f5f7] flex items-center justify-between gap-2">
                  <div>
                    <div class="text-xs font-semibold text-[#1d1d1f]">Hướng Hỷ Thần</div>
                    <div class="text-[11px] text-[#6e6e73]">Cầu may mắn, cưới hỏi, xuất hành</div>
                  </div>
                  <span class="px-3 py-1 rounded-full bg-white text-xs font-semibold text-[#16a34a] shadow-2xs">${escapeHtml(dirs.hy_than)}</span>
                </div>

                <div class="p-3.5 rounded-2xl bg-[#fef2f2] flex items-center justify-between gap-2">
                  <div>
                    <div class="text-xs font-semibold text-[#dc2626]">Tránh hướng Hạc Thần</div>
                    <div class="text-[11px] text-[#b91c1c]/80">Hạn chế xuất hành, khởi công hướng này</div>
                  </div>
                  <span class="text-xs font-semibold text-[#dc2626] text-right">${escapeHtml(dirs.hac_than)}</span>
                </div>
              </div>
              ${dirs.synergy_directions && dirs.synergy_directions.length > 0 ? `
                <div class="p-3 rounded-xl bg-[#e8f8ee] text-xs text-[#15803d] font-medium">
                  Cộng hưởng Bát Trạch: ${dirs.synergy_directions.map(escapeHtml).join(' · ')}
                </div>
              ` : ''}
            </div>
          </div>

          <!-- Partner Ages -->
          <div class="apple-card rounded-[24px] p-5 space-y-3">
            <h3 class="text-sm font-semibold text-[#1d1d1f]">Tuổi đẹp nên nhờ mở hàng / xông đất / đồng hành</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              ${partners.map((p) => `
                <div class="p-3.5 rounded-2xl bg-[#f5f5f7] space-y-1">
                  <div class="text-sm font-semibold text-[#1d1d1f]">${p.birth_year} · ${escapeHtml(p.can_chi)}</div>
                  <div class="text-xs text-[#6e6e73]">${escapeHtml(p.nap_am)}</div>
                  <div class="text-[11px] text-[#15803d] font-medium">${escapeHtml(p.reasons[0] || '')}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Offerings Checklist & Văn Khấn -->
          <div class="apple-card rounded-[24px] p-5 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 class="text-sm font-semibold text-[#1d1d1f]">${escapeHtml(ritual.title || 'Chuẩn bị lễ vật & Văn khấn')}</h3>
                <div class="text-xs text-[#6e6e73] mt-0.5" id="sheet-chk-progress-label">Đã chuẩn bị ${checkedCount}/${items.length} hạng mục (${pctDone}%)</div>
              </div>
              <div class="no-print inline-flex rounded-full bg-[#f5f5f7] p-1">
                <button type="button" id="sheet-tab-chk" class="px-4 py-1.5 rounded-full text-xs font-semibold bg-white text-[#1d1d1f] shadow-xs cursor-pointer">
                  Lễ vật (${checkedCount}/${items.length})
                </button>
                <button type="button" id="sheet-tab-pray" class="px-4 py-1.5 rounded-full text-xs font-medium text-[#6e6e73] cursor-pointer">
                  Bài văn khấn
                </button>
              </div>
            </div>

            <div class="w-full h-1.5 rounded-full bg-[#f5f5f7] overflow-hidden">
              <div id="sheet-chk-progress-bar" class="h-full bg-[#16a34a] rounded-full transition-all duration-300" style="width: ${pctDone}%"></div>
            </div>

            <div id="sheet-panel-chk" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              ${items.map((item, idx) => `
                <label class="flex items-start gap-3 p-3.5 rounded-2xl bg-[#f5f5f7] cursor-pointer hover:bg-[#ededf0] transition-colors">
                  <input type="checkbox" data-chk-idx="${idx}" ${savedChecked[idx] ? 'checked' : ''} class="sheet-chk mt-0.5 accent-[#0071e3] w-4 h-4 cursor-pointer" />
                  <div class="text-xs sm:text-sm">
                    <span class="font-semibold text-[#1d1d1f]">${escapeHtml(item.item)}</span>
                    <span class="text-xs text-[#0071e3] font-medium ml-1">(${escapeHtml(item.quantity)})</span>
                    <div class="text-xs text-[#6e6e73] mt-0.5">${escapeHtml(item.note)}</div>
                  </div>
                </label>
              `).join('')}
            </div>

            <div id="sheet-panel-pray" class="hidden space-y-3">
              <div class="p-6 rounded-2xl bg-[#fffdf7] border border-[#f3ead6] text-[15px] text-[#1d1d1f] leading-[1.8] whitespace-pre-line">${escapeHtml(filledPrayer)}</div>
              <div class="no-print flex justify-end">
                <button type="button" id="sheet-copy-pray" class="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#1d1d1f] hover:bg-[#333336] text-white text-xs font-semibold cursor-pointer">
                  <span class="material-symbols-outlined text-[15px]">content_copy</span>
                  <span>Sao chép bài văn khấn</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Collapsible Ngọc Hạp Score Breakdown -->
          <details class="apple-card rounded-[24px] p-5">
            <summary class="text-xs font-semibold text-[#1d1d1f] cursor-pointer flex items-center justify-between">
              <span>Xem bảng chấm điểm chi tiết Ngọc Hạp (83 Vụ · Sao · Trực · Thần Sát)</span>
              <span class="material-symbols-outlined text-[18px] text-[#6e6e73] chevron-rotate transition-transform">expand_more</span>
            </summary>
            <div class="mt-4 pt-4 border-t border-black/[0.06] space-y-2.5">
              ${ev.breakdown.map((b) => {
                const deltaStr = b.delta > 0 ? `+${b.delta}` : String(b.delta);
                const color = b.status === 'positive' ? 'text-[#15803d]' : b.status === 'negative' ? 'text-[#dc2626]' : 'text-[#6e6e73]';
                return `
                  <div class="flex items-start justify-between gap-4 text-xs">
                    <div>
                      <span class="font-semibold text-[#1d1d1f]">${escapeHtml(b.factor)}:</span>
                      <span class="text-[#6e6e73]">${escapeHtml(b.detail)}</span>
                    </div>
                    <span class="font-semibold ${color} tabular-nums shrink-0">${deltaStr}</span>
                  </div>
                `;
              }).join('')}
            </div>
          </details>
        </div>
      </div>
    `;

    panel.querySelector('#sheet-close-btn')?.addEventListener('click', closeModal);
    panel.querySelector('#sheet-print-btn')?.addEventListener('click', () => window.print());

    panel.querySelector('#sheet-save-btn')?.addEventListener('click', async () => {
      try {
        await api.createSavedEvent({
          profile_id: owner.id,
          affair_id: affair.order_index,
          target_date: ev.solar_date,
          title: `${affair.modern_name} — ${formatIsoToDisplay(ev.solar_date)}`,
          notes: `Điểm ${ev.score}/10 (${ev.tier})`,
        });
        showToast('Đã lưu vào danh sách Đã lưu!');
        if (onSaved) await onSaved();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    const tabChk = panel.querySelector('#sheet-tab-chk');
    const tabPray = panel.querySelector('#sheet-tab-pray');
    const panelChk = panel.querySelector('#sheet-panel-chk');
    const panelPray = panel.querySelector('#sheet-panel-pray');

    tabChk?.addEventListener('click', () => {
      panelChk.classList.remove('hidden');
      panelPray.classList.add('hidden');
      tabChk.classList.add('bg-white', 'text-[#1d1d1f]', 'shadow-xs', 'font-semibold');
      tabChk.classList.remove('text-[#6e6e73]', 'font-medium');
      tabPray.classList.remove('bg-white', 'text-[#1d1d1f]', 'shadow-xs', 'font-semibold');
      tabPray.classList.add('text-[#6e6e73]', 'font-medium');
    });

    tabPray?.addEventListener('click', () => {
      panelPray.classList.remove('hidden');
      panelChk.classList.add('hidden');
      tabPray.classList.add('bg-white', 'text-[#1d1d1f]', 'shadow-xs', 'font-semibold');
      tabPray.classList.remove('text-[#6e6e73]', 'font-medium');
      tabChk.classList.remove('bg-white', 'text-[#1d1d1f]', 'shadow-xs', 'font-semibold');
      tabChk.classList.add('text-[#6e6e73]', 'font-medium');
    });

    panel.querySelectorAll('.sheet-chk').forEach((chk) => {
      chk.addEventListener('change', () => {
        const state = {};
        let done = 0;
        panel.querySelectorAll('.sheet-chk').forEach((el) => {
          const i = el.getAttribute('data-chk-idx');
          state[i] = el.checked;
          if (el.checked) done += 1;
        });
        localStorage.setItem(checklistKey, JSON.stringify(state));
        const pct = items.length ? Math.round((done / items.length) * 100) : 0;
        tabChk.textContent = `Lễ vật (${done}/${items.length})`;
        const progLabel = panel.querySelector('#sheet-chk-progress-label');
        const progBar = panel.querySelector('#sheet-chk-progress-bar');
        if (progLabel) progLabel.textContent = `Đã chuẩn bị ${done}/${items.length} hạng mục (${pct}%)`;
        if (progBar) progBar.style.width = `${pct}%`;
      });
    });

    panel.querySelector('#sheet-copy-pray')?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(filledPrayer);
        showToast('Đã sao chép bài văn khấn.');
      } catch (_) {
        showToast('Vui lòng bôi đen văn bản để sao chép.', 'error');
      }
    });
  } catch (err) {
    panel.innerHTML = `
      <div class="p-8 text-center space-y-3">
        <p class="text-sm text-[#dc2626]">Không thể tải chi tiết ngày: ${escapeHtml(err.message)}</p>
        <button type="button" id="sheet-err-close" class="px-5 py-2 rounded-full bg-[#1d1d1f] text-white text-xs font-medium cursor-pointer">Đóng</button>
      </div>
    `;
    panel.querySelector('#sheet-err-close')?.addEventListener('click', closeModal);
  }
}
