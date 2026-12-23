/** Keep in sync with backend `api/experience.py` (Shamsi / Jalali new year). */

const EXPERIENCE_BASE_YEARS = 11;
const EXPERIENCE_ANCHOR_JALALI_YEAR = 1405;

function gregorianToJalali(gy: number, gm: number, gd: number): [number, number, number] {
  const gDM = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days =
    355666 +
    365 * gy +
    Math.floor((gy2 + 3) / 4) -
    Math.floor((gy2 + 99) / 100) +
    Math.floor((gy2 + 399) / 400) +
    gd +
    gDM[gm - 1];
  let jy = -1595 + 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  let jm: number;
  let jd: number;
  if (days < 186) {
    jm = 1 + Math.floor(days / 31);
    jd = 1 + (days % 31);
  } else {
    jm = 7 + Math.floor((days - 186) / 30);
    jd = 1 + ((days - 186) % 30);
  }
  return [jy, jm, jd];
}

export function currentJalaliYear(date = new Date()): number {
  const [jy] = gregorianToJalali(
    date.getFullYear(),
    date.getMonth() + 1,
    date.getDate(),
  );
  return jy;
}

export function yearsOfExperience(date = new Date()): number {
  const jalaliYear = currentJalaliYear(date);
  return Math.max(
    EXPERIENCE_BASE_YEARS,
    EXPERIENCE_BASE_YEARS + (jalaliYear - EXPERIENCE_ANCHOR_JALALI_YEAR),
  );
}