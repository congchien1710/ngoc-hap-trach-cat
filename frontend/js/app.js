/**
 * Application Bootstrap & Workspace View Switcher.
 */

import { api } from './api.js?v=7';
import { escapeHtml, openAllAffairsModal } from './components.js?v=7';
import { openProfilesDrawer } from './drawer_profiles.js?v=7';
import { renderCalendarSection } from './section_calendar.js?v=7';
import { renderHeroAndResults, updateFloatingCompareDock } from './section_hero_and_results.js?v=7';
import { renderPrecheckSection } from './section_precheck.js?v=7';
import { getEffectiveOwner, store } from './state.js?v=7';

async function syncProfilesAndEvents() {
  const [profiles, savedEvents] = await Promise.all([
    api.getProfiles(),
    api.getSavedEvents(),
  ]);
  store.profiles = profiles;
  store.savedEvents = savedEvents;
  store.activeProfile = profiles.find((p) => p.is_default) || profiles[0] || null;
  updateHeaderPills();
}

function updateHeaderPills() {
  const owner = getEffectiveOwner();
  const pill = document.getElementById('header-profile-pill');
  if (pill) {
    const shortName = owner.full_name || `Tuổi ${owner.birth_year}`;
    pill.textContent = `${shortName} · ${owner.birth_year}`;
  }

  const badge = document.getElementById('nav-events-badge');
  if (badge) {
    const count = (store.savedEvents || []).length;
    if (count > 0) {
      badge.textContent = String(count);
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }
}

export async function switchView(viewName, { scrollToTop = true } = {}) {
  const allowed = ['finder', 'calendar', 'precheck'];
  const nextView = allowed.includes(viewName) ? viewName : 'finder';
  store.activeView = nextView;

  document.getElementById('view-finder')?.classList.toggle('hidden', nextView !== 'finder');
  document.getElementById('view-calendar')?.classList.toggle('hidden', nextView !== 'calendar');
  document.getElementById('view-precheck')?.classList.toggle('hidden', nextView !== 'precheck');

  document.querySelectorAll('.nav-mode-btn').forEach((btn) => {
    const active = btn.getAttribute('data-nav-view') === nextView;
    btn.classList.toggle('bg-white', active);
    btn.classList.toggle('text-[#1d1d1f]', active);
    btn.classList.toggle('shadow-xs', active);
    btn.classList.toggle('text-[#6e6e73]', !active);
    btn.classList.toggle('hover:text-[#1d1d1f]', !active);
  });

  updateFloatingCompareDock();

  if (scrollToTop) {
    window.scrollTo(0, 0);
  }

  if (nextView === 'calendar') {
    await renderCalendarSection(() => refreshAllSections(false), { switchView });
  } else if (nextView === 'precheck') {
    await renderPrecheckSection(() => handleJumpFromPrecheck());
  }
}

async function handleJumpFromPrecheck() {
  await switchView('finder');
  await refreshAllSections(true);
}

async function refreshAllSections(rerenderAll = true) {
  await syncProfilesAndEvents();
  if (!rerenderAll) return;

  await renderHeroAndResults(() => refreshAllSections(true), { switchView });
  if (store.activeView === 'calendar') {
    await renderCalendarSection(() => refreshAllSections(false), { switchView });
  } else if (store.activeView === 'precheck') {
    await renderPrecheckSection(() => handleJumpFromPrecheck());
  }
}

async function initApp() {
  try {
    const [categories, affairs] = await Promise.all([
      api.getCategories(),
      api.getAffairs(),
      syncProfilesAndEvents(),
    ]);
    store.categories = categories;
    store.affairs = affairs;

    // Workspace switchers
    document.querySelectorAll('[data-nav-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchView(btn.getAttribute('data-nav-view'));
      });
    });

    document.querySelectorAll('[data-jump-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchView(btn.getAttribute('data-jump-view'));
      });
    });

    document.getElementById('open-saved-drawer-btn')?.addEventListener('click', () => {
      openProfilesDrawer((rerender) => refreshAllSections(rerender));
    });
    document.getElementById('open-profile-drawer-btn')?.addEventListener('click', () => {
      openProfilesDrawer((rerender) => refreshAllSections(rerender));
    });

    // Spotlight Search shortcut Cmd+K / Ctrl+K
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openAllAffairsModal((affairId) => {
          store.selectedAffairId = affairId;
          store.pinnedDates = [];
          switchView('finder');
          renderHeroAndResults(() => refreshAllSections(true), { switchView });
        });
      }
    });

    await Promise.all([
      renderHeroAndResults(() => refreshAllSections(true), { switchView }),
      renderCalendarSection(() => refreshAllSections(false), { switchView }),
      renderPrecheckSection(() => handleJumpFromPrecheck()),
    ]);
  } catch (err) {
    const heroMount = document.getElementById('hero-section-mount');
    if (heroMount) {
      heroMount.innerHTML = `<div class="p-6 rounded-[24px] bg-[#ffecec] text-[#de071c] text-sm">Không thể kết nối máy chủ: ${escapeHtml(err.message)}</div>`;
    }
  }
}

document.addEventListener('DOMContentLoaded', initApp);
