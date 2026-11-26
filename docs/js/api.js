/**
 * Dual-mode API client: calls FastAPI backend locally, or runs 100% client-side
 * via static_engine.js when hosted on GitHub Pages (*.github.io) or opened statically.
 */

import { generateIcsContent, staticEngine } from './static_engine.js?v=7';

export const IS_STATIC_HOST =
  Boolean(window.NGOC_HAP_STATIC)
  || window.location.hostname.endsWith('github.io')
  || window.location.protocol === 'file:';

async function requestJson(url, options = {}) {
  const resp = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  if (!resp.ok) {
    let message = `Lỗi máy chủ (${resp.status})`;
    try {
      const err = await resp.json();
      if (err && err.detail) message = err.detail;
    } catch (_) {
      // ignore non-JSON error
    }
    throw new Error(message);
  }
  return resp.json();
}

export const api = {
  getCategories() {
    if (IS_STATIC_HOST) return staticEngine.getCategories();
    return requestJson('/api/categories');
  },

  getAffairs(params = {}) {
    if (IS_STATIC_HOST) return staticEngine.getAffairs(params);
    const qs = new URLSearchParams();
    if (params.category_code) qs.set('category_code', params.category_code);
    if (params.q) qs.set('q', params.q);
    if (params.common_only) qs.set('common_only', 'true');
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return requestJson(`/api/affairs${suffix}`);
  },

  getCalendarToday({ targetDate, birthYear, gender = 'male', affairId = 46 }) {
    if (IS_STATIC_HOST) {
      return staticEngine.getCalendarToday({ targetDate, birthYear, gender, affairId });
    }
    const qs = new URLSearchParams();
    if (targetDate) qs.set('target_date', targetDate);
    if (birthYear) qs.set('birth_year', String(birthYear));
    if (gender) qs.set('gender', gender);
    if (affairId) qs.set('affair_id', String(affairId));
    return requestJson(`/api/calendar/today?${qs.toString()}`);
  },

  getMonthHeatmap({ year, month, affairId = 46, birthYear, gender = 'male' }) {
    if (IS_STATIC_HOST) {
      return staticEngine.getMonthHeatmap({ year, month, affairId, birthYear, gender });
    }
    const qs = new URLSearchParams({
      year: String(year),
      month: String(month),
      affair_id: String(affairId),
      gender,
    });
    if (birthYear) qs.set('birth_year', String(birthYear));
    return requestJson(`/api/calendar/heatmap?${qs.toString()}`);
  },

  searchDays(payload) {
    if (IS_STATIC_HOST) return staticEngine.searchDays(payload);
    return requestJson('/api/trach-cat/search', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  compareDates(payload) {
    if (IS_STATIC_HOST) return staticEngine.compareDates(payload);
    return requestJson('/api/trach-cat/compare', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getActionPlan({ targetDate, affairId, birthYear, gender = 'male' }) {
    if (IS_STATIC_HOST) {
      return staticEngine.getActionPlan({ targetDate, affairId, birthYear, gender });
    }
    const qs = new URLSearchParams({
      target_date: targetDate,
      affair_id: String(affairId),
      gender,
    });
    if (birthYear) qs.set('birth_year', String(birthYear));
    return requestJson(`/api/trach-cat/action-plan?${qs.toString()}`);
  },

  getIcsDownloadUrl({ targetDate, affairId, birthYear, gender = 'male' }) {
    const qs = new URLSearchParams({
      target_date: targetDate,
      affair_id: String(affairId),
      gender,
    });
    if (birthYear) qs.set('birth_year', String(birthYear));
    return `/api/trach-cat/export-ics?${qs.toString()}`;
  },

  getIcsDownloadAttrs(actionPlan, { targetDate, affairId, birthYear, gender = 'male' }) {
    const filename = `trach-cat-vu-${affairId}-${targetDate}.ics`;
    if (IS_STATIC_HOST) {
      const icsText = generateIcsContent(actionPlan);
      return {
        href: `data:text/calendar;charset=utf-8,${encodeURIComponent(icsText)}`,
        filename,
      };
    }
    return {
      href: this.getIcsDownloadUrl({ targetDate, affairId, birthYear, gender }),
      filename,
    };
  },

  precheckHouseBuilding(payload) {
    if (IS_STATIC_HOST) return staticEngine.precheckHouseBuilding(payload);
    return requestJson('/api/precheck/house-building', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  precheckCompatibility(payload) {
    if (IS_STATIC_HOST) return staticEngine.precheckCompatibility(payload);
    return requestJson('/api/precheck/compatibility', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  previewAstro({ birthYear, gender = 'male', birthMonth = 6, birthDay = 1 }) {
    if (IS_STATIC_HOST) {
      return staticEngine.previewAstro({ birthYear, gender, birthMonth, birthDay });
    }
    const qs = new URLSearchParams({
      birth_year: String(birthYear),
      gender,
      birth_month: String(birthMonth),
      birth_day: String(birthDay),
    });
    return requestJson(`/api/astro/preview?${qs.toString()}`);
  },

  getProfiles() {
    if (IS_STATIC_HOST) return staticEngine.getProfiles();
    return requestJson('/api/profiles');
  },

  createProfile(payload) {
    if (IS_STATIC_HOST) return staticEngine.createProfile(payload);
    return requestJson('/api/profiles', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  setDefaultProfile(profileId) {
    if (IS_STATIC_HOST) return staticEngine.setDefaultProfile(profileId);
    return requestJson(`/api/profiles/${profileId}/default`, { method: 'PUT' });
  },

  deleteProfile(profileId) {
    if (IS_STATIC_HOST) return staticEngine.deleteProfile(profileId);
    return requestJson(`/api/profiles/${profileId}`, { method: 'DELETE' });
  },

  getSavedEvents() {
    if (IS_STATIC_HOST) return staticEngine.getSavedEvents();
    return requestJson('/api/events');
  },

  createSavedEvent(payload) {
    if (IS_STATIC_HOST) return staticEngine.createSavedEvent(payload);
    return requestJson('/api/events', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  deleteSavedEvent(eventId) {
    if (IS_STATIC_HOST) return staticEngine.deleteSavedEvent(eventId);
    return requestJson(`/api/events/${eventId}`, { method: 'DELETE' });
  },
};
