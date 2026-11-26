/**
 * Reusable Flagship Apple UI Primitives, Can Chi Helpers & Spotlight 83-Affair Modal.
 */

import { store } from './state.js?v=7';

const GOAL_SVG_PATHS = {
  storefront: '<path d="M3 9l1.5-5h15L21 9M3 9h18M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M9 20v-6h6v6" />',
  foundation: '<path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-5a3 3 0 0 1 6 0v5M9 11h.01M15 11h.01" />',
  favorite: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />',
  home: '<path d="M3 10.5L12 3l9 7.5M5 9v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9M10 21v-6h4v6" />',
  directions_car: '<path d="M5 17H3v-5l2.5-6h13L21 12v5h-2M5 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0Zm10 0a2 2 0 1 0 4 0 2 2 0 0 0-4 0ZM5 12h14" />',
  edit_document: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M9 15l2 2 4-4" />',
  search: '<circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" />',
  check: '<path d="M20 6 9 17l-5-5" />',
  plus: '<path d="M12 5v14M5 12h14" />',
};

export function renderInlineSvg(name, sizeClass = 'w-5 h-5') {
  const path = GOAL_SVG_PATHS[name] || GOAL_SVG_PATHS.edit_document;
  return `<svg class="${sizeClass} shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

const CAN_LIST = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
const CHI_LIST = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getCanChiYearName(year) {
  const y = Number(year);
  if (!y) return '';
  const can = CAN_LIST[((y + 6) % 10 + 10) % 10];
  const chi = CHI_LIST[((y + 8) % 12 + 12) % 12];
  return `${can} ${chi}`;
}

export function renderBirthYearOptions(selectedYear, minYear = 1940, maxYear = 2015) {
  const sel = Number(selectedYear) || 1991;
  const start = Math.min(minYear, sel);
  const end = Math.max(maxYear, sel);
  const options = [];
  for (let y = end; y >= start; y--) {
    const cc = getCanChiYearName(y);
    options.push(
      `<option value="${y}" ${y === sel ? 'selected' : ''}>${y} — ${cc}</option>`
    );
  }
  return options.join('');
}

export function formatIsoToDisplay(isoDate) {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-');
  return `${d}/${m}/${y}`;
}

export function formatIsoToDayMonth(isoDate) {
  if (!isoDate) return '';
  const [, m, d] = isoDate.split('-').map(Number);
  return `${String(d).padStart(2, '0')} tháng ${m}`;
}

export function formatIsoToFullVi(isoDate) {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  return `${String(d).padStart(2, '0')} tháng ${m}, ${y}`;
}

export function getAppleTierMeta(tierCode) {
  if (tierCode === 'dai_cat') {
    return {
      label: 'Rất đẹp',
      fullLabel: 'Đại Cát · Rất đẹp',
      badgeClass: 'bg-[#e8f8ee] text-[#15803d]',
      dotClass: 'bg-[#16a34a]',
      stroke: '#16a34a',
      track: '#dcfce7',
    };
  }
  if (tierCode === 'thuong_cat') {
    return {
      label: 'Ngày tốt',
      fullLabel: 'Thượng Cát · Tốt',
      badgeClass: 'bg-[#eff6ff] text-[#0071e3]',
      dotClass: 'bg-[#0071e3]',
      stroke: '#0071e3',
      track: '#dbeafe',
    };
  }
  if (tierCode === 'trung_binh') {
    return {
      label: 'Bình hòa',
      fullLabel: 'Trung bình',
      badgeClass: 'bg-[#fef3c7] text-[#b45309]',
      dotClass: 'bg-[#d97706]',
      stroke: '#d97706',
      track: '#fef3c7',
    };
  }
  return {
    label: 'Nên tránh',
    fullLabel: 'Ngày kỵ / Xung',
    badgeClass: 'bg-[#fee2e2] text-[#dc2626]',
    dotClass: 'bg-[#dc2626]',
    stroke: '#dc2626',
    track: '#fee2e2',
  };
}

export function getStatusDotClass(day) {
  if (day.has_major_taboo || day.clashes_with_owner || day.tier_code === 'ky') {
    return 'bg-[#dc2626]';
  }
  if (day.tier_code === 'dai_cat') return 'bg-[#16a34a]';
  if (day.tier_code === 'thuong_cat') return 'bg-[#0071e3]';
  return 'bg-[#d97706]';
}

export function renderAppleScorePill({ score, tierCode, labelOverride = null }) {
  const meta = getAppleTierMeta(tierCode);
  return `
    <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${meta.badgeClass} shrink-0 tabular-nums whitespace-nowrap">
      <span class="w-1.5 h-1.5 rounded-full ${meta.dotClass}"></span>
      <span>${Number(score).toFixed(1)} · ${escapeHtml(labelOverride || meta.label)}</span>
    </span>
  `;
}

/**
 * Apple Fitness / Health style circular SVG score ring.
 */
export function renderScoreRing({ score, tierCode, size = 56 }) {
  const meta = getAppleTierMeta(tierCode);
  const clamped = Math.max(0, Math.min(10, Number(score) || 0));
  const strokeWidth = size >= 68 ? 5.5 : 4.5;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped / 10);
  const textClass = size >= 68 ? 'text-xl font-bold' : size >= 52 ? 'text-sm font-bold' : 'text-xs font-semibold';

  return `
    <div class="relative inline-flex items-center justify-center shrink-0 select-none" style="width:${size}px;height:${size}px" title="Điểm Trạch Cát: ${clamped.toFixed(1)}/10 (${meta.fullLabel})">
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" class="-rotate-90">
        <circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke="${meta.track}" stroke-width="${strokeWidth}"></circle>
        <circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke="${meta.stroke}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-dasharray="${circumference.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"></circle>
      </svg>
      <div class="absolute inset-0 flex flex-col items-center justify-center leading-none tabular-nums">
        <span class="${textClass} text-[#1d1d1f]">${clamped.toFixed(1)}</span>
        ${size >= 68 ? '<span class="text-[10px] text-[#6e6e73] mt-0.5">/10</span>' : ''}
      </div>
    </div>
  `;
}

export function getHourPeriodBadge(periodLabel) {
  if (periodLabel === 'Buổi sáng' || periodLabel === 'Sáng sớm') {
    return { icon: 'wb_sunny', colorClass: 'text-[#d97706]', label: periodLabel };
  }
  if (periodLabel === 'Buổi trưa') {
    return { icon: 'light_mode', colorClass: 'text-[#ea580c]', label: periodLabel };
  }
  if (periodLabel === 'Buổi chiều') {
    return { icon: 'wb_twilight', colorClass: 'text-[#0071e3]', label: periodLabel };
  }
  return { icon: 'schedule', colorClass: 'text-[#6e6e73]', label: periodLabel || 'Trong ngày' };
}

/**
 * Translate technical Ngọc Hạp evaluation into clear, plain-Vietnamese bullet points.
 */
export function summarizeHumanReasons(dayEval, affairName) {
  const reasons = [];

  if (dayEval.has_major_taboo && dayEval.taboos?.length) {
    reasons.push(`Cẩn trọng: ngày phạm ${dayEval.taboos.map((t) => t.name).join(', ')}.`);
  } else if (dayEval.score < 5.0 || dayEval.tier_code === 'ky') {
    reasons.push(`Ngày ở mức trung bình thấp (${Number(dayEval.score).toFixed(1)}/10) cho việc ${affairName}, chỉ nên dùng nếu kẹt lịch.`);
  } else if (dayEval.is_base_day) {
    reasons.push(`Thuộc nhóm ngày đại cát gốc trong Ngọc Hạp Thông Thư cho việc ${affairName}.`);
  } else {
    reasons.push(`Cát tinh trong ngày bổ trợ thuận lợi để tiến hành ${affairName}.`);
  }

  const starTrucParts = [];
  if (dayEval.spirit?.is_hoang_dao) {
    starTrucParts.push(`Ngày Hoàng Đạo (${dayEval.spirit.name})`);
  }
  if (dayEval.star_28?.nature === 'cat') {
    starTrucParts.push(`Sao ${dayEval.star_28.name}`);
  }
  if (dayEval.truc_12?.nature === 'cat') {
    starTrucParts.push(`Trực ${dayEval.truc_12.name}`);
  }
  if (starTrucParts.length > 0) {
    reasons.push(`Hội tụ ${starTrucParts.join(', ')} — giúp mọi việc hanh thông, suôn sẻ.`);
  } else if (dayEval.good_stars && dayEval.good_stars.length > 0) {
    reasons.push(`Có cát tinh ${dayEval.good_stars.slice(0, 2).join(', ')} hội chiếu hỗ trợ.`);
  } else {
    reasons.push(`Sao ${dayEval.star_28?.name || ''} & Trực ${dayEval.truc_12?.name || ''} ở mức bình hòa ổn định.`);
  }

  if (dayEval.clashes_with_owner) {
    reasons.push('Cần lưu ý: Địa chi ngày xung nhẹ với tuổi người đứng tên.');
  } else if (dayEval.owner_compatibility) {
    const oc = dayEval.owner_compatibility;
    const isGoodChi = oc.chi_relation === 'luc_hop' || oc.chi_relation === 'tam_hop';
    const isMinorFriction = oc.chi_relation === 'luc_hai' || oc.chi_relation === 'tuong_hinh';
    const hasSinh = (oc.element_label || '').includes('Tương Sinh');

    if (isGoodChi) {
      reasons.push(`Rất hợp tuổi gia chủ: ${oc.chi_label}${hasSinh ? `, ${oc.element_label}` : ''}.`);
    } else if (isMinorFriction) {
      if (hasSinh) {
        reasons.push(`${oc.element_label} nâng đỡ bản mệnh (lưu ý nhẹ ${oc.chi_label}).`);
      } else {
        reasons.push(`Không xung trực tiếp tuổi gia chủ (${oc.element_label}).`);
      }
    } else {
      reasons.push(`Tuổi gia chủ bình hòa với ngày (${oc.element_label}), an tâm khởi sự.`);
    }
  } else if (!dayEval.has_major_taboo) {
    reasons.push('Sạch các ngày đại kỵ dân gian (Tam Nương, Nguyệt Kỵ, Sát Chủ).');
  }

  return reasons.slice(0, 3);
}

export function renderLoadingState(message = 'Đang phân tích lịch & đối chiếu tuổi...') {
  return `
    <div class="w-full py-14 text-center">
      <div class="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white shadow-xs border border-black/[0.05] text-[#0071e3] mb-3 animate-spin">
        <span class="material-symbols-outlined text-[20px]">progress_activity</span>
      </div>
      <p class="text-sm font-medium text-[#6e6e73]">${escapeHtml(message)}</p>
    </div>
  `;
}

export function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const style = type === 'error' ? 'bg-[#dc2626] text-white' : 'bg-[#1d1d1f] text-white';
  const icon = type === 'error' ? 'error' : 'check_circle';

  const el = document.createElement('div');
  el.className = `pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl text-xs font-medium transition-all duration-300 ${style}`;
  el.innerHTML = `
    <span class="material-symbols-outlined text-[17px]">${icon}</span>
    <span>${escapeHtml(message)}</span>
  `;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    setTimeout(() => el.remove(), 300);
  }, 3000);
}

let activeEscHandler = null;

/**
 * Spotlight-style modal allowing the user to search & select any of the 83 affairs.
 */
export function openAllAffairsModal(onSelectAffair) {
  const modal = document.getElementById('all-affairs-modal');
  const panel = document.getElementById('all-affairs-panel');
  if (!modal || !panel) return;

  let activeCat = '';
  let query = '';

  const closeModal = () => {
    modal.classList.add('hidden');
    if (activeEscHandler) {
      document.removeEventListener('keydown', activeEscHandler);
      activeEscHandler = null;
    }
  };

  if (activeEscHandler) {
    document.removeEventListener('keydown', activeEscHandler);
  }
  activeEscHandler = (e) => {
    if (e.key === 'Escape') closeModal();
  };
  document.addEventListener('keydown', activeEscHandler);

  const renderList = () => {
    const q = query.trim().toLowerCase();
    const list = store.affairs.filter((a) => {
      if (activeCat && a.category_code !== activeCat) return false;
      if (!q) return true;
      return (
        a.modern_name.toLowerCase().includes(q)
        || a.classic_name.toLowerCase().includes(q)
        || a.keywords.toLowerCase().includes(q)
        || String(a.order_index) === q
      );
    });

    const listEl = panel.querySelector('#affair-modal-list');
    if (!listEl) return;
    if (list.length === 0) {
      listEl.innerHTML = `<div class="p-10 text-center text-sm text-[#6e6e73]">Không tìm thấy công việc phù hợp. Hãy thử từ khóa ngắn hơn (ví dụ: nhà, xe, cưới, mộ...).</div>`;
      return;
    }

    listEl.innerHTML = list.map((a) => {
      const selected = a.order_index === store.selectedAffairId;
      return `
        <button type="button" data-modal-affair="${a.order_index}" class="w-full text-left px-5 py-3.5 rounded-2xl transition-colors flex items-center justify-between gap-4 cursor-pointer ${
          selected ? 'bg-[#eff6ff] ring-1 ring-[#0071e3]/30 text-[#0071e3]' : 'hover:bg-[#f5f5f7] text-[#1d1d1f]'
        }">
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-sm font-semibold">${escapeHtml(a.modern_name)}</span>
              ${a.is_common ? '<span class="px-2 py-0.5 rounded-full bg-[#e8f8ee] text-[#15803d] text-[10px] font-semibold">Phổ biến</span>' : ''}
            </div>
            <div class="text-xs text-[#6e6e73] mt-0.5">Vụ #${a.order_index} (${escapeHtml(a.classic_name)}) · ${escapeHtml(a.category_name)}</div>
          </div>
          <span class="material-symbols-outlined text-[18px] shrink-0">${selected ? 'check_circle' : 'chevron_right'}</span>
        </button>
      `;
    }).join('');

    listEl.querySelectorAll('[data-modal-affair]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.getAttribute('data-modal-affair'));
        closeModal();
        onSelectAffair(id);
      });
    });
  };

  panel.innerHTML = `
    <div class="p-5 border-b border-black/[0.06] flex items-center gap-3">
      <span class="material-symbols-outlined text-[#0071e3] text-[22px]">search</span>
      <input id="affair-modal-input" type="text" placeholder="Nhập tên công việc (ví dụ: Động thổ, Nhập trạch, Khai trương, Cưới hỏi, Bốc mộ)..." class="w-full text-base text-[#1d1d1f] placeholder:text-[#86868b] focus:outline-none" />
      <button type="button" id="affair-modal-close" class="w-8 h-8 rounded-full bg-[#f5f5f7] hover:bg-[#e8e8ed] flex items-center justify-center text-[#1d1d1f] shrink-0 cursor-pointer" title="Đóng (Esc)">
        <span class="material-symbols-outlined text-[18px]">close</span>
      </button>
    </div>
    <div class="apple-scroll px-5 py-3 bg-[#fbfbfd] border-b border-black/[0.06] flex items-center gap-2 overflow-x-auto">
      <button type="button" data-cat-filter="" class="affair-cat-pill shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap bg-[#1d1d1f] text-white cursor-pointer">Tất cả 83 việc</button>
      ${store.categories.map((c) => `
        <button type="button" data-cat-filter="${c.code}" class="affair-cat-pill shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap bg-[#e8e8ed] text-[#1d1d1f] hover:bg-[#dcdce2] cursor-pointer">${escapeHtml(c.name.split('–')[0].trim())}</button>
      `).join('')}
    </div>
    <div id="affair-modal-list" class="apple-scroll max-h-[56vh] overflow-y-auto p-3 space-y-1"></div>
  `;

  modal.classList.remove('hidden');
  renderList();
  setTimeout(() => panel.querySelector('#affair-modal-input')?.focus(), 40);

  panel.querySelector('#affair-modal-close')?.addEventListener('click', closeModal);
  modal.onclick = (e) => {
    if (e.target === modal) closeModal();
  };

  panel.querySelector('#affair-modal-input')?.addEventListener('input', (e) => {
    query = e.target.value;
    renderList();
  });

  panel.querySelectorAll('.affair-cat-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      activeCat = pill.getAttribute('data-cat-filter') || '';
      panel.querySelectorAll('.affair-cat-pill').forEach((p) => {
        const isCurrent = (p.getAttribute('data-cat-filter') || '') === activeCat;
        p.className = `affair-cat-pill shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer ${
          isCurrent ? 'bg-[#1d1d1f] text-white' : 'bg-[#e8e8ed] text-[#1d1d1f] hover:bg-[#dcdce2]'
        }`;
      });
      renderList();
    });
  });
}
