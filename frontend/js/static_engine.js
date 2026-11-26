/**
 * 100% Client-Side Static Engine for GitHub Pages (*.github.io).
 * Mirrors the Python backend engines (lunar_solar, astro_profile, precheck, scoring_83, action_plan)
 * and persists user profiles & saved plans in browser localStorage.
 */

const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const CON_GIAP = ['Chuột', 'Trâu', 'Hổ', 'Mèo', 'Rồng', 'Rắn', 'Ngựa', 'Dê', 'Khỉ', 'Gà', 'Chó', 'Lợn'];

const TRUC_12_NAMES = [
  'Kiến', 'Trừ', 'Mãn', 'Bình', 'Định', 'Chấp',
  'Phá', 'Nguy', 'Thành', 'Thu', 'Khai', 'Bế',
];

const STARS_28_NAMES = [
  'Giác', 'Cang', 'Đê', 'Phòng', 'Tâm', 'Vĩ', 'Cơ',
  'Đẩu', 'Ngưu', 'Nữ', 'Hư', 'Nguy', 'Thất', 'Bích',
  'Khuê', 'Lâu', 'Vị', 'Mão', 'Tất', 'Chủy', 'Sâm',
  'Tỉnh', 'Quỷ', 'Liễu', 'Tinh', 'Trương', 'Dực', 'Chẩn',
];

const SOLAR_TERMS_24 = [
  'Xuân Phân', 'Thanh Minh', 'Cốc Vũ', 'Lập Hạ', 'Tiểu Mãn', 'Mang Chủng',
  'Hạ Chí', 'Tiểu Thử', 'Đại Thử', 'Lập Thu', 'Xử Thử', 'Bạch Lộ',
  'Thu Phân', 'Hàn Lộ', 'Sương Giáng', 'Lập Đông', 'Tiểu Tuyết', 'Đại Tuyết',
  'Đông Chí', 'Tiểu Hàn', 'Đại Hàn', 'Lập Xuân', 'Vũ Thủy', 'Kinh Trập',
];

const SPIRITS_12 = [
  ['Thanh Long', true],
  ['Minh Đường', true],
  ['Thiên Hình', false],
  ['Chu Tước', false],
  ['Kim Quỹ', true],
  ['Bảo Quang', true],
  ['Bạch Hổ', false],
  ['Ngọc Đường', true],
  ['Thiên Lao', false],
  ['Huyền Vũ', false],
  ['Tư Mệnh', true],
  ['Câu Trần', false],
];

const THANH_LONG_START_CHI = {
  1: 0, 7: 0,
  2: 2, 8: 2,
  3: 4, 9: 4,
  4: 6, 10: 6,
  5: 8, 11: 8,
  6: 10, 12: 10,
};

const HOUR_RANGES = [
  '23:00–01:00', '01:00–03:00', '03:00–05:00', '05:00–07:00',
  '07:00–09:00', '09:00–11:00', '11:00–13:00', '13:00–15:00',
  '15:00–17:00', '17:00–19:00', '19:00–21:00', '21:00–23:00',
];

const HOUR_PERIOD_META = [
  ['Đêm khuya', false, -3.5],
  ['Đêm khuya', false, -3.5],
  ['Đêm khuya', false, -3.5],
  ['Sáng sớm', true, 3.5],
  ['Buổi sáng', true, 4.5],
  ['Buổi sáng', true, 4.5],
  ['Buổi trưa', true, 3.2],
  ['Buổi chiều', true, 4.2],
  ['Buổi chiều', true, 4.2],
  ['Buổi tối', false, 1.0],
  ['Buổi tối', false, 1.0],
  ['Đêm khuya', false, -3.5],
];

const WEEKDAY_NAMES_VI = [
  'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ Nhật',
];

const HY_THAN_BY_CAN = [
  'Đông Bắc', 'Tây Bắc', 'Tây Nam', 'Chính Nam', 'Đông Nam',
  'Đông Bắc', 'Tây Bắc', 'Tây Nam', 'Chính Nam', 'Đông Nam',
];

const TAI_THAN_BY_CAN = [
  'Đông Nam', 'Đông Nam', 'Chính Đông', 'Chính Đông', 'Chính Bắc',
  'Chính Nam', 'Tây Nam', 'Tây Nam', 'Chính Tây', 'Tây Bắc',
];

const HAC_THAN_SEGMENTS = [
  [0, 1, 'Đông Nam'],
  [2, 6, 'Chính Nam'],
  [7, 12, 'Tây Nam'],
  [13, 17, 'Chính Tây'],
  [18, 23, 'Tây Bắc'],
  [24, 28, 'Chính Bắc'],
  [29, 44, 'Tại Thiên (Không phạm hướng đất)'],
  [45, 50, 'Đông Bắc'],
  [51, 55, 'Chính Đông'],
  [56, 59, 'Đông Nam'],
];

const CUNG_PHI_NAMES = {
  1: 'Khảm', 2: 'Khôn', 3: 'Chấn', 4: 'Tốn',
  6: 'Càn', 7: 'Đoài', 8: 'Cấn', 9: 'Ly',
};

const CUNG_PHI_ELEMENT = {
  Khảm: 'Thủy', Khôn: 'Thổ', Chấn: 'Mộc', Tốn: 'Mộc',
  Càn: 'Kim', Đoài: 'Kim', Cấn: 'Thổ', Ly: 'Hỏa',
};

const EAST_GROUP_CUNG = new Set(['Khảm', 'Ly', 'Chấn', 'Tốn']);

const BAT_TRACH_DIRECTIONS = {
  Càn: {
    good: [
      { direction: 'Tây', star: 'Sinh Khí', meaning: 'Tài lộc, thăng tiến, vượng khí' },
      { direction: 'Đông Bắc', star: 'Thiên Y', meaning: 'Sức khỏe, quý nhân phù trợ' },
      { direction: 'Tây Nam', star: 'Diên Niên', meaning: 'Gia đạo hòa thuận, bền vững' },
      { direction: 'Tây Bắc', star: 'Phục Vị', meaning: 'Bình yên, vững tâm' },
    ],
    bad: [
      { direction: 'Nam', star: 'Tuyệt Mạng', meaning: 'Đại hung, dễ hao tổn' },
      { direction: 'Đông', star: 'Ngũ Quỷ', meaning: 'Thị phi, trục trặc' },
      { direction: 'Bắc', star: 'Lục Sát', meaning: 'Xáo trộn tình cảm, công việc' },
      { direction: 'Đông Nam', star: 'Họa Hại', meaning: 'Trở ngại nhỏ' },
    ],
  },
  Khảm: {
    good: [
      { direction: 'Đông Nam', star: 'Sinh Khí', meaning: 'Tài lộc, thăng tiến' },
      { direction: 'Đông', star: 'Thiên Y', meaning: 'Sức khỏe, quý nhân' },
      { direction: 'Nam', star: 'Diên Niên', meaning: 'Hòa thuận, gắn kết' },
      { direction: 'Bắc', star: 'Phục Vị', meaning: 'Ổn định tinh thần' },
    ],
    bad: [
      { direction: 'Tây Nam', star: 'Tuyệt Mạng', meaning: 'Tránh đặt bàn thờ, cửa chính' },
      { direction: 'Đông Bắc', star: 'Ngũ Quỷ', meaning: 'Dễ sinh bất hòa' },
      { direction: 'Tây Bắc', star: 'Lục Sát', meaning: 'Kém hanh thông' },
      { direction: 'Tây', star: 'Họa Hại', meaning: 'Trắc trở nhỏ' },
    ],
  },
  Cấn: {
    good: [
      { direction: 'Tây Nam', star: 'Sinh Khí', meaning: 'Phúc lộc, sinh sôi' },
      { direction: 'Tây Bắc', star: 'Thiên Y', meaning: 'Sức khỏe, trường thọ' },
      { direction: 'Tây', star: 'Diên Niên', meaning: 'Bền vững gia đạo' },
      { direction: 'Đông Bắc', star: 'Phục Vị', meaning: 'An ổn, tự chủ' },
    ],
    bad: [
      { direction: 'Đông Nam', star: 'Tuyệt Mạng', meaning: 'Kỵ mở cửa, động thổ' },
      { direction: 'Bắc', star: 'Ngũ Quỷ', meaning: 'Bất ổn, hao tài' },
      { direction: 'Đông', star: 'Lục Sát', meaning: 'Thị phi' },
      { direction: 'Nam', star: 'Họa Hại', meaning: 'Mất hòa khí' },
    ],
  },
  Chấn: {
    good: [
      { direction: 'Nam', star: 'Sinh Khí', meaning: 'Vượng tài, danh vọng' },
      { direction: 'Bắc', star: 'Thiên Y', meaning: 'An khang, trợ lực' },
      { direction: 'Đông Nam', star: 'Diên Niên', meaning: 'Tốt cho quan hệ, hợp tác' },
      { direction: 'Đông', star: 'Phục Vị', meaning: 'Vững vàng sự nghiệp' },
    ],
    bad: [
      { direction: 'Tây', star: 'Tuyệt Mạng', meaning: 'Hung hiểm' },
      { direction: 'Tây Bắc', star: 'Ngũ Quỷ', meaning: 'Khẩu thiệt, thị phi' },
      { direction: 'Đông Bắc', star: 'Lục Sát', meaning: 'Trắc trở' },
      { direction: 'Tây Nam', star: 'Họa Hại', meaning: 'Tiểu nhân quấy nhiễu' },
    ],
  },
  Tốn: {
    good: [
      { direction: 'Bắc', star: 'Sinh Khí', meaning: 'Tài khí dồi dào' },
      { direction: 'Nam', star: 'Thiên Y', meaning: 'Quý nhân, sức khỏe' },
      { direction: 'Đông', star: 'Diên Niên', meaning: 'Gia đạo an vui' },
      { direction: 'Đông Nam', star: 'Phục Vị', meaning: 'Thanh thản, bền bỉ' },
    ],
    bad: [
      { direction: 'Đông Bắc', star: 'Tuyệt Mạng', meaning: 'Đại hung' },
      { direction: 'Tây Nam', star: 'Ngũ Quỷ', meaning: 'Hao tổn' },
      { direction: 'Tây', star: 'Lục Sát', meaning: 'Kém thuận' },
      { direction: 'Tây Bắc', star: 'Họa Hại', meaning: 'Trở ngại nhỏ' },
    ],
  },
  Ly: {
    good: [
      { direction: 'Đông', star: 'Sinh Khí', meaning: 'Hưng vượng công danh' },
      { direction: 'Đông Nam', star: 'Thiên Y', meaning: 'Bình an, khỏe mạnh' },
      { direction: 'Bắc', star: 'Diên Niên', meaning: 'Gắn kết bền lâu' },
      { direction: 'Nam', star: 'Phục Vị', meaning: 'Minh mẫn, tự tin' },
    ],
    bad: [
      { direction: 'Tây Bắc', star: 'Tuyệt Mạng', meaning: 'Tránh hướng này' },
      { direction: 'Tây', star: 'Ngũ Quỷ', meaning: 'Dễ hao tài' },
      { direction: 'Tây Nam', star: 'Lục Sát', meaning: 'Bất hòa' },
      { direction: 'Đông Bắc', star: 'Họa Hại', meaning: 'Trắc trở' },
    ],
  },
  Khôn: {
    good: [
      { direction: 'Đông Bắc', star: 'Sinh Khí', meaning: 'Tích lũy điền sản' },
      { direction: 'Tây', star: 'Thiên Y', meaning: 'Phúc đức, sức khỏe' },
      { direction: 'Tây Bắc', star: 'Diên Niên', meaning: 'Thuận hòa, hậu thuẫn' },
      { direction: 'Tây Nam', star: 'Phục Vị', meaning: 'Vững chãi, an tâm' },
    ],
    bad: [
      { direction: 'Bắc', star: 'Tuyệt Mạng', meaning: 'Kỵ mở hướng lớn' },
      { direction: 'Đông Nam', star: 'Ngũ Quỷ', meaning: 'Dễ sinh tranh chấp' },
      { direction: 'Nam', star: 'Lục Sát', meaning: 'Bất ổn' },
      { direction: 'Đông', star: 'Họa Hại', meaning: 'Trở ngại' },
    ],
  },
  Đoài: {
    good: [
      { direction: 'Tây Bắc', star: 'Sinh Khí', meaning: 'Tài lộc, cát tường' },
      { direction: 'Tây Nam', star: 'Thiên Y', meaning: 'Phúc thọ, quý nhân' },
      { direction: 'Đông Bắc', star: 'Diên Niên', meaning: 'Hòa hợp lâu dài' },
      { direction: 'Tây', star: 'Phục Vị', meaning: 'Tĩnh tại, tập trung' },
    ],
    bad: [
      { direction: 'Đông', star: 'Tuyệt Mạng', meaning: 'Đại kỵ' },
      { direction: 'Nam', star: 'Ngũ Quỷ', meaning: 'Nóng nảy, thị phi' },
      { direction: 'Đông Nam', star: 'Lục Sát', meaning: 'Trắc trở' },
      { direction: 'Bắc', star: 'Họa Hại', meaning: 'Kém thuận' },
    ],
  },
};

const ELEMENT_GENERATES = { Kim: 'Thủy', Thủy: 'Mộc', Mộc: 'Hỏa', Hỏa: 'Thổ', Thổ: 'Kim' };
const ELEMENT_CONTROLS = { Kim: 'Mộc', Mộc: 'Thổ', Thổ: 'Thủy', Thủy: 'Hỏa', Hỏa: 'Kim' };

const LUC_HOP_PAIRS = new Set(['0,1', '2,11', '3,10', '4,9', '5,8', '6,7']);
const TAM_HOP_GROUPS = [new Set([8, 0, 4]), new Set([11, 3, 7]), new Set([2, 6, 10]), new Set([5, 9, 1])];
const LUC_HAI_PAIRS = new Set(['0,7', '1,6', '2,5', '3,4', '8,11', '9,10']);
const TUONG_HINH_PAIRS = new Set(['0,3', '2,5', '5,8', '2,8', '1,10', '7,10', '1,7']);
const TUONG_HINH_SELF = new Set([4, 6, 9, 11]);
const CAN_HOP_PAIRS = new Set(['0,5', '1,6', '2,7', '3,8', '4,9']);
const CAN_XUNG_PAIRS = new Set(['0,6', '1,7', '2,8', '3,9']);

const TAM_TAI_BY_CHI = {
  8: [2, 3, 4], 0: [2, 3, 4], 4: [2, 3, 4],
  2: [8, 9, 10], 6: [8, 9, 10], 10: [8, 9, 10],
  5: [11, 0, 1], 9: [11, 0, 1], 1: [11, 0, 1],
  11: [5, 6, 7], 3: [5, 6, 7], 7: [5, 6, 7],
};

const KIM_LAU_MAP = {
  1: 'Kim Lâu Thân (kỵ bản thân gia chủ)',
  3: 'Kim Lâu Thê (kỵ người phối ngẫu)',
  6: 'Kim Lâu Tử (kỵ con cái)',
  8: 'Kim Lâu Súc (kỵ gia súc, kinh tế làm ăn)',
};

const HOANG_OC_PALACES = [
  { index: 0, name: 'Nhất Cát', is_bad: false, note: 'An cư thông đạt, rất tốt để làm nhà.' },
  { index: 1, name: 'Nhì Nghi', is_bad: false, note: 'Hưng vượng giàu có, rất tốt để làm nhà.' },
  { index: 2, name: 'Tam Địa Sát', is_bad: true, note: 'Bất lợi sức khỏe, nên tránh hoặc mượn tuổi.' },
  { index: 3, name: 'Tứ Tấn Tài', is_bad: false, note: 'Phúc lộc tới, rất tốt để làm nhà.' },
  { index: 4, name: 'Ngũ Thọ Tử', is_bad: true, note: 'Sinh ly tử biệt, chia rẽ; cần tránh hoặc mượn tuổi.' },
  { index: 5, name: 'Lục Hoang Ốc', is_bad: true, note: 'Khó thành đạt, lạnh lẽo; nên tránh hoặc mượn tuổi.' },
];

const PROFILES_KEY = 'ngochap_static_profiles_v1';
const EVENTS_KEY = 'ngochap_static_events_v1';

let knowledgeCache = null;
let knowledgePromise = null;

function mod(a, m) {
  return ((a % m) + m) % m;
}

function roundHalfToEven1(val) {
  const scaled = val * 10;
  const floorVal = Math.floor(scaled);
  const diff = scaled - floorVal;
  if (Math.abs(diff - 0.5) < 1e-9) {
    return (floorVal % 2 === 0 ? floorVal : floorVal + 1) / 10;
  }
  return Math.round(scaled) / 10;
}

function pairKey(a, b) {
  return a <= b ? `${a},${b}` : `${b},${a}`;
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function parseIsoDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return { y, m, d };
}

function formatIsoTuple(y, m, d) {
  return `${y}-${pad2(m)}-${pad2(d)}`;
}

function todayLocalIso() {
  const now = new Date();
  return formatIsoTuple(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

function utcWeekdayIdx(y, m, d) {
  return mod(new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6, 7);
}

function daysBetweenIso(startIso, endIso) {
  const s = parseIsoDate(startIso);
  const e = parseIsoDate(endIso);
  return Math.round((Date.UTC(e.y, e.m - 1, e.d) - Date.UTC(s.y, s.m - 1, s.d)) / 86400000);
}

function iterDateTuples(startIso, endIso) {
  const s = parseIsoDate(startIso);
  const e = parseIsoDate(endIso);
  const out = [];
  const cur = new Date(Date.UTC(s.y, s.m - 1, s.d));
  const endMs = Date.UTC(e.y, e.m - 1, e.d);
  while (cur.getTime() <= endMs) {
    out.push({
      y: cur.getUTCFullYear(),
      m: cur.getUTCMonth() + 1,
      d: cur.getUTCDate(),
    });
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return out;
}

export async function loadKnowledge() {
  if (knowledgeCache) return knowledgeCache;
  if (!knowledgePromise) {
    const url = new URL('../data/knowledge.json', import.meta.url);
    knowledgePromise = fetch(url.href)
      .then((res) => {
        if (!res.ok) throw new Error(`Không thể tải dữ liệu Ngọc Hạp (${res.status})`);
        return res.json();
      })
      .then((json) => {
        json._affairsByOrder = new Map(json.affairs.map((a) => [a.order_index, a]));
        json._starsById = new Map(json.stars_28.map((s) => [s.id, s]));
        json._trucsById = new Map(json.truc_12.map((t) => [t.id, t]));
        knowledgeCache = json;
        return json;
      })
      .catch((err) => {
        knowledgePromise = null;
        throw err;
      });
  }
  return knowledgePromise;
}

// ---------- Astronomical Lunar/Solar Engine (Ho Ngoc Duc / Meeus UTC+7) ----------

function jdFromDate(dd, mm, yy) {
  const a = Math.floor((14 - mm) / 12);
  const y = yy + 4800 - a;
  const m = mm + 12 * a - 3;
  let jd = dd + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
  if (jd < 2299161) {
    jd = dd + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - 32083;
  }
  return jd;
}

function getNewMoonDay(k, timeZone = 7.0) {
  const t = k / 1236.85;
  const t2 = t * t;
  const t3 = t2 * t;
  const dr = Math.PI / 180.0;
  let jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * t2 - 0.000000155 * t3;
  jd1 += 0.00033 * Math.sin((166.56 + 132.87 * t - 0.009173 * t2) * dr);
  const m = 359.2242 + 29.10535608 * k - 0.0000333 * t2 - 0.00000347 * t3;
  const mpr = 306.0253 + 385.81691806 * k + 0.0107306 * t2 + 0.00001236 * t3;
  const f = 21.2964 + 390.67050646 * k - 0.0016528 * t2 - 0.00000239 * t3;
  const c1 = (
    (0.1734 - 0.000393 * t) * Math.sin(m * dr)
    + 0.0021 * Math.sin(2 * dr * m)
    - 0.4068 * Math.sin(mpr * dr)
    + 0.0161 * Math.sin(dr * 2 * mpr)
    - 0.0004 * Math.sin(dr * 3 * mpr)
    + 0.0104 * Math.sin(dr * 2 * f)
    - 0.0051 * Math.sin(dr * (m + mpr))
    - 0.0074 * Math.sin(dr * (m - mpr))
    + 0.0004 * Math.sin(dr * (2 * f + m))
    - 0.0004 * Math.sin(dr * (2 * f - m))
    - 0.0006 * Math.sin(dr * (2 * f + mpr))
    + 0.0010 * Math.sin(dr * (2 * f - mpr))
    + 0.0005 * Math.sin(dr * (2 * mpr + m))
  );
  const deltat = t < -11
    ? (0.001 + 0.000839 * t + 0.0002261 * t2 - 0.00000845 * t3 - 0.000000081 * t * t3)
    : (-0.000278 + 0.000265 * t + 0.000262 * t2);
  const jdNew = jd1 + c1 - deltat;
  return Math.floor(jdNew + 0.5 + timeZone / 24.0);
}

function getSunLongitudeDeg(jdnUtc) {
  const t = (jdnUtc - 2451545.0) / 36525.0;
  const t2 = t * t;
  const dr = Math.PI / 180.0;
  const m = 357.52910 + 35999.05030 * t - 0.0001559 * t2 - 0.00000048 * t * t2;
  const l0 = 280.46645 + 36000.76983 * t + 0.0003032 * t2;
  let dl = (1.914600 - 0.004817 * t - 0.000014 * t2) * Math.sin(dr * m);
  dl += (0.019993 - 0.000101 * t) * Math.sin(dr * 2 * m) + 0.000290 * Math.sin(dr * 3 * m);
  return mod(l0 + dl, 360.0);
}

function getSunLongitudeMajorTerm(dayNumber, timeZone = 7.0) {
  const deg = getSunLongitudeDeg(dayNumber - 0.5 - timeZone / 24.0);
  return mod(Math.floor(deg / 30), 12);
}

function getLunarMonth11(yy, timeZone = 7.0) {
  const off = jdFromDate(31, 12, yy) - 2415021;
  const k = Math.trunc(off / 29.530588853);
  let nm = getNewMoonDay(k, timeZone);
  const sunLong = getSunLongitudeMajorTerm(nm, timeZone);
  if (sunLong >= 9) {
    nm = getNewMoonDay(k - 1, timeZone);
  }
  return nm;
}

function getLeapMonthOffset(a11, timeZone = 7.0) {
  const k = Math.trunc((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let last = 0;
  let i = 1;
  let arc = getSunLongitudeMajorTerm(getNewMoonDay(k + i, timeZone), timeZone);
  while (true) {
    last = arc;
    i += 1;
    arc = getSunLongitudeMajorTerm(getNewMoonDay(k + i, timeZone), timeZone);
    if (!(arc !== last && i < 14)) break;
  }
  return i - 1;
}

function convertSolarToLunar(dd, mm, yy, timeZone = 7.0) {
  const dayNumber = jdFromDate(dd, mm, yy);
  const k = Math.trunc((dayNumber - 2415021.076998695) / 29.530588853);
  let monthStart = getNewMoonDay(k + 1, timeZone);
  if (monthStart > dayNumber) {
    monthStart = getNewMoonDay(k, timeZone);
  }
  let a11 = getLunarMonth11(yy, timeZone);
  let b11 = a11;
  let lunarYear;
  if (a11 >= monthStart) {
    lunarYear = yy;
    a11 = getLunarMonth11(yy - 1, timeZone);
  } else {
    lunarYear = yy + 1;
    b11 = getLunarMonth11(yy + 1, timeZone);
  }
  const lunarDay = dayNumber - monthStart + 1;
  const diff = Math.trunc((monthStart - a11) / 29);
  let lunarLeap = false;
  let lunarMonth = diff + 11;
  if (b11 - a11 > 365) {
    const leapMonthDiff = getLeapMonthOffset(a11, timeZone);
    if (diff >= leapMonthDiff) {
      lunarMonth = diff + 10;
      if (diff === leapMonthDiff) lunarLeap = true;
    }
  }
  if (lunarMonth > 12) lunarMonth -= 12;
  if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;
  return { day: lunarDay, month: lunarMonth, year: lunarYear, is_leap: lunarLeap };
}

function sexagenaryIndexFromIndices(canIdx, chiIdx) {
  for (let idx = 0; idx < 60; idx++) {
    if (idx % 10 === canIdx && idx % 12 === chiIdx) return idx;
  }
  throw new Error(`Invalid Can/Chi pair parity: ${canIdx}, ${chiIdx}`);
}

function getYearCanChiIndices(lunarYear) {
  return [mod(lunarYear + 6, 10), mod(lunarYear + 8, 12)];
}

function getHacThanDirection(sexagenaryIdx) {
  for (const [start, end, dir] of HAC_THAN_SEGMENTS) {
    if (sexagenaryIdx >= start && sexagenaryIdx <= end) return dir;
  }
  return 'Tại Thiên (Không phạm hướng đất)';
}

function getSolarTermInfo(jd, timeZone = 7.0) {
  const lonStart = getSunLongitudeDeg(jd - 0.5 - timeZone / 24.0);
  const lonNoon = getSunLongitudeDeg(jd - timeZone / 24.0);
  const lonEnd = getSunLongitudeDeg(jd + 0.5 - timeZone / 24.0);

  const sectorStart = mod(Math.floor(lonStart / 15), 24);
  const sectorEnd = mod(Math.floor(lonEnd / 15), 24);
  const isTransition = sectorStart !== sectorEnd;
  const termIdx = isTransition ? sectorEnd : mod(Math.floor(lonNoon / 15), 24);
  const solarTermName = SOLAR_TERMS_24[termIdx];

  const refLon = isTransition ? lonEnd : lonNoon;
  const monthNum = Math.floor(mod(refLon - 315.0, 360.0) / 30) + 1;
  const monthChiIdx = mod(monthNum + 1, 12);
  return { solarTermName, isTransition, monthChiIdx, monthNum };
}

function getDayCalendarInfo(y, m, d, timeZone = 7.0) {
  const jd = jdFromDate(d, m, y);
  const lunar = convertSolarToLunar(d, m, y, timeZone);

  const [yCanIdx, yChiIdx] = getYearCanChiIndices(lunar.year);
  const mChiIdx = mod(lunar.month + 1, 12);
  const mCanIdx = mod(mod(yCanIdx, 5) * 2 + 2 + (lunar.month - 1), 10);

  const dCanIdx = mod(jd + 9, 10);
  const dChiIdx = mod(jd + 1, 12);
  const sexagenaryIdx = sexagenaryIndexFromIndices(dCanIdx, dChiIdx);

  const { solarTermName, isTransition, monthChiIdx: termMChiIdx, monthNum: termMNum } = getSolarTermInfo(jd, timeZone);
  const trucIdx = mod(dChiIdx - termMChiIdx, 12);
  const starIdx = mod(jd + 11, 28);

  const startChi = THANH_LONG_START_CHI[lunar.month];
  const spiritIdx = mod(dChiIdx - startChi, 12);
  const [spiritName, isHoangDao] = SPIRITS_12[spiritIdx];

  const hourGroup = (dChiIdx % 6) + 1;
  const hourStartChi = THANH_LONG_START_CHI[hourGroup];
  const hours = [];
  for (let hChi = 0; hChi < 12; hChi++) {
    const hCan = mod(mod(dCanIdx, 5) * 2 + hChi, 10);
    const hSpiritIdx = mod(hChi - hourStartChi, 12);
    const [hSpiritName, hHd] = SPIRITS_12[hSpiritIdx];
    hours.push({
      chi_index: hChi,
      chi_name: CHI[hChi],
      can_chi: `${CAN[hCan]} ${CHI[hChi]}`,
      time_range: HOUR_RANGES[hChi],
      spirit_name: hSpiritName,
      is_hoang_dao: hHd,
    });
  }

  const clashingChi = mod(dChiIdx + 6, 12);
  let clashingCan = mod(dCanIdx, 2) === 0 ? mod(dCanIdx + 4, 10) : mod(dCanIdx + 6, 10);
  if (mod(clashingCan, 2) !== mod(clashingChi, 2)) {
    clashingCan = mod(clashingCan + 1, 10);
  }

  const weekdayIdx = utcWeekdayIdx(y, m, d);

  return {
    solar_date: formatIsoTuple(y, m, d),
    solar_day: d,
    weekday_index: weekdayIdx,
    weekday_vi: WEEKDAY_NAMES_VI[weekdayIdx],
    target_year: y,
    jd,
    lunar,
    year_can_idx: yCanIdx,
    year_chi_idx: yChiIdx,
    month_can_idx: mCanIdx,
    month_chi_idx: mChiIdx,
    day_can_idx: dCanIdx,
    day_chi_idx: dChiIdx,
    year_can_chi: `${CAN[yCanIdx]} ${CHI[yChiIdx]}`,
    month_can_chi: `${CAN[mCanIdx]} ${CHI[mChiIdx]}`,
    day_can_chi: `${CAN[dCanIdx]} ${CHI[dChiIdx]}`,
    sexagenary_index: sexagenaryIdx,
    solar_term: solarTermName,
    is_solar_term_transition: isTransition,
    solar_term_month_chi_idx: termMChiIdx,
    solar_term_month_num: termMNum,
    truc_idx: trucIdx,
    truc_name: TRUC_12_NAMES[trucIdx],
    star_idx: starIdx,
    star_name: STARS_28_NAMES[starIdx],
    spirit_name: spiritName,
    is_hoang_dao: isHoangDao,
    hy_than: HY_THAN_BY_CAN[dCanIdx],
    tai_than: TAI_THAN_BY_CAN[dCanIdx],
    hac_than: getHacThanDirection(sexagenaryIdx),
    clashing_chi_idx: clashingChi,
    clashing_can_chi: `${CAN[clashingCan]} ${CHI[clashingChi]}`,
    hours,
  };
}

// ---------- Astro Profile & Compatibility Engine ----------

function computeCungPhi(lunarYear, gender = 'male') {
  const offset = mod(lunarYear - 1900, 9);
  const g = String(gender || 'male').trim().toLowerCase();
  let num;
  if (g === 'male' || g === 'nam' || g === 'm') {
    num = mod(10 - offset - 1, 9) + 1;
    if (num === 5) num = 2;
  } else {
    num = mod(4 + offset, 9) + 1;
    if (num === 5) num = 8;
  }
  return CUNG_PHI_NAMES[num];
}

function buildAstroProfile(birthYear, birthMonth = 6, birthDay = 1, gender = 'male', knowledge) {
  const lunar = convertSolarToLunar(birthDay, birthMonth, birthYear);
  const [cIdx, zIdx] = getYearCanChiIndices(lunar.year);
  const sexIdx = sexagenaryIndexFromIndices(cIdx, zIdx);
  const [napAm, element] = knowledge.nap_am_30[Math.floor(sexIdx / 2)];
  const gNorm = ['male', 'nam', 'm'].includes(String(gender || 'male').trim().toLowerCase()) ? 'male' : 'female';
  const cung = computeCungPhi(lunar.year, gNorm);
  const menhQuai = EAST_GROUP_CUNG.has(cung) ? 'Đông Tứ Mệnh' : 'Tây Tứ Mệnh';
  const dirs = BAT_TRACH_DIRECTIONS[cung];

  return {
    solar_birth_year: birthYear,
    lunar_birth_year: lunar.year,
    gender: gNorm,
    can_idx: cIdx,
    chi_idx: zIdx,
    can_chi_year: `${CAN[cIdx]} ${CHI[zIdx]}`,
    con_giap: CON_GIAP[zIdx],
    sexagenary_index: sexIdx,
    nap_am: napAm,
    element,
    cung_phi: cung,
    cung_phi_element: CUNG_PHI_ELEMENT[cung],
    menh_quai: menhQuai,
    good_directions: dirs.good,
    bad_directions: dirs.bad,
  };
}

function evaluateElementRelation(elA, elB) {
  if (elA === elB) return 'binh_hoa';
  if (ELEMENT_GENERATES[elA] === elB || ELEMENT_GENERATES[elB] === elA) return 'tuong_sinh';
  if (ELEMENT_CONTROLS[elA] === elB || ELEMENT_CONTROLS[elB] === elA) return 'tuong_khac';
  return 'binh_hoa';
}

function evaluateChiRelation(chiA, chiB) {
  if (mod(chiA + 6, 12) === chiB) {
    return ['luc_xung', -3.0, `Lục Xung (${CHI[chiA]} – ${CHI[chiB]})`];
  }
  const key = pairKey(chiA, chiB);
  if (LUC_HOP_PAIRS.has(key)) {
    return ['luc_hop', 1.0, `Lục Hợp (${CHI[chiA]} – ${CHI[chiB]})`];
  }
  if (chiA !== chiB && TAM_HOP_GROUPS.some((grp) => grp.has(chiA) && grp.has(chiB))) {
    return ['tam_hop', 1.0, `Tam Hợp (${CHI[chiA]} – ${CHI[chiB]})`];
  }
  if (LUC_HAI_PAIRS.has(key)) {
    return ['luc_hai', -1.0, `Lục Hại (${CHI[chiA]} – ${CHI[chiB]})`];
  }
  if (TUONG_HINH_PAIRS.has(key) || (chiA === chiB && TUONG_HINH_SELF.has(chiA))) {
    return ['tuong_hinh', -0.75, `Tương Hình (${CHI[chiA]} – ${CHI[chiB]})`];
  }
  return ['binh', 0.0, 'Địa Chi bình hòa'];
}

function evaluateDayOwnerCompatibility(dayCanIdx, dayChiIdx, daySexIdx, owner, knowledge) {
  const [dayNapAm, dayElement] = knowledge.nap_am_30[Math.floor(daySexIdx / 2)];
  const [chiCode, chiDelta, chiLabel] = evaluateChiRelation(dayChiIdx, owner.chi_idx);
  const elRel = evaluateElementRelation(dayElement, owner.element);

  const canPair = pairKey(dayCanIdx, owner.can_idx);
  let canDelta = 0.0;
  let canLabel = 'Thiên Can bình hòa';
  if (CAN_HOP_PAIRS.has(canPair)) {
    canDelta = 0.5;
    canLabel = `Thiên Can Hợp (${CAN[dayCanIdx]} – ${CAN[owner.can_idx]})`;
  } else if (CAN_XUNG_PAIRS.has(canPair)) {
    canDelta = -0.5;
    canLabel = `Thiên Can Xung (${CAN[dayCanIdx]} – ${CAN[owner.can_idx]})`;
  }

  const elDelta = elRel === 'tuong_sinh' ? 0.5 : (elRel === 'tuong_khac' ? -0.5 : 0.0);
  const elLabel = elRel === 'tuong_sinh'
    ? `Nạp Âm Tương Sinh (${dayElement} – ${owner.element})`
    : (elRel === 'tuong_khac'
      ? `Nạp Âm Tương Khắc (${dayElement} – ${owner.element})`
      : `Nạp Âm Bình Hòa (${dayElement})`);

  const totalDelta = Math.round((chiDelta + elDelta + canDelta) * 100) / 100;
  return {
    total_delta: totalDelta,
    clashes_with_owner: chiCode === 'luc_xung',
    chi_relation: chiCode,
    chi_label: chiLabel,
    can_label: canLabel,
    element_label: elLabel,
    day_nap_am: dayNapAm,
    day_element: dayElement,
  };
}

// ---------- Pre-Check Engine (House Building & 2-Person Compatibility) ----------

function checkTamTai(birthChiIdx, targetChiIdx) {
  const badChis = TAM_TAI_BY_CHI[birthChiIdx];
  const isViolated = badChis.includes(targetChiIdx);
  const badNames = badChis.map((i) => CHI[i]);
  return {
    violated: isViolated,
    status: isViolated ? 'Phạm Tam Tai' : 'Không phạm Tam Tai',
    bad_years_chi: badNames,
    detail: `Tuổi ${CHI[birthChiIdx]} gặp hạn Tam Tai vào các năm ${badNames.join(', ')} (năm dự kiến là năm ${CHI[targetChiIdx]}).`,
  };
}

function checkKimLau(ageMu) {
  const rem = mod(ageMu, 9);
  const label = KIM_LAU_MAP[rem] || null;
  const isViolated = label !== null;
  return {
    violated: isViolated,
    remainder: rem,
    status: isViolated ? `Phạm ${label}` : 'Không phạm Kim Lâu',
    detail: `Tuổi mụ ${ageMu} chia 9 dư ${rem}${isViolated ? ` — rơi vào cung ${label}.` : ' (ngoài các dư 1, 3, 6, 8) nên an toàn.'}`,
  };
}

function checkHoangOc(ageMu) {
  let idx;
  if (ageMu < 10) {
    idx = mod(ageMu - 1, 6);
  } else {
    const tens = Math.floor(ageMu / 10);
    const ones = mod(ageMu, 10);
    idx = mod(tens + ones - 1, 6);
  }
  const palace = HOANG_OC_PALACES[idx];
  return {
    violated: palace.is_bad,
    palace_name: palace.name,
    status: palace.is_bad ? `Phạm ${palace.name}` : `Đắc cung ${palace.name}`,
    detail: `Tuổi mụ ${ageMu} rơi vào cung ${palace.name}: ${palace.note}`,
  };
}

// ---------- 83-Affair Scoring Engine ----------

function matchThanSat(rule, cal) {
  const mKey = String(cal.lunar.month);
  const mapping = rule.rule_mapping;
  if (rule.rule_type === 'lunar_month_chi') {
    return mapping[mKey] === cal.day_chi_idx;
  }
  if (rule.rule_type === 'lunar_month_can') {
    return mapping[mKey] === cal.day_can_idx;
  }
  if (rule.rule_type === 'lunar_month_can_or_chi') {
    const pair = mapping[mKey];
    if (!pair || pair.length !== 2) return false;
    const [kind, val] = pair;
    return kind === 'can' ? cal.day_can_idx === val : cal.day_chi_idx === val;
  }
  return false;
}

function matchTaboo(rule, cal) {
  const mapping = rule.rule_mapping;
  if (rule.rule_type === 'lunar_day') {
    return (mapping.days || []).includes(cal.lunar.day);
  }
  if (rule.rule_type === 'lunar_month_day') {
    return (mapping[String(cal.lunar.month)] || []).includes(cal.lunar.day);
  }
  if (rule.rule_type === 'lunar_month_chi') {
    return mapping[String(cal.lunar.month)] === cal.day_chi_idx;
  }
  if (rule.rule_type === 'truc_index') {
    return mapping.truc_idx === cal.truc_idx;
  }
  return false;
}

function scoreSingleDay(cal, affair, baseWeightMap, knowledge, owner) {
  const catCode = affair.category_code;
  const breakdown = [];

  // 1. Base day from 83 vụ
  let baseScore;
  let isBaseDay;
  if (baseWeightMap.has(cal.sexagenary_index)) {
    const [weight, note] = baseWeightMap.get(cal.sexagenary_index);
    baseScore = 5.0 + (weight > 1.0 ? 0.25 : 0.0);
    isBaseDay = true;
    breakdown.push({
      factor: 'Ngày Căn Bản (83 Vụ)',
      delta: baseScore,
      status: 'positive',
      detail: `Ngày ${cal.day_can_chi} thuộc danh sách ${note} cho vụ '${affair.modern_name}'.`,
    });
  } else {
    baseScore = 2.5;
    isBaseDay = false;
    breakdown.push({
      factor: 'Ngày Căn Bản (83 Vụ)',
      delta: baseScore,
      status: 'neutral',
      detail: `Ngày ${cal.day_can_chi} không nằm trong danh sách ngày căn bản gốc của vụ này (điểm nền 2.5).`,
    });
  }

  let score = baseScore;

  // 2. 28 Stars
  const star = knowledge._starsById.get(cal.star_idx);
  let starDelta = 0.0;
  let starStatus = 'neutral';
  let starNote = `Sao ${star.full_name} ở mức bình hòa.`;
  if (star.good_for_groups.includes(catCode)) {
    starDelta = 1.5;
    starStatus = 'positive';
    starNote = `Sao ${star.full_name} (${star.nature.toUpperCase()}) rất hợp nhóm việc này.`;
  } else if (star.bad_for_groups.includes(catCode)) {
    starDelta = -2.0;
    starStatus = 'negative';
    starNote = `Sao ${star.full_name} kỵ với nhóm việc này: ${star.poetry_summary}`;
  } else if (star.nature === 'cat') {
    starDelta = 0.5;
    starStatus = 'positive';
    starNote = `Sao ${star.full_name} là cát tinh hỗ trợ.`;
  } else if (star.nature === 'hung') {
    starDelta = -0.5;
    starStatus = 'negative';
    starNote = `Sao ${star.full_name} là hung tinh nhẹ.`;
  }
  score += starDelta;
  breakdown.push({
    factor: `Nhị Thập Bát Tú: Sao ${star.name}`,
    delta: starDelta,
    status: starStatus,
    detail: starNote,
  });

  // 3. 12 Trực
  const truc = knowledge._trucsById.get(cal.truc_idx);
  const isDemolition = affair.order_index === 34 || affair.order_index === 76;
  let trucDelta = 0.0;
  let trucStatus = 'neutral';
  let trucNote = `Trực ${truc.name} bình hòa.`;
  if (truc.good_for_groups.includes(catCode) || (isDemolition && (truc.name === 'Phá' || truc.name === 'Trừ'))) {
    trucDelta = 1.5;
    trucStatus = 'positive';
    trucNote = `Trực ${truc.name} (tháng tiết ${cal.solar_term}) rất thuận lợi.`;
  } else if (truc.bad_for_groups.includes(catCode)) {
    trucDelta = -2.0;
    trucStatus = 'negative';
    trucNote = `Trực ${truc.name} xung kỵ việc này: ${truc.meaning}`;
  } else if (truc.nature === 'cat') {
    trucDelta = 0.5;
    trucStatus = 'positive';
    trucNote = `Trực ${truc.name} thuộc nhóm Trực tốt.`;
  } else if (truc.nature === 'hung') {
    trucDelta = -0.5;
    trucStatus = 'negative';
    trucNote = `Trực ${truc.name} thuộc nhóm Trực bất lợi.`;
  }
  score += trucDelta;
  breakdown.push({
    factor: `Thập Nhị Kiến Trừ: Trực ${truc.name}`,
    delta: trucDelta,
    status: trucStatus,
    detail: trucNote,
  });

  // 4. Hoàng Đạo / Hắc Đạo
  const hdDelta = cal.is_hoang_dao ? 0.5 : -0.5;
  score += hdDelta;
  breakdown.push({
    factor: `${cal.spirit_name} (${cal.is_hoang_dao ? 'Hoàng Đạo' : 'Hắc Đạo'})`,
    delta: hdDelta,
    status: cal.is_hoang_dao ? 'positive' : 'negative',
    detail: cal.is_hoang_dao
      ? `Ngày Hoàng Đạo ${cal.spirit_name} tăng thêm cát khí.`
      : `Ngày Hắc Đạo ${cal.spirit_name}, giảm nhẹ điểm thuận lợi.`,
  });

  // 5. Thần Sát
  const goodStars = [];
  const badStars = [];
  let thanSatDelta = 0.0;
  for (const rule of knowledge.than_sats) {
    if (matchThanSat(rule, cal)) {
      const applies = rule.affected_groups.length === 0 || rule.affected_groups.includes(catCode);
      if (rule.nature === 'cat') {
        goodStars.push(rule.name);
        thanSatDelta += applies ? rule.score_delta : 0.25;
      } else {
        badStars.push(rule.name);
        if (applies) thanSatDelta += rule.score_delta;
      }
    }
  }
  thanSatDelta = Math.max(-2.5, Math.min(2.0, Math.round(thanSatDelta * 100) / 100));
  if (goodStars.length > 0 || badStars.length > 0) {
    score += thanSatDelta;
    const parts = [];
    if (goodStars.length > 0) parts.push(`Cát tinh: ${goodStars.join(', ')}`);
    if (badStars.length > 0) parts.push(`Hung tinh: ${badStars.join(', ')}`);
    breakdown.push({
      factor: 'Thần Sát Ngọc Hạp',
      delta: thanSatDelta,
      status: thanSatDelta >= 0 ? 'positive' : 'negative',
      detail: parts.join(' | '),
    });
  }

  // 6. Major Taboos
  const matchedTaboos = [];
  for (const taboo of knowledge.taboos) {
    if (isDemolition && taboo.code === 'nguyet_pha') continue;
    if (matchTaboo(taboo, cal)) {
      matchedTaboos.push({ code: taboo.code, name: taboo.name, description: taboo.description });
    }
  }
  const hasMajorTaboo = matchedTaboos.length > 0;
  if (hasMajorTaboo) {
    score -= 4.0;
    breakdown.push({
      factor: 'Cảnh báo Ngày Đại Kỵ',
      delta: -4.0,
      status: 'negative',
      detail: `Phạm: ${matchedTaboos.map((t) => t.name).join(', ')}`,
    });
  }

  // 7. Owner Age Compatibility
  let ownerCompat = null;
  let clashesWithOwner = false;
  if (owner) {
    ownerCompat = evaluateDayOwnerCompatibility(cal.day_can_idx, cal.day_chi_idx, cal.sexagenary_index, owner, knowledge);
    const ownerDelta = Number(ownerCompat.total_delta);
    clashesWithOwner = Boolean(ownerCompat.clashes_with_owner);
    score += ownerDelta;
    breakdown.push({
      factor: `Hợp Tuổi Gia Chủ (${owner.can_chi_year})`,
      delta: ownerDelta,
      status: ownerDelta > 0 ? 'positive' : (ownerDelta < 0 ? 'negative' : 'neutral'),
      detail: `${ownerCompat.chi_label}; ${ownerCompat.element_label}; ${ownerCompat.can_label}.`,
    });
  }

  const finalScore = roundHalfToEven1(Math.max(0.0, Math.min(10.0, score)));

  let tier;
  let tierCode;
  if (hasMajorTaboo || clashesWithOwner || finalScore < 5.0) {
    tier = 'Cẩn Trọng / Kỵ';
    tierCode = 'ky';
  } else if (finalScore >= 8.0) {
    tier = 'Đại Cát';
    tierCode = 'dai_cat';
  } else if (finalScore >= 6.5) {
    tier = 'Thượng Cát';
    tierCode = 'thuong_cat';
  } else {
    tier = 'Trung Bình';
    tierCode = 'trung_binh';
  }

  const hoangDaoHours = cal.hours
    .filter((h) => h.is_hoang_dao)
    .map((h) => {
      const [periodLabel, isDaytime, periodPriority] = HOUR_PERIOD_META[h.chi_index];
      let clashesHourOwner = false;
      let harmonyBonus = 0.0;
      if (owner) {
        const [chiCode] = evaluateChiRelation(h.chi_index, owner.chi_idx);
        if (chiCode === 'luc_xung') {
          clashesHourOwner = true;
          harmonyBonus = -10.0;
        } else if (chiCode === 'luc_hop' || chiCode === 'tam_hop') {
          harmonyBonus = 2.0;
        }
      }
      return {
        chi_index: h.chi_index,
        chi: h.chi_name,
        can_chi: h.can_chi,
        time_range: h.time_range,
        spirit: h.spirit_name,
        period_label: periodLabel,
        is_daytime: isDaytime,
        clashes_owner: clashesHourOwner,
        _sort: periodPriority + harmonyBonus,
      };
    })
    .sort((a, b) => (b._sort - a._sort) || (a.chi_index - b.chi_index))
    .map(({ _sort, ...rest }) => rest);

  return {
    solar_date: cal.solar_date,
    weekday_vi: cal.weekday_vi,
    lunar_date: {
      day: cal.lunar.day,
      month: cal.lunar.month,
      year: cal.lunar.year,
      is_leap: cal.lunar.is_leap,
      display: `${pad2(cal.lunar.day)}/${pad2(cal.lunar.month)}/${cal.lunar.year}${cal.lunar.is_leap ? ' (Nhuận)' : ''}`,
    },
    can_chi: {
      day: cal.day_can_chi,
      month: cal.month_can_chi,
      year: cal.year_can_chi,
    },
    solar_term: cal.solar_term,
    is_solar_term_transition: cal.is_solar_term_transition,
    star_28: { name: star.name, full_name: star.full_name, nature: star.nature },
    truc_12: { name: truc.name, nature: truc.nature },
    spirit: { name: cal.spirit_name, is_hoang_dao: cal.is_hoang_dao },
    is_base_day: isBaseDay,
    good_stars: goodStars,
    bad_stars: badStars,
    taboos: matchedTaboos,
    has_major_taboo: hasMajorTaboo,
    clashes_with_owner: clashesWithOwner,
    owner_compatibility: ownerCompat,
    directions: {
      hy_than: cal.hy_than,
      tai_than: cal.tai_than,
      hac_than: cal.hac_than,
    },
    clashing_age: cal.clashing_can_chi,
    hoang_dao_hours: hoangDaoHours,
    score: finalScore,
    tier,
    tier_code: tierCode,
    breakdown,
  };
}

function buildBaseWeightMap(affair) {
  const map = new Map();
  for (const [sexId, weight, note] of affair.base_days || []) {
    map.set(sexId, [weight, note]);
  }
  return map;
}

function suggestOpeningPartnerAges(dayChiIdx, dayElement, owner, referenceYear, knowledge) {
  const candidates = [];
  for (let by = referenceYear - 60; by < referenceYear - 21; by++) {
    const cand = buildAstroProfile(by, 6, 1, 'male', knowledge);
    const [dCode, dDelta, dLabel] = evaluateChiRelation(cand.chi_idx, dayChiIdx);
    if (dCode === 'luc_xung' || dCode === 'luc_hai') continue;
    const dEl = evaluateElementRelation(cand.element, dayElement);
    if (dEl === 'tuong_khac') continue;

    let score = 5.0 + dDelta + (dEl === 'tuong_sinh' ? 1.0 : 0.3);
    const reasons = [];
    if (dCode === 'luc_hop' || dCode === 'tam_hop') {
      reasons.push(`Tuổi ${cand.can_chi_year} ${dLabel} với ngày`);
    }
    if (dEl === 'tuong_sinh') {
      reasons.push(`Mệnh ${cand.element} tương sinh với ngày (${dayElement})`);
    }

    if (owner) {
      const [oCode, oDelta, oLabel] = evaluateChiRelation(cand.chi_idx, owner.chi_idx);
      if (oCode === 'luc_xung') continue;
      const oEl = evaluateElementRelation(cand.element, owner.element);
      if (oEl === 'tuong_khac') continue;
      score += oDelta + (oEl === 'tuong_sinh' ? 1.0 : 0.2);
      if (oCode === 'luc_hop' || oCode === 'tam_hop') {
        reasons.push(`${oLabel} với gia chủ`);
      }
      if (oEl === 'tuong_sinh') {
        reasons.push(`Hỗ trợ mệnh gia chủ (${owner.element})`);
      }
    }

    if (reasons.length === 0) {
      reasons.push(`Bình hòa Can Chi & Ngũ hành (${cand.nap_am})`);
    }

    candidates.push({
      birth_year: by,
      can_chi: cand.can_chi_year,
      con_giap: cand.con_giap,
      nap_am: cand.nap_am,
      element: cand.element,
      score: Math.round(score * 100) / 100,
      reasons,
    });
  }

  candidates.sort((a, b) => (b.score - a.score) || (b.birth_year - a.birth_year));
  const unique = [];
  const seenChi = new Set();
  for (const item of candidates) {
    if (!seenChi.has(item.can_chi)) {
      unique.push(item);
      seenChi.add(item.can_chi);
    }
    if (unique.length >= 5) break;
  }
  return unique;
}

function buildActionPlanSync(targetDateIso, affairId, birthYear, gender, knowledge) {
  const affair = knowledge._affairsByOrder.get(Number(affairId));
  if (!affair) throw new Error(`Không tìm thấy vụ việc số ${affairId}.`);

  const baseWeights = buildBaseWeightMap(affair);
  const owner = birthYear ? buildAstroProfile(Number(birthYear), 6, 1, gender, knowledge) : null;
  const { y, m, d } = parseIsoDate(targetDateIso);
  const cal = getDayCalendarInfo(y, m, d);
  const dayEval = scoreSingleDay(cal, affair, baseWeights, knowledge, owner);

  const optimalHours = cal.hours
    .filter((h) => h.is_hoang_dao)
    .map((h) => {
      const [periodLabel, isDaytime, daytimeBonus] = HOUR_PERIOD_META[h.chi_index];
      let clashesOwner = false;
      let ownerNote = 'Giờ Hoàng Đạo cát lành';
      let rankBonus = 0.0;
      if (owner) {
        const [chiCode, , chiLabel] = evaluateChiRelation(h.chi_index, owner.chi_idx);
        if (chiCode === 'luc_xung') {
          clashesOwner = true;
          ownerNote = `Xung tuổi gia chủ (${chiLabel}) — nên tránh`;
          rankBonus = -10.0;
        } else if (chiCode === 'luc_hop' || chiCode === 'tam_hop') {
          ownerNote = `Rất hợp tuổi gia chủ (${chiLabel})`;
          rankBonus = 2.0;
        }
      }
      if (!clashesOwner && (h.chi_index === 0 || h.chi_index === 1 || h.chi_index === 2 || h.chi_index === 11)) {
        ownerNote = `${ownerNote} · Giờ đêm (ít dùng hành lễ)`;
      }
      return {
        chi_index: h.chi_index,
        chi_name: h.chi_name,
        can_chi: h.can_chi,
        time_range: h.time_range,
        spirit_name: h.spirit_name,
        period_label: periodLabel,
        is_daytime: isDaytime,
        clashes_owner: clashesOwner,
        note: ownerNote,
        is_top_recommended: false,
        _sort: rankBonus + daytimeBonus,
      };
    })
    .sort((a, b) => (b._sort - a._sort) || (a.chi_index - b.chi_index));

  let topCount = 0;
  for (const item of optimalHours) {
    delete item._sort;
    if (!item.clashes_owner && topCount < 3) {
      item.is_top_recommended = true;
      topCount += 1;
    }
  }

  const directions = {
    hy_than: cal.hy_than,
    tai_than: cal.tai_than,
    hac_than: cal.hac_than,
    owner_bat_trach_good: owner ? owner.good_directions : [],
    owner_bat_trach_bad: owner ? owner.bad_directions : [],
    synergy_directions: [],
  };
  if (owner) {
    const goodDirNames = new Set(owner.good_directions.map((item) => item.direction));
    if (goodDirNames.has(cal.hy_than)) {
      directions.synergy_directions.push(`Hướng ${cal.hy_than} (Hỷ Thần trùng hướng tốt Bát Trạch)`);
    }
    if (goodDirNames.has(cal.tai_than) && cal.tai_than !== cal.hy_than) {
      directions.synergy_directions.push(`Hướng ${cal.tai_than} (Tài Thần trùng hướng tốt Bát Trạch)`);
    }
  }

  const [, exactDayElement] = knowledge.nap_am_30[Math.floor(cal.sexagenary_index / 2)];
  const partnerAges = suggestOpeningPartnerAges(cal.day_chi_idx, exactDayElement, owner, y, knowledge);
  const ritual = knowledge.ritual_guides[affair.ritual_group_code];
  const ritualPayload = ritual
    ? {
      title: ritual.title,
      offerings_checklist: ritual.offerings_checklist,
      prayer_text: ritual.prayer_text,
      execution_tips: ritual.execution_tips,
    }
    : {
      title: 'Nghi lễ chuẩn bị',
      offerings_checklist: [],
      prayer_text: '',
      execution_tips: [],
    };

  return {
    affair: {
      order_index: affair.order_index,
      classic_name: affair.classic_name,
      modern_name: affair.modern_name,
      category: affair.category_name,
      caution_notes: affair.caution_notes,
    },
    day_evaluation: dayEval,
    optimal_hours: optimalHours,
    directions,
    suggested_partner_ages: partnerAges,
    ritual_guide: ritualPayload,
    _cal: cal,
  };
}

export function generateIcsContent(actionPlan) {
  const dayEval = actionPlan.day_evaluation;
  const affair = actionPlan.affair;
  const { y, m, d } = parseIsoDate(dayEval.solar_date);

  const topHours = actionPlan.optimal_hours.filter((h) => h.is_top_recommended);
  const chosenHour = topHours[0] || actionPlan.optimal_hours[0];
  const [startStr, endStr] = chosenHour.time_range.split('–');
  const [sh, sm] = startStr.split(':').map(Number);
  const [eh, em] = endStr.split(':').map(Number);

  const startStamp = `${y}${pad2(m)}${pad2(d)}T${pad2(sh)}${pad2(sm)}00`;
  let endStamp;
  if (sh === 23) {
    const dt = new Date(Date.UTC(y, m - 1, d, 23, 0) + 2 * 3600 * 1000);
    endStamp = `${dt.getUTCFullYear()}${pad2(dt.getUTCMonth() + 1)}${pad2(dt.getUTCDate())}T${pad2(dt.getUTCHours())}${pad2(dt.getUTCMinutes())}00`;
  } else {
    endStamp = `${y}${pad2(m)}${pad2(d)}T${pad2(eh)}${pad2(em)}00`;
  }

  const hoursSummary = topHours.map((h) => `${h.chi_name} (${h.time_range})`).join(', ');
  const offerings = (actionPlan.ritual_guide.offerings_checklist || [])
    .map((o) => `${o.item} (${o.quantity})`)
    .join('; ');
  const descLines = [
    `Đại sự: ${affair.modern_name} (Vụ số ${affair.order_index} - ${affair.classic_name})`,
    `Âm lịch: ${dayEval.lunar_date.display} - Ngày ${dayEval.can_chi.day}`,
    `Điểm Trạch Cát: ${dayEval.score}/10 (${dayEval.tier})`,
    `Giờ Hoàng Đạo tối ưu: ${hoursSummary}`,
    `Hướng Hỷ Thần: ${actionPlan.directions.hy_than} | Tài Thần: ${actionPlan.directions.tai_than} | Tránh Hạc Thần: ${actionPlan.directions.hac_than}`,
    `Lễ vật gợi ý: ${offerings}`,
  ];
  const descriptionEscaped = descLines.join('\\n');
  const summary = `[Trạch Cát ${dayEval.score}/10] ${affair.modern_name}`;
  const uid = `ngochap-${affair.order_index}-${dayEval.solar_date}@trachcat.local`;

  const now = new Date();
  const stamp = `${now.getUTCFullYear()}${pad2(now.getUTCMonth() + 1)}${pad2(now.getUTCDate())}T${pad2(now.getUTCHours())}${pad2(now.getUTCMinutes())}${pad2(now.getUTCSeconds())}Z`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Ngoc Hap Trach Cat//Static 1.0//VI',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${stamp}`,
    `DTSTART;TZID=Asia/Ho_Chi_Minh:${startStamp}`,
    `DTEND;TZID=Asia/Ho_Chi_Minh:${endStamp}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${descriptionEscaped}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return `${lines.join('\r\n')}\r\n`;
}

// ---------- localStorage Persistence Helpers ----------

function readLocalJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_) {
    return fallback;
  }
}

function writeLocalJson(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function hydrateProfileRecord(raw, knowledge) {
  const astro = buildAstroProfile(
    Number(raw.birth_year),
    Number(raw.birth_month || 6),
    Number(raw.birth_day || 1),
    raw.gender || 'male',
    knowledge
  );
  return {
    id: raw.id,
    full_name: raw.full_name,
    birth_year: Number(raw.birth_year),
    birth_month: Number(raw.birth_month || 6),
    birth_day: Number(raw.birth_day || 1),
    gender: astro.gender,
    lunar_birth_year: astro.lunar_birth_year,
    can_chi_year: astro.can_chi_year,
    nap_am: astro.nap_am,
    element: astro.element,
    cung_phi: astro.cung_phi,
    menh_quai: astro.menh_quai,
    is_default: Boolean(raw.is_default),
    good_directions: astro.good_directions,
    bad_directions: astro.bad_directions,
  };
}

function loadRawProfiles() {
  let rows = readLocalJson(PROFILES_KEY, null);
  if (!Array.isArray(rows) || rows.length === 0) {
    rows = [
      {
        id: 1,
        full_name: 'Gia chủ',
        birth_year: 1991,
        birth_month: 6,
        birth_day: 1,
        gender: 'male',
        is_default: true,
      },
    ];
    writeLocalJson(PROFILES_KEY, rows);
  }
  return rows;
}

// ---------- Public Static API (1-to-1 Drop-In Parity with FastAPI Endpoints) ----------

export const staticEngine = {
  async getCategories() {
    const k = await loadKnowledge();
    return k.categories;
  },

  async getAffairs(params = {}) {
    const k = await loadKnowledge();
    let list = k.affairs;
    if (params.common_only) {
      list = list.filter((a) => a.is_common);
    }
    if (params.category_code) {
      list = list.filter((a) => a.category_code === params.category_code);
    }
    if (params.q && params.q.trim()) {
      const q = params.q.trim().toLowerCase();
      list = list.filter(
        (a) =>
          a.classic_name.toLowerCase().includes(q)
          || a.modern_name.toLowerCase().includes(q)
          || a.keywords.toLowerCase().includes(q)
      );
    }
    return list.map(({ base_days, description, ritual_group_code, ...rest }) => rest);
  },

  async getCalendarToday({ targetDate, birthYear, gender = 'male', affairId = 46 }) {
    const k = await loadKnowledge();
    const targetIso = targetDate || todayLocalIso();
    const plan = buildActionPlanSync(targetIso, affairId || 46, birthYear, gender, k);
    const { _cal, ...cleanPlan } = plan;
    return {
      day_evaluation: cleanPlan.day_evaluation,
      optimal_hours: cleanPlan.optimal_hours,
      directions: cleanPlan.directions,
      all_hours: _cal.hours.map((h) => ({
        chi_name: h.chi_name,
        can_chi: h.can_chi,
        time_range: h.time_range,
        spirit_name: h.spirit_name,
        is_hoang_dao: h.is_hoang_dao,
      })),
    };
  },

  async getMonthHeatmap({ year, month, affairId = 46, birthYear, gender = 'male' }) {
    const k = await loadKnowledge();
    const y = Number(year);
    const m = Number(month);
    const affair = k._affairsByOrder.get(Number(affairId || 46));
    if (!affair) throw new Error(`Không tìm thấy vụ việc số ${affairId}.`);

    const startIso = formatIsoTuple(y, m, 1);
    const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const endIso = formatIsoTuple(y, m, lastDay);

    const baseWeights = buildBaseWeightMap(affair);
    const owner = birthYear ? buildAstroProfile(Number(birthYear), 6, 1, gender, k) : null;

    const days = iterDateTuples(startIso, endIso).map((dt) => {
      const cal = getDayCalendarInfo(dt.y, dt.m, dt.d);
      const scored = scoreSingleDay(cal, affair, baseWeights, k, owner);
      return {
        solar_date: scored.solar_date,
        solar_day: dt.d,
        weekday_index: cal.weekday_index,
        lunar_day: cal.lunar.day,
        lunar_month: cal.lunar.month,
        lunar_is_leap: cal.lunar.is_leap,
        day_can_chi: cal.day_can_chi,
        is_hoang_dao: cal.is_hoang_dao,
        solar_term: cal.is_solar_term_transition ? cal.solar_term : null,
        score: scored.score,
        tier: scored.tier,
        tier_code: scored.tier_code,
        has_major_taboo: scored.has_major_taboo,
        clashes_with_owner: scored.clashes_with_owner,
      };
    });

    return {
      year: y,
      month: m,
      affair_id: affair.order_index,
      affair_name: affair.modern_name,
      days,
    };
  },

  async searchDays(payload) {
    const {
      affair_id,
      start_date,
      end_date,
      birth_year = null,
      gender = 'male',
      hide_taboo = true,
      limit = 30,
    } = payload;
    const diffDays = daysBetweenIso(start_date, end_date);
    if (diffDays < 0) {
      throw new Error('Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.');
    }
    if (diffDays > 180) {
      throw new Error('Khoảng tìm kiếm tối đa 180 ngày mỗi lần tra cứu.');
    }

    const k = await loadKnowledge();
    const affair = k._affairsByOrder.get(Number(affair_id));
    if (!affair) throw new Error(`Không tìm thấy vụ việc số ${affair_id} trong 83 vụ Ngọc Hạp.`);

    const baseWeights = buildBaseWeightMap(affair);
    const owner = birth_year ? buildAstroProfile(Number(birth_year), 6, 1, gender, k) : null;

    const results = [];
    let filteredOutCount = 0;
    for (const dt of iterDateTuples(start_date, end_date)) {
      const cal = getDayCalendarInfo(dt.y, dt.m, dt.d);
      const scored = scoreSingleDay(cal, affair, baseWeights, k, owner);
      if (hide_taboo && (scored.has_major_taboo || scored.clashes_with_owner)) {
        filteredOutCount += 1;
        continue;
      }
      results.push(scored);
    }

    results.sort(
      (a, b) =>
        (b.score - a.score)
        || ((a.is_base_day === b.is_base_day) ? 0 : (a.is_base_day ? -1 : 1))
        || a.solar_date.localeCompare(b.solar_date)
    );

    return {
      affair: {
        order_index: affair.order_index,
        classic_name: affair.classic_name,
        modern_name: affair.modern_name,
        category: affair.category_name,
        caution_notes: affair.caution_notes,
      },
      owner_profile: owner
        ? {
          birth_year: owner.solar_birth_year,
          can_chi_year: owner.can_chi_year,
          nap_am: owner.nap_am,
          element: owner.element,
          cung_phi: owner.cung_phi,
        }
        : null,
      range: { start_date, end_date },
      total_candidates: results.length,
      filtered_taboo_count: filteredOutCount,
      days: results.slice(0, limit),
    };
  },

  async compareDates(payload) {
    const { affair_id, dates, birth_year = null, gender = 'male' } = payload;
    const k = await loadKnowledge();
    const affair = k._affairsByOrder.get(Number(affair_id));
    if (!affair) throw new Error(`Không tìm thấy vụ việc số ${affair_id}.`);

    const baseWeights = buildBaseWeightMap(affair);
    const owner = birth_year ? buildAstroProfile(Number(birth_year), 6, 1, gender, k) : null;

    const comparisons = dates.map((iso) => {
      const { y, m, d } = parseIsoDate(iso);
      const cal = getDayCalendarInfo(y, m, d);
      const scored = scoreSingleDay(cal, affair, baseWeights, k, owner);
      scored.is_weekend = cal.weekday_index >= 5;
      return scored;
    });

    let best = null;
    for (const c of comparisons) {
      if (!best || c.score > best.score) best = c;
    }

    return {
      affair: {
        order_index: affair.order_index,
        classic_name: affair.classic_name,
        modern_name: affair.modern_name,
      },
      recommended_best_date: best ? best.solar_date : null,
      comparisons,
    };
  },

  async getActionPlan({ targetDate, affairId, birthYear, gender = 'male' }) {
    const k = await loadKnowledge();
    const { _cal, ...plan } = buildActionPlanSync(targetDate, affairId, birthYear, gender, k);
    return plan;
  },

  async precheckHouseBuilding(payload) {
    const {
      birth_year,
      target_year,
      gender = 'male',
      birth_month = 6,
      birth_day = 1,
    } = payload;
    const k = await loadKnowledge();
    const bYear = Number(birth_year);
    const tYear = Number(target_year);
    const owner = buildAstroProfile(bYear, Number(birth_month), Number(birth_day), gender, k);
    const ageMu = tYear - owner.lunar_birth_year + 1;
    const [targetCanIdx, targetChiIdx] = getYearCanChiIndices(tYear);
    const targetCanChi = `${CAN[targetCanIdx]} ${CHI[targetChiIdx]}`;

    const tamTai = checkTamTai(owner.chi_idx, targetChiIdx);
    const kimLau = checkKimLau(ageMu);
    const hoangOc = checkHoangOc(ageMu);
    const violatedCount = Number(tamTai.violated) + Number(kimLau.violated) + Number(hoangOc.violated);
    const isGood = violatedCount === 0;

    let verdict;
    let recommendation;
    if (isGood) {
      verdict = 'Đại Cát — Tuổi đẹp làm nhà';
      recommendation = 'Gia chủ không phạm cả Tam Tai, Kim Lâu và Hoang Ốc trong năm này; có thể tự đứng tên động thổ.';
    } else if (violatedCount === 1 && !hoangOc.violated && !kimLau.violated) {
      verdict = 'Cân nhắc — Phạm nhẹ Tam Tai';
      recommendation = 'Chỉ phạm Tam Tai, vẫn nên mượn tuổi người thân hợp mệnh để đứng lễ động thổ cho trọn vẹn an tâm.';
    } else {
      verdict = 'Nên Mượn Tuổi hoặc Dời Năm';
      recommendation = 'Gia chủ phạm hạn nặng trong năm dự kiến. Khuyến nghị chọn năm đẹp gần nhất hoặc thực hiện nghi thức Mượn Tuổi động thổ.';
    }

    const nextGoodYears = [];
    for (let y = tYear; y < tYear + 25; y++) {
      const [yCan, yChi] = getYearCanChiIndices(y);
      const yAge = y - owner.lunar_birth_year + 1;
      if (yAge < 18) continue;
      const tt = checkTamTai(owner.chi_idx, yChi);
      const kl = checkKimLau(yAge);
      const ho = checkHoangOc(yAge);
      if (!tt.violated && !kl.violated && !ho.violated) {
        nextGoodYears.push({
          year: y,
          can_chi: `${CAN[yCan]} ${CHI[yChi]}`,
          age_mu: yAge,
          hoang_oc_palace: ho.palace_name,
        });
      }
      if (nextGoodYears.length >= 3) break;
    }

    const candidates = [];
    for (let candBirth = tYear - 67; candBirth < tYear - 23; candBirth++) {
      const cand = buildAstroProfile(candBirth, 6, 1, 'male', k);
      const cAge = tYear - cand.lunar_birth_year + 1;
      const tt = checkTamTai(cand.chi_idx, targetChiIdx);
      const kl = checkKimLau(cAge);
      const ho = checkHoangOc(cAge);
      if (tt.violated || kl.violated || ho.violated) continue;

      const [chiCode, chiDelta, chiLabel] = evaluateChiRelation(cand.chi_idx, owner.chi_idx);
      if (chiCode === 'luc_xung') continue;
      const elRel = evaluateElementRelation(cand.element, owner.element);
      if (elRel === 'tuong_khac') continue;

      let rankScore = 5.0 + chiDelta + (elRel === 'tuong_sinh' ? 1.5 : 0.5);
      if (ho.palace_name === 'Nhất Cát' || ho.palace_name === 'Tứ Tấn Tài') {
        rankScore += 0.5;
      }
      const reasons = [`Đắc cung ${ho.palace_name}`];
      if (chiCode === 'luc_hop' || chiCode === 'tam_hop') {
        reasons.push(chiLabel);
      }
      if (elRel === 'tuong_sinh') {
        reasons.push(`Mệnh ${cand.element} tương sinh gia chủ (${owner.element})`);
      } else if (elRel === 'binh_hoa') {
        reasons.push(`Mệnh ${cand.element} bình hòa với gia chủ`);
      }

      candidates.push({
        birth_year: candBirth,
        can_chi: cand.can_chi_year,
        age_mu: cAge,
        nap_am: cand.nap_am,
        element: cand.element,
        hoang_oc_palace: ho.palace_name,
        compatibility_score: Math.round(rankScore * 100) / 100,
        reasons,
      });
    }

    candidates.sort(
      (a, b) =>
        (b.compatibility_score - a.compatibility_score)
        || (Math.abs(a.age_mu - 42) - Math.abs(b.age_mu - 42))
    );

    return {
      owner: {
        birth_year: bYear,
        lunar_birth_year: owner.lunar_birth_year,
        can_chi_year: owner.can_chi_year,
        nap_am: owner.nap_am,
        element: owner.element,
        cung_phi: owner.cung_phi,
        menh_quai: owner.menh_quai,
      },
      target_year: tYear,
      target_can_chi: targetCanChi,
      age_mu: ageMu,
      is_good_year: isGood,
      verdict,
      recommendation,
      checks: { tam_tai: tamTai, kim_lau: kimLau, hoang_oc: hoangOc },
      next_good_years: nextGoodYears,
      borrowed_ages_suggestions: candidates.slice(0, 6),
    };
  },

  async precheckCompatibility(payload) {
    const {
      person_a_year,
      person_a_gender = 'male',
      person_b_year,
      person_b_gender = 'female',
      purpose = 'marriage',
    } = payload;
    const k = await loadKnowledge();
    const pa = buildAstroProfile(Number(person_a_year), 6, 1, person_a_gender, k);
    const pb = buildAstroProfile(Number(person_b_year), 6, 1, person_b_gender, k);

    const elRel = evaluateElementRelation(pa.element, pb.element);
    let elScore;
    let elStatus;
    let elNote;
    if (elRel === 'tuong_sinh') {
      elScore = 3.0;
      elStatus = 'Tương Sinh (Đại Cát)';
      elNote = `${pa.nap_am} (${pa.element}) và ${pb.nap_am} (${pb.element}) tương sinh hỗ trợ nhau.`;
    } else if (elRel === 'binh_hoa') {
      elScore = 2.2;
      elStatus = 'Bình Hòa (Tốt)';
      elNote = `Hai mệnh ${pa.element} – ${pb.element} cân bằng, hòa hợp.`;
    } else {
      elScore = 0.8;
      elStatus = 'Tương Khắc (Cần hóa giải)';
      elNote = `Ngũ hành ${pa.element} và ${pb.element} khắc chế nhẹ, cần chọn ngày cưới/hợp tác trung hòa.`;
    }

    const canPair = pairKey(pa.can_idx, pb.can_idx);
    let canScore;
    let canStatus;
    let canNote;
    if (CAN_HOP_PAIRS.has(canPair)) {
      canScore = 2.0;
      canStatus = `Thiên Can Nhị Hợp (${CAN[pa.can_idx]} – ${CAN[pb.can_idx]})`;
      canNote = 'Thiên Can hóa hợp giúp đồng thuận tư tưởng, dễ chung chí hướng.';
    } else if (CAN_XUNG_PAIRS.has(canPair)) {
      canScore = 0.5;
      canStatus = `Thiên Can Xung (${CAN[pa.can_idx]} – ${CAN[pb.can_idx]})`;
      canNote = 'Hai Thiên Can có phần đối nghịch, cần nhường nhịn và phân định vai trò rõ ràng.';
    } else {
      canScore = 1.4;
      canStatus = `Thiên Can Bình Hòa (${CAN[pa.can_idx]} – ${CAN[pb.can_idx]})`;
      canNote = 'Hai Thiên Can không xung khắc, giữ thế ổn định trong giao tiếp và hợp tác.';
    }

    const [chiCode, , chiLabel] = evaluateChiRelation(pa.chi_idx, pb.chi_idx);
    let chiScore;
    let chiNote;
    if (chiCode === 'luc_hop' || chiCode === 'tam_hop') {
      chiScore = 2.5;
      chiNote = 'Con giáp tương hợp mạnh, hỗ trợ tốt về nhân duyên, gia đạo và quý nhân.';
    } else if (chiCode === 'binh') {
      chiScore = 1.6;
      chiNote = 'Địa Chi không phạm Lục Xung hay Lục Hại, nếp sinh hoạt tương đối hài hòa.';
    } else if (chiCode === 'luc_hai' || chiCode === 'tuong_hinh') {
      chiScore = 0.9;
      chiNote = 'Địa Chi có nét khắc nhẹ, nên chọn ngày Tam Hợp hoặc Thiên Đức để hóa giải khi hành lễ.';
    } else {
      chiScore = 0.3;
      chiNote = 'Địa Chi trực xung, cần chọn ngày Hoàng Đạo có cát tinh hòa giải (Thiên Đức, Nguyệt Đức).';
    }

    const sameGroup = EAST_GROUP_CUNG.has(pa.cung_phi) === EAST_GROUP_CUNG.has(pb.cung_phi);
    const cungScore = sameGroup ? 2.5 : 1.0;
    const cungStatus = sameGroup
      ? `Đồng ${pa.menh_quai} (${pa.cung_phi} & ${pb.cung_phi}) — Tốt`
      : `Khác nhóm Mệnh (${pa.cung_phi} vs ${pb.cung_phi}) — Trung bình`;
    const cungNote = sameGroup
      ? `Cùng thuộc ${pa.menh_quai}, thuận lợi khi chọn chung hướng nhà, hướng bàn làm việc.`
      : 'Khác Đông/Tây Tứ Mệnh, có thể cân bằng bằng cách bố trí hướng bếp theo người phối ngẫu.';

    const total = roundHalfToEven1(Math.min(10.0, elScore + canScore + chiScore + cungScore));
    let verdict;
    if (total >= 8.0) verdict = 'Đại Cát — Rất tương hợp';
    else if (total >= 6.5) verdict = 'Thượng Cát — Tương hợp tốt';
    else if (total >= 5.0) verdict = 'Trung Bình — Có thể tiến hành khi chọn ngày đẹp';
    else verdict = 'Cần Chọn Ngày Cát Lợi Để Trung Hòa';

    return {
      purpose,
      person_a: {
        birth_year: Number(person_a_year),
        can_chi_year: pa.can_chi_year,
        nap_am: pa.nap_am,
        element: pa.element,
        cung_phi: pa.cung_phi,
        menh_quai: pa.menh_quai,
      },
      person_b: {
        birth_year: Number(person_b_year),
        can_chi_year: pb.can_chi_year,
        nap_am: pb.nap_am,
        element: pb.element,
        cung_phi: pb.cung_phi,
        menh_quai: pb.menh_quai,
      },
      total_score: total,
      verdict,
      layers: [
        { layer: 'Ngũ Hành Nạp Âm', score: elScore, max_score: 3.0, status: elStatus, detail: elNote },
        { layer: 'Thiên Can', score: canScore, max_score: 2.0, status: canStatus, detail: canNote },
        { layer: 'Địa Chi', score: chiScore, max_score: 2.5, status: chiLabel, detail: chiNote },
        { layer: 'Cung Phi Bát Trạch', score: cungScore, max_score: 2.5, status: cungStatus, detail: cungNote },
      ],
    };
  },

  async previewAstro({ birthYear, gender = 'male', birthMonth = 6, birthDay = 1 }) {
    const k = await loadKnowledge();
    const astro = buildAstroProfile(Number(birthYear), Number(birthMonth), Number(birthDay), gender, k);
    return {
      solar_birth_year: astro.solar_birth_year,
      lunar_birth_year: astro.lunar_birth_year,
      gender: astro.gender,
      can_chi_year: astro.can_chi_year,
      con_giap: astro.con_giap,
      nap_am: astro.nap_am,
      element: astro.element,
      cung_phi: astro.cung_phi,
      cung_phi_element: astro.cung_phi_element,
      menh_quai: astro.menh_quai,
      good_directions: astro.good_directions,
      bad_directions: astro.bad_directions,
    };
  },

  async getProfiles() {
    const k = await loadKnowledge();
    const rows = loadRawProfiles()
      .map((r) => hydrateProfileRecord(r, k))
      .sort((a, b) => (Number(b.is_default) - Number(a.is_default)) || (a.id - b.id));
    return rows;
  },

  async createProfile(payload) {
    const k = await loadKnowledge();
    const rows = loadRawProfiles();
    const nextId = rows.reduce((mx, r) => Math.max(mx, Number(r.id) || 0), 0) + 1;
    if (payload.is_default) {
      for (const r of rows) r.is_default = false;
    }
    const newRow = {
      id: nextId,
      full_name: String(payload.full_name || 'Thành viên').trim(),
      birth_year: Number(payload.birth_year),
      birth_month: Number(payload.birth_month || 6),
      birth_day: Number(payload.birth_day || 1),
      gender: payload.gender || 'male',
      is_default: Boolean(payload.is_default),
    };
    rows.push(newRow);
    writeLocalJson(PROFILES_KEY, rows);
    return hydrateProfileRecord(newRow, k);
  },

  async setDefaultProfile(profileId) {
    const id = Number(profileId);
    const rows = loadRawProfiles();
    const target = rows.find((r) => Number(r.id) === id);
    if (!target) throw new Error('Không tìm thấy hồ sơ bản mệnh.');
    for (const r of rows) {
      r.is_default = Number(r.id) === id;
    }
    writeLocalJson(PROFILES_KEY, rows);
    return { id: target.id, full_name: target.full_name, is_default: true };
  },

  async deleteProfile(profileId) {
    const id = Number(profileId);
    let rows = loadRawProfiles();
    const target = rows.find((r) => Number(r.id) === id);
    if (!target) throw new Error('Không tìm thấy hồ sơ bản mệnh.');
    const wasDefault = Boolean(target.is_default);
    rows = rows.filter((r) => Number(r.id) !== id);
    if (wasDefault && rows.length > 0) {
      rows.sort((a, b) => a.id - b.id);
      rows[0].is_default = true;
    }
    writeLocalJson(PROFILES_KEY, rows);

    const events = readLocalJson(EVENTS_KEY, []);
    let changed = false;
    for (const ev of events) {
      if (Number(ev.profile_id) === id) {
        ev.profile_id = null;
        changed = true;
      }
    }
    if (changed) writeLocalJson(EVENTS_KEY, events);
    return { deleted_id: id };
  },

  async getSavedEvents() {
    const rows = readLocalJson(EVENTS_KEY, []);
    return [...rows].sort(
      (a, b) => a.target_date.localeCompare(b.target_date) || (b.id - a.id)
    );
  },

  async createSavedEvent(payload) {
    const k = await loadKnowledge();
    const profiles = loadRawProfiles();
    const profile = payload.profile_id
      ? profiles.find((p) => Number(p.id) === Number(payload.profile_id))
      : null;
    const birthYear = profile ? profile.birth_year : null;
    const gender = profile ? profile.gender : 'male';
    const { _cal, ...plan } = buildActionPlanSync(
      payload.target_date,
      payload.affair_id,
      birthYear,
      gender,
      k
    );

    const events = readLocalJson(EVENTS_KEY, []);
    const nextId = events.reduce((mx, e) => Math.max(mx, Number(e.id) || 0), 0) + 1;
    const title = payload.title || `${plan.affair.modern_name} — ${payload.target_date}`;
    const newEv = {
      id: nextId,
      profile_id: profile ? profile.id : null,
      affair_id: plan.affair.order_index,
      target_date: payload.target_date,
      title,
      score: plan.day_evaluation.score,
      tier: plan.day_evaluation.tier,
      notes: payload.notes || '',
      action_plan_snapshot: plan,
    };
    events.push(newEv);
    writeLocalJson(EVENTS_KEY, events);
    return {
      id: newEv.id,
      profile_id: newEv.profile_id,
      affair_id: newEv.affair_id,
      title: newEv.title,
      target_date: newEv.target_date,
      score: newEv.score,
      tier: newEv.tier,
    };
  },

  async deleteSavedEvent(eventId) {
    const id = Number(eventId);
    const events = readLocalJson(EVENTS_KEY, []);
    const exists = events.some((e) => Number(e.id) === id);
    if (!exists) throw new Error('Không tìm thấy Phiếu Trạch Cát đã lưu.');
    writeLocalJson(EVENTS_KEY, events.filter((e) => Number(e.id) !== id));
    return { deleted_id: id };
  },
};
