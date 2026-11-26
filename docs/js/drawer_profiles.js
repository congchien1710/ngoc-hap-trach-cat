/**
 * Flagship Apple Slide-Over Drawer: Family Profiles & Saved Date Plans.
 */

import { api } from './api.js?v=7';
import {
  escapeHtml,
  formatIsoToDisplay,
  renderBirthYearOptions,
  showToast,
} from './components.js?v=7';
import { openActionSheetModal } from './sheet_action_plan.js?v=7';
import { store } from './state.js?v=7';

let activeDrawerEscHandler = null;

export async function openProfilesDrawer(onStateChanged) {
  const modal = document.getElementById('profiles-drawer-modal');
  const panel = document.getElementById('profiles-drawer-panel');
  if (!modal || !panel) return;

  const closeDrawer = () => {
    modal.classList.add('hidden');
    if (activeDrawerEscHandler) {
      document.removeEventListener('keydown', activeDrawerEscHandler);
      activeDrawerEscHandler = null;
    }
  };

  if (activeDrawerEscHandler) document.removeEventListener('keydown', activeDrawerEscHandler);
  activeDrawerEscHandler = (e) => {
    if (e.key === 'Escape') closeDrawer();
  };
  document.addEventListener('keydown', activeDrawerEscHandler);

  modal.classList.remove('hidden');
  modal.onclick = (e) => {
    if (e.target === modal) closeDrawer();
  };

  let newGender = 'male';

  const renderContent = () => {
    const profiles = store.profiles || [];
    const events = store.savedEvents || [];

    panel.innerHTML = `
      <div class="space-y-8">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-xl font-semibold text-[#1d1d1f]">Hồ sơ &amp; Ngày đã lưu</h2>
            <p class="text-xs text-[#6e6e73] mt-0.5">Lưu nhiều thành viên để chuyển nhanh khi xem ngày tốt cho gia đình.</p>
          </div>
          <button type="button" id="drawer-close-btn" class="w-9 h-9 rounded-full bg-white shadow-xs border border-black/[0.06] hover:bg-[#e8e8ed] flex items-center justify-center text-[#1d1d1f] cursor-pointer">
            <span class="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <!-- Saved Plans -->
        <section class="space-y-3">
          <h3 class="text-sm font-semibold text-[#1d1d1f]">Ngày tốt đã lưu (${events.length})</h3>
          ${events.length === 0 ? `
            <div class="apple-card p-5 rounded-2xl text-xs text-[#6e6e73] leading-relaxed">
              Chưa có ngày nào được lưu. Khi xem kế hoạch chi tiết của một ngày tốt, bấm <strong>Lưu ngày này</strong> để cất vào đây.
            </div>
          ` : `
            <div class="space-y-2.5">
              ${events.map((ev) => `
                <div class="apple-card p-4 rounded-2xl flex items-center justify-between gap-3">
                  <div>
                    <div class="text-sm font-semibold text-[#1d1d1f]">${escapeHtml(ev.title)}</div>
                    <div class="text-xs text-[#6e6e73] mt-0.5 tabular-nums">${escapeHtml(formatIsoToDisplay(ev.target_date))} · ${ev.score}/10 (${escapeHtml(ev.tier)})</div>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <button type="button" data-drawer-ev-date="${ev.target_date}" data-drawer-ev-affair="${ev.affair_id}" class="drawer-open-ev px-3.5 py-1.5 rounded-full bg-[#eff6ff] hover:bg-[#dbeafe] text-xs font-semibold text-[#0071e3] cursor-pointer">Mở</button>
                    <button type="button" data-drawer-del-ev="${ev.id}" class="drawer-del-ev p-1.5 rounded-full text-[#6e6e73] hover:text-[#dc2626] cursor-pointer" title="Xóa">
                      <span class="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </section>

        <!-- Family Profiles -->
        <section class="space-y-4">
          <h3 class="text-sm font-semibold text-[#1d1d1f]">Thành viên gia đình (${profiles.length})</h3>

          <form id="drawer-add-prof-form" class="apple-card p-5 rounded-[24px] space-y-3.5">
            <div class="text-xs font-semibold text-[#1d1d1f]">Thêm hồ sơ mới</div>
            <div class="space-y-2.5">
              <input id="drawer-prof-name" type="text" required placeholder="Tên gọi (ví dụ: Bố Hùng, Vợ Lan...)" class="w-full px-3.5 py-2.5 rounded-xl bg-[#f5f5f7] text-sm text-[#1d1d1f] focus:outline-none focus:ring-2 focus:ring-[#0071e3]" />
              <div class="grid grid-cols-12 gap-2.5">
                <select id="drawer-prof-year" class="apple-select col-span-7 px-3 py-2 rounded-xl bg-[#f5f5f7] text-xs font-semibold text-[#1d1d1f] cursor-pointer">
                  ${renderBirthYearOptions(1995)}
                </select>
                <div class="col-span-5 grid grid-cols-2 rounded-xl bg-[#f5f5f7] p-1">
                  <button type="button" data-drawer-g="male" class="drawer-g-pill py-1 rounded-lg text-xs font-semibold cursor-pointer ${newGender === 'male' ? 'bg-white text-[#1d1d1f] shadow-xs' : 'text-[#6e6e73]'}">Nam</button>
                  <button type="button" data-drawer-g="female" class="drawer-g-pill py-1 rounded-lg text-xs font-semibold cursor-pointer ${newGender === 'female' ? 'bg-white text-[#1d1d1f] shadow-xs' : 'text-[#6e6e73]'}">Nữ</button>
                </div>
              </div>
              <button type="submit" class="w-full py-2.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-semibold cursor-pointer transition-colors">
                Lưu &amp; Chọn tuổi này
              </button>
            </div>
          </form>

          <div class="space-y-2.5">
            ${profiles.map((p) => `
              <div class="apple-card p-4 rounded-2xl ${p.is_default ? 'ring-2 ring-[#0071e3] bg-[#f4f9ff]' : ''} flex items-center justify-between gap-3">
                <div>
                  <div class="flex items-center gap-2">
                    <span class="text-sm font-semibold text-[#1d1d1f]">${escapeHtml(p.full_name)}</span>
                    ${p.is_default ? '<span class="px-2 py-0.5 rounded-full bg-[#0071e3] text-white text-[10px] font-semibold">Đang xem</span>' : ''}
                  </div>
                  <div class="text-xs text-[#6e6e73] mt-0.5">${p.birth_year} (${escapeHtml(p.can_chi_year)}) · ${p.gender === 'male' ? 'Nam' : 'Nữ'} · ${escapeHtml(p.nap_am)}</div>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                  ${!p.is_default ? `<button type="button" data-drawer-set-prof="${p.id}" class="drawer-set-prof px-3.5 py-1.5 rounded-full bg-[#f5f5f7] hover:bg-[#e8e8ed] text-xs font-semibold text-[#1d1d1f] cursor-pointer">Chọn</button>` : ''}
                  ${profiles.length > 1 ? `<button type="button" data-drawer-del-prof="${p.id}" class="drawer-del-prof p-1.5 rounded-full text-[#6e6e73] hover:text-[#dc2626] cursor-pointer" title="Xóa"><span class="material-symbols-outlined text-[18px]">delete</span></button>` : ''}
                </div>
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    `;

    panel.querySelector('#drawer-close-btn')?.addEventListener('click', closeDrawer);

    panel.querySelectorAll('.drawer-g-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        newGender = btn.getAttribute('data-drawer-g');
        panel.querySelectorAll('.drawer-g-pill').forEach((b) => {
          const active = b.getAttribute('data-drawer-g') === newGender;
          b.className = `drawer-g-pill py-1 rounded-lg text-xs font-semibold cursor-pointer ${
            active ? 'bg-white text-[#1d1d1f] shadow-xs' : 'text-[#6e6e73]'
          }`;
        });
      });
    });

    panel.querySelectorAll('.drawer-open-ev').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = btn.getAttribute('data-drawer-ev-date');
        const affairId = Number(btn.getAttribute('data-drawer-ev-affair'));
        closeDrawer();
        openActionSheetModal({ targetDate: d, affairId, onSaved: onStateChanged });
      });
    });

    panel.querySelectorAll('.drawer-del-ev').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.getAttribute('data-drawer-del-ev'));
        try {
          await api.deleteSavedEvent(id);
          showToast('Đã xóa ngày đã lưu.');
          await onStateChanged(false);
          renderContent();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    panel.querySelector('#drawer-add-prof-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fullName = panel.querySelector('#drawer-prof-name').value.trim();
      const birthYear = Number(panel.querySelector('#drawer-prof-year').value);
      try {
        await api.createProfile({
          full_name: fullName,
          birth_year: birthYear,
          birth_month: 6,
          birth_day: 1,
          gender: newGender,
          is_default: true,
        });
        store.overrideBirthYear = null;
        showToast(`Đã thêm và chọn hồ sơ "${fullName}"!`);
        await onStateChanged(true);
        renderContent();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    panel.querySelectorAll('.drawer-set-prof').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.getAttribute('data-drawer-set-prof'));
        try {
          await api.setDefaultProfile(id);
          store.overrideBirthYear = null;
          showToast('Đã chuyển hồ sơ tuổi đang xem.');
          await onStateChanged(true);
          renderContent();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    panel.querySelectorAll('.drawer-del-prof').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.getAttribute('data-drawer-del-prof'));
        try {
          await api.deleteProfile(id);
          showToast('Đã xóa hồ sơ.');
          await onStateChanged(true);
          renderContent();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  };

  renderContent();
}
