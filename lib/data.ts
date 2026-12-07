// Club data — edit here for the real club.

export const PRICE = 40; // KWD per child, per 4-week period (12 classes)
export const CURRENCY = "KWD";
export const MAX_KIDS = 6;

export type Period = { id: string; start: string; end: string };
export type Season = {
  id: "winter" | "spring" | "summer";
  tone: string;
  start: string;
  end: string;
  status: "open" | "few" | "soon";
  opens?: string;
  periods: Period[];
};

export const SEASONS: Season[] = [
  {
    id: "winter", tone: "t-winter", start: "2026-12-06", end: "2027-02-25", status: "few",
    periods: [
      { id: "w1", start: "2026-12-06", end: "2027-01-01" },
      { id: "w2", start: "2027-01-03", end: "2027-01-28" },
      { id: "w3", start: "2027-01-31", end: "2027-02-25" },
    ],
  },
  { id: "spring", tone: "t-spring", start: "2027-03-07", end: "2027-05-27", status: "soon", opens: "2027-01-15", periods: [] },
  {
    id: "summer", tone: "t-summer", start: "2027-06-06", end: "2027-08-26", status: "open",
    periods: [
      { id: "u1", start: "2027-06-06", end: "2027-07-01" },
      { id: "u2", start: "2027-07-04", end: "2027-07-29" },
      { id: "u3", start: "2027-08-01", end: "2027-08-26" },
    ],
  },
];

export type ShiftId = "morning" | "afternoon" | "evening";
export type Shift = { id: ShiftId; from: string; to: string; days: "stt" | "mws" };

export const SHIFTS: Shift[] = [
  { id: "morning", from: "09:00", to: "10:00", days: "stt" },
  { id: "afternoon", from: "16:00", to: "17:00", days: "stt" },
  { id: "evening", from: "18:30", to: "19:30", days: "mws" },
];

// Spots left per period + shift (0 = full)
export const SPOTS: Record<string, Record<ShiftId, number>> = {
  w1: { morning: 0, afternoon: 0, evening: 0 },
  w2: { morning: 6, afternoon: 2, evening: 0 },
  w3: { morning: 9, afternoon: 7, evening: 4 },
  u1: { morning: 12, afternoon: 10, evening: 8 },
  u2: { morning: 12, afternoon: 12, evening: 9 },
  u3: { morning: 12, afternoon: 11, evening: 12 },
};

export type GroupId = "seahorse" | "turtle" | "dolphin" | "orca";
export const GROUPS: { id: GroupId; min: number; max: number; color: string }[] = [
  { id: "seahorse", min: 3, max: 5, color: "#2BB5D3" },
  { id: "turtle", min: 6, max: 8, color: "#3E9E7A" },
  { id: "dolphin", min: 9, max: 12, color: "#0B7A99" },
  { id: "orca", min: 13, max: 16, color: "#A4513F" },
];

export const LEADERS: { en: string; ar: string; g: GroupId; laps: number; all: number }[] = [
  { en: "Fatima A.", ar: "فاطمة ع.", g: "dolphin", laps: 142, all: 410 },
  { en: "Yousef K.", ar: "يوسف ك.", g: "orca", laps: 136, all: 432 },
  { en: "Noor H.", ar: "نور ح.", g: "turtle", laps: 118, all: 365 },
  { en: "Omar S.", ar: "عمر س.", g: "dolphin", laps: 104, all: 298 },
  { en: "Lulwa M.", ar: "لولوة م.", g: "seahorse", laps: 87, all: 240 },
];

export const FAQ_COUNT = 4;
export const KID_COLORS = ["#2BB5D3", "#A4513F", "#3E9E7A", "#C58B2A", "#0B7A99", "#7A5BA6"];

export const groupFor = (age: number) => GROUPS.find((g) => age >= g.min && age <= g.max);
export const firstOpenPeriod = (s: Season) => s.periods.find((p) => Object.values(SPOTS[p.id]).some((v) => v > 0));
export const periodFull = (id: string) => Object.values(SPOTS[id]).every((v) => v === 0);

export function pricing(n: number) {
  const sub = n * PRICE;
  const pct = n >= 3 ? 15 : n === 2 ? 10 : 0;
  const off = Math.round(sub * pct * 10) / 1000;
  return { n, sub, pct, off, total: +(sub - off).toFixed(3) };
}
