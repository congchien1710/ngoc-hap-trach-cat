/**
 * Shared reactive state for Flagship Apple.com Full-Width Guided Experience.
 */

export function toIsoDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDaysIso(isoDate, days) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return toIsoDate(dt);
}

const today = new Date();
const todayIso = toIsoDate(today);

export const store = {
  categories: [],
  affairs: [],
  profiles: [],
  savedEvents: [],
  activeProfile: null,

  // Workspace view: 'finder' | 'calendar' | 'precheck'
  activeView: 'finder',

  // Step 1, 2, 3 Configurator
  selectedAffairId: 46, // Default: Khai trương cửa hàng
  timeframeDays: 30,
  customRangeMode: false,
  startDate: todayIso,
  endDate: addDaysIso(todayIso, 30),
  hideTaboo: true,
  weekendOnly: false,
  overrideBirthYear: null,
  overrideGender: 'male',
  overrideLabel: null,

  // Contextual Partner (for Marriage / Business partnership)
  partnerBirthYear: 1995,
  partnerGender: 'female',

  // Compare pinned dates (max 4)
  pinnedDates: [],

  // View 2: Monthly Calendar
  selectedCalendarDate: todayIso,
  heatmapYear: today.getFullYear(),
  heatmapMonth: today.getMonth() + 1,

  // View 3: Age & Compatibility Explorer
  precheckTab: 'house', // 'house' | 'compatibility'
  precheckTargetYear: today.getFullYear(),
  precheckDirection: 'Bắc',
  compatPersonBYear: 1995,
  compatPersonBGender: 'female',
  compatPurpose: 'marriage',
};

export function getEffectiveOwner() {
  if (store.activeProfile) {
    return {
      id: store.activeProfile.id,
      full_name: store.activeProfile.full_name,
      birth_year: store.activeProfile.birth_year,
      gender: store.activeProfile.gender,
      can_chi_year: store.activeProfile.can_chi_year,
      nap_am: store.activeProfile.nap_am,
      element: store.activeProfile.element,
      cung_phi: store.activeProfile.cung_phi,
    };
  }
  return {
    id: null,
    full_name: 'Gia chủ Mẫu (1992)',
    birth_year: 1992,
    gender: 'male',
    can_chi_year: 'Nhâm Thân',
    nap_am: 'Kiếm Phong Kim',
    element: 'Kim',
    cung_phi: 'Cấn',
  };
}
