/**
 * Pre-Check View: "Kiểm tra tuổi & Hợp mệnh" (Làm nhà & Mượn tuổi | Hợp tuổi 2 người).
 */

import { api } from './api.js?v=7';
import {
  escapeHtml,
  renderAppleScorePill,
  renderBirthYearOptions,
  renderLoadingState,
  renderScoreRing,
  showToast,
} from './components.js?v=7';
import { addDaysIso, getEffectiveOwner, store, toIsoDate } from './state.js?v=7';

const HOUSE_DIRECTIONS = [
  'Bắc', 'Đông Bắc', 'Đông', 'Đông Nam', 'Nam', 'Tây Nam', 'Tây', 'Tây Bắc',
];

export async function renderPrecheckSection(onJumpToResults, { force = false } = {}) {
  const mount = document.getElementById('precheck-section-mount');
  if (!mount) return;

  const owner = getEffectiveOwner();
  const sig = `${store.precheckTab}|${owner.birth_year}|${owner.gender}|${store.precheckTargetYear}|${store.precheckDirection}|${store.compatPersonBYear}|${store.compatPersonBGender}|${store.compatPurpose}`;
  const hasExisting = Boolean(mount.querySelector('#pre-tab-house'));
  if (!force && mount.dataset.renderedSig === sig && hasExisting) {
    mount.style.opacity = '1';
    return;
  }

  if (!hasExisting) {
    mount.innerHTML = renderLoadingState('Đang kiểm tra hạn tuổi & ngũ hành...');
  } else {
    mount.style.opacity = '0.65';
  }

  try {
    if (store.precheckTab === 'house') {
      const [houseRes, astroRes] = await Promise.all([
        api.precheckHouseBuilding({
          birth_year: owner.birth_year,
          target_year: store.precheckTargetYear,
          gender: owner.gender,
        }),
        api.previewAstro({
          birthYear: owner.birth_year,
          gender: owner.gender,
        }),
      ]);
      mount.dataset.renderedSig = sig;
      renderHouseExplorer(mount, owner, houseRes, astroRes, onJumpToResults);
    } else {
      const compatRes = await api.precheckCompatibility({
        person_a_year: owner.birth_year,
        person_a_gender: owner.gender,
        person_b_year: store.compatPersonBYear,
        person_b_gender: store.compatPersonBGender,
        purpose: store.compatPurpose,
      });
      mount.dataset.renderedSig = sig;
      renderCompatExplorer(mount, owner, compatRes, onJumpToResults);
    }
  } catch (err) {
    delete mount.dataset.renderedSig;
    mount.innerHTML = `<div class="apple-card p-6 rounded-[24px] bg-[#fee2e2] text-[#dc2626] text-sm">Không thể tải dữ liệu kiểm tra tuổi: ${escapeHtml(err.message)}</div>`;
  } finally {
    mount.style.opacity = '1';
  }
}

function renderSectionHeader(activeTab) {
  return `
    <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
      <div>
        <h1 class="text-2xl sm:text-4xl font-semibold tracking-tight text-[#1d1d1f]">Kiểm tra tuổi &amp; Hợp mệnh</h1>
        <p class="text-sm text-[#6e6e73] mt-1.5">Kiểm tra hạn Tam Tai, Kim Lâu, Hoang Ốc khi làm nhà hoặc đối chiếu mức độ hợp tuổi 2 người.</p>
      </div>

      <div class="inline-flex items-center rounded-full bg-[#e8e8ed]/85 p-1 border border-black/[0.04] self-start">
        <button type="button" id="pre-tab-house" class="px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap cursor-pointer transition-all ${
          activeTab === 'house' ? 'bg-white text-[#1d1d1f] shadow-xs font-semibold' : 'text-[#6e6e73] hover:text-[#1d1d1f]'
        }">Tuổi làm nhà &amp; Mượn tuổi</button>
        <button type="button" id="pre-tab-compat" class="px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap cursor-pointer transition-all ${
          activeTab === 'compatibility' ? 'bg-white text-[#1d1d1f] shadow-xs font-semibold' : 'text-[#6e6e73] hover:text-[#1d1d1f]'
        }">Hợp tuổi 2 người</button>
      </div>
    </div>
  `;
}

function renderHouseExplorer(mount, owner, res, astro, onJumpToResults) {
  const { tam_tai, kim_lau, hoang_oc } = res.checks;
  const goodDir = (astro.good_directions || []).find((d) => d.direction === store.precheckDirection);
  const badDir = (astro.bad_directions || []).find((d) => d.direction === store.precheckDirection);
  const dirNote = goodDir
    ? `<span class="text-[#15803d] font-medium">✓ Hợp hướng gia chủ (${escapeHtml(goodDir.star)})</span>`
    : badDir
      ? `<span class="text-[#dc2626] font-medium">✕ Không hợp (${escapeHtml(badDir.star)})</span>`
      : '';

  const curY = new Date().getFullYear();
  const years = [];
  for (let y = curY - 1; y <= curY + 12; y++) years.push(y);

  mount.innerHTML = `
    <div class="space-y-8">
      ${renderSectionHeader('house')}

      <!-- 3-Col Clean Apple Configurator Card -->
      <div class="apple-card rounded-[26px] p-5 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-5">
        <div>
          <div class="text-xs font-medium text-[#6e6e73] mb-1">Gia chủ đang kiểm tra</div>
          <div class="text-base font-semibold text-[#1d1d1f]">${escapeHtml(owner.full_name || 'Gia chủ')} · ${owner.birth_year} (${escapeHtml(res.owner.can_chi_year)})</div>
          <div class="text-xs text-[#6e6e73] mt-1">${escapeHtml(res.owner.nap_am)} · Cung phi ${escapeHtml(res.owner.cung_phi)}</div>
        </div>

        <div>
          <label for="pre-target-year" class="block text-xs font-medium text-[#6e6e73] mb-1.5">Năm dự kiến xây / sửa nhà</label>
          <select id="pre-target-year" class="apple-select w-full rounded-xl bg-[#f5f5f7] px-3.5 py-2.5 text-sm font-semibold text-[#1d1d1f] focus:outline-none focus:ring-2 focus:ring-[#0071e3] cursor-pointer">
            ${years.map((y) => `<option value="${y}" ${y === store.precheckTargetYear ? 'selected' : ''}>${y} (${y - res.owner.lunar_birth_year + 1} tuổi mụ)</option>`).join('')}
          </select>
        </div>

        <div>
          <label for="pre-house-dir" class="block text-xs font-medium text-[#6e6e73] mb-1.5">Hướng nhà / cửa chính dự kiến</label>
          <select id="pre-house-dir" class="apple-select w-full rounded-xl bg-[#f5f5f7] px-3.5 py-2.5 text-sm font-semibold text-[#1d1d1f] focus:outline-none focus:ring-2 focus:ring-[#0071e3] cursor-pointer">
            ${HOUSE_DIRECTIONS.map((d) => `<option value="${d}" ${d === store.precheckDirection ? 'selected' : ''}>Hướng ${d}</option>`).join('')}
          </select>
          <div class="text-xs mt-1.5">${dirNote}</div>
        </div>
      </div>

      <!-- Conclusion + 3 Bento Pillar Cards -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div class="lg:col-span-3 apple-card rounded-[28px] p-6 flex flex-col justify-between gap-4 ${
          res.is_good_year ? 'bg-gradient-to-br from-[#ecfdf5] to-white border-[#86efac]/70' : 'bg-gradient-to-br from-[#fff7ed] to-white border-[#fdba74]/70'
        }">
          <div class="space-y-2.5">
            <span class="w-10 h-10 rounded-full ${res.is_good_year ? 'bg-[#16a34a]' : 'bg-[#ea580c]'} text-white flex items-center justify-center">
              <span class="material-symbols-outlined text-[20px]">${res.is_good_year ? 'verified' : 'info'}</span>
            </span>
            <div class="text-xs font-semibold ${res.is_good_year ? 'text-[#15803d]' : 'text-[#c2410c]'}">Kết luận năm ${res.target_year}</div>
            <h2 class="text-xl font-semibold text-[#1d1d1f]">${escapeHtml(res.verdict)}</h2>
            <p class="text-xs text-[#424245] leading-relaxed">${escapeHtml(res.recommendation)}</p>
          </div>
          ${res.is_good_year ? `
            <button type="button" id="pre-pick-own-age" class="px-5 py-2.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-semibold cursor-pointer self-start">
              Chọn ngày động thổ →
            </button>
          ` : ''}
        </div>

        <div class="lg:col-span-9 grid grid-cols-1 md:grid-cols-3 gap-5">
          ${renderPillarCard('Hạn Tam Tai', tam_tai.violated, tam_tai.status, tam_tai.detail)}
          ${renderPillarCard('Hạn Kim Lâu', kim_lau.violated, kim_lau.status, kim_lau.detail)}
          ${renderPillarCard('Hạn Hoang Ốc', hoang_oc.violated, hoang_oc.status, hoang_oc.detail)}
        </div>
      </div>

      <!-- Next Good Years + Borrowed Ages -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div class="lg:col-span-4 apple-card rounded-[28px] p-6 space-y-4">
          <h3 class="text-base font-semibold text-[#1d1d1f]">Năm đẹp gần nhất tự đứng tên</h3>
          <div class="space-y-2.5">
            ${res.next_good_years.map((y) => `
              <div class="p-3.5 rounded-2xl bg-[#f5f5f7] flex items-center justify-between gap-2">
                <div>
                  <div class="text-sm font-semibold text-[#1d1d1f]">Năm ${y.year} · ${escapeHtml(y.can_chi)}</div>
                  <div class="text-xs text-[#6e6e73]">${y.age_mu} tuổi mụ · Cung ${escapeHtml(y.hoang_oc_palace)}</div>
                </div>
                <span class="px-2.5 py-1 rounded-full bg-[#e8f8ee] text-[#15803d] text-xs font-semibold shrink-0">Đẹp</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="lg:col-span-8 apple-card rounded-[28px] p-6 space-y-4">
          <div>
            <h3 class="text-base font-semibold text-[#1d1d1f]">Gợi ý tuổi đẹp để Mượn Tuổi năm ${res.target_year}</h3>
            <p class="text-xs text-[#6e6e73] mt-0.5">Các tuổi dưới đây đều sạch cả 3 hạn Tam Tai, Kim Lâu, Hoang Ốc trong năm ${res.target_year}.</p>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
            ${res.borrowed_ages_suggestions.map((c) => `
              <div class="p-4 rounded-2xl bg-[#f5f5f7] flex flex-col justify-between gap-3.5">
                <div>
                  <div class="text-sm font-semibold text-[#1d1d1f]">${c.birth_year} · ${escapeHtml(c.can_chi)}</div>
                  <div class="text-xs text-[#6e6e73] mt-0.5">${c.age_mu} tuổi mụ · ${escapeHtml(c.nap_am)}</div>
                  <div class="text-xs text-[#15803d] font-medium mt-1.5">${c.reasons.slice(0, 2).map(escapeHtml).join(' · ')}</div>
                </div>
                <button type="button" data-pre-borrow="${c.birth_year}" class="pre-borrow-btn w-full py-2 px-3 rounded-full bg-white border border-black/[0.08] hover:border-[#0071e3] hover:text-[#0071e3] text-xs font-semibold text-[#1d1d1f] transition-colors cursor-pointer">
                  Xem ngày theo tuổi này →
                </button>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;

  wireTabSwitchers(mount, onJumpToResults);
  mount.querySelector('#pre-target-year')?.addEventListener('change', (e) => {
    store.precheckTargetYear = Number(e.target.value);
    renderPrecheckSection(onJumpToResults);
  });
  mount.querySelector('#pre-house-dir')?.addEventListener('change', (e) => {
    store.precheckDirection = e.target.value;
    renderPrecheckSection(onJumpToResults);
  });
  mount.querySelector('#pre-pick-own-age')?.addEventListener('click', () => {
    jumpToHeroAffair(22, null, owner.gender, store.precheckTargetYear, onJumpToResults);
  });
  mount.querySelectorAll('.pre-borrow-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const by = Number(btn.getAttribute('data-pre-borrow'));
      showToast(`Đã áp dụng tuổi mượn ${by} để tìm ngày động thổ.`);
      jumpToHeroAffair(22, by, 'male', store.precheckTargetYear, onJumpToResults);
    });
  });
}

function renderCompatExplorer(mount, owner, res, onJumpToResults) {
  const pa = res.person_a;
  const pb = res.person_b;
  const targetAffairId = store.compatPurpose === 'marriage' ? 11 : 57;
  const tierCode = res.total_score >= 8 ? 'dai_cat' : res.total_score >= 6.5 ? 'thuong_cat' : 'trung_binh';

  mount.innerHTML = `
    <div class="space-y-8">
      ${renderSectionHeader('compatibility')}

      <!-- 2-Person Configurator -->
      <div class="apple-card rounded-[26px] p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <div class="md:col-span-4">
          <div class="text-xs font-medium text-[#6e6e73] mb-1">Người thứ nhất</div>
          <div class="text-base font-semibold text-[#1d1d1f]">${escapeHtml(owner.full_name || 'Gia chủ')} · ${pa.birth_year} (${escapeHtml(pa.can_chi_year)})</div>
          <div class="text-xs text-[#6e6e73] mt-0.5">${escapeHtml(pa.nap_am)} · Cung ${escapeHtml(pa.cung_phi)}</div>
        </div>

        <div class="md:col-span-5 space-y-1.5">
          <label class="block text-xs font-medium text-[#6e6e73]" for="pre-compat-year">Người thứ hai (Năm sinh &amp; Giới tính)</label>
          <div class="flex flex-wrap sm:flex-nowrap gap-2">
            <select id="pre-compat-year" class="apple-select w-full rounded-xl bg-[#f5f5f7] px-3.5 py-2 text-sm font-semibold text-[#1d1d1f] cursor-pointer">
              ${renderBirthYearOptions(store.compatPersonBYear)}
            </select>
            <div class="inline-flex rounded-xl bg-[#f5f5f7] p-1 shrink-0">
              <button type="button" data-compat-g="female" class="pre-compat-g px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${store.compatPersonBGender === 'female' ? 'bg-white text-[#1d1d1f] shadow-xs' : 'text-[#6e6e73]'}">Nữ</button>
              <button type="button" data-compat-g="male" class="pre-compat-g px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${store.compatPersonBGender === 'male' ? 'bg-white text-[#1d1d1f] shadow-xs' : 'text-[#6e6e73]'}">Nam</button>
            </div>
          </div>
        </div>

        <div class="md:col-span-3 space-y-1.5">
          <div class="text-xs font-medium text-[#6e6e73]">Mục đích xem tuổi</div>
          <div class="grid grid-cols-2 rounded-xl bg-[#f5f5f7] p-1">
            <button type="button" data-compat-p="marriage" class="pre-compat-p py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${store.compatPurpose === 'marriage' ? 'bg-white text-[#1d1d1f] shadow-xs' : 'text-[#6e6e73]'}">Cưới hỏi</button>
            <button type="button" data-compat-p="business" class="pre-compat-p py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${store.compatPurpose === 'business' ? 'bg-white text-[#1d1d1f] shadow-xs' : 'text-[#6e6e73]'}">Làm ăn</button>
          </div>
        </div>
      </div>

      <!-- Result Card -->
      <div class="apple-card rounded-[28px] p-6 sm:p-8 space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div class="space-y-1.5">
            ${renderAppleScorePill({
              score: res.total_score,
              tierCode,
              labelOverride: res.total_score >= 8 ? 'Rất hợp' : res.total_score >= 6.5 ? 'Hợp tốt' : 'Trung bình',
            })}
            <h2 class="text-xl sm:text-2xl font-semibold text-[#1d1d1f]">${escapeHtml(res.verdict)}</h2>
            <p class="text-xs text-[#6e6e73]">
              ${escapeHtml(pa.can_chi_year)} (${escapeHtml(pa.nap_am)}) &amp; ${escapeHtml(pb.can_chi_year)} (${escapeHtml(pb.nap_am)})
            </p>
          </div>

          ${renderScoreRing({ score: res.total_score, tierCode, size: 74 })}
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          ${res.layers.map((l) => {
            const pct = Math.round((l.score / l.max_score) * 100);
            const barColor = pct >= 75 ? 'bg-[#16a34a]' : pct >= 55 ? 'bg-[#0071e3]' : 'bg-[#d97706]';
            return `
              <div class="p-4 rounded-2xl bg-[#f5f5f7] space-y-2.5">
                <div class="flex items-center justify-between text-xs">
                  <span class="font-semibold text-[#1d1d1f]">${escapeHtml(l.layer)}</span>
                  <span class="font-semibold text-[#1d1d1f] tabular-nums">${l.score}/${l.max_score}</span>
                </div>
                <div class="w-full h-1.5 rounded-full bg-[#e5e5ea] overflow-hidden">
                  <div class="h-full ${barColor} rounded-full" style="width: ${pct}%"></div>
                </div>
                <div class="text-xs font-semibold text-[#1d1d1f]">${escapeHtml(l.status)}</div>
                <div class="text-xs text-[#6e6e73] leading-relaxed">${escapeHtml(l.detail)}</div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="flex justify-end">
          <button type="button" id="pre-compat-jump" class="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-semibold cursor-pointer">
            <span>Tìm ngày tốt cho ${store.compatPurpose === 'marriage' ? 'Cưới hỏi' : 'Hợp tác làm ăn'}</span>
            <span class="material-symbols-outlined text-[16px]">arrow_forward</span>
          </button>
        </div>
      </div>
    </div>
  `;

  wireTabSwitchers(mount, onJumpToResults);
  mount.querySelector('#pre-compat-year')?.addEventListener('change', (e) => {
    store.compatPersonBYear = Number(e.target.value) || 1995;
    renderPrecheckSection(onJumpToResults);
  });
  mount.querySelectorAll('.pre-compat-g').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.compatPersonBGender = btn.getAttribute('data-compat-g');
      renderPrecheckSection(onJumpToResults);
    });
  });
  mount.querySelectorAll('.pre-compat-p').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.compatPurpose = btn.getAttribute('data-compat-p');
      renderPrecheckSection(onJumpToResults);
    });
  });
  mount.querySelector('#pre-compat-jump')?.addEventListener('click', () => {
    store.partnerBirthYear = store.compatPersonBYear;
    store.partnerGender = store.compatPersonBGender;
    jumpToHeroAffair(targetAffairId, null, owner.gender, new Date().getFullYear(), onJumpToResults);
  });
}

function renderPillarCard(title, violated, status, detail) {
  return `
    <div class="apple-card rounded-[28px] p-6 space-y-3">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="material-symbols-outlined text-[20px] ${violated ? 'text-[#dc2626]' : 'text-[#16a34a]'}">
            ${violated ? 'warning' : 'verified_user'}
          </span>
          <h3 class="text-base font-semibold text-[#1d1d1f]">${escapeHtml(title)}</h3>
        </div>
        <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap ${
          violated ? 'bg-[#fee2e2] text-[#dc2626]' : 'bg-[#e8f8ee] text-[#15803d]'
        }">
          ${violated ? 'Phạm hạn' : 'An toàn'}
        </span>
      </div>
      <div class="text-sm font-semibold text-[#1d1d1f]">${escapeHtml(status)}</div>
      <p class="text-xs text-[#6e6e73] leading-relaxed">${escapeHtml(detail)}</p>
    </div>
  `;
}

function wireTabSwitchers(mount, onJumpToResults) {
  mount.querySelector('#pre-tab-house')?.addEventListener('click', () => {
    store.precheckTab = 'house';
    renderPrecheckSection(onJumpToResults);
  });
  mount.querySelector('#pre-tab-compat')?.addEventListener('click', () => {
    store.precheckTab = 'compatibility';
    renderPrecheckSection(onJumpToResults);
  });
}

function jumpToHeroAffair(affairId, birthYearOverride, genderOverride, targetYear, onJumpToResults) {
  const now = new Date();
  const startIso = targetYear <= now.getFullYear() ? toIsoDate(now) : `${targetYear}-02-01`;
  store.selectedAffairId = affairId;
  store.customRangeMode = false;
  store.overrideBirthYear = birthYearOverride;
  if (birthYearOverride) store.overrideGender = genderOverride;
  store.startDate = startIso;
  store.endDate = addDaysIso(startIso, store.timeframeDays);
  store.pinnedDates = [];
  onJumpToResults();
}
