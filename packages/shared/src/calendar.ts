// Lịch âm ↔ dương. Front-end và worker đều cần — đặt ở shared.
//
// Sổ họ ghi "Tự Đức năm thứ 22, tháng Giêng, ngày 15". Chuỗi xử lý:
//   1. reignYearToSolar("Tự Đức", 22)  →  1869 (năm âm lịch)
//   2. lunarToSolar(1869, 1, 15)        →  Date(1869, 1, 25)
//
// Triển khai dùng `lunardate` (JS port của lunardate Python). Stub
// fallback dưới đây trả về null cho năm trước 1900 nếu chưa cài thư viện.

export interface LunarDate {
  year: number;
  month: number;
  day: number;
  isLeapMonth?: boolean;
}

export function lunarToSolar(lunar: LunarDate): Date | null {
  try {
    // Lazy import để không bắt buộc cài lunardate khi build shared
    const mod = require('lunardate') as {
      Lunar: new (y: number, m: number, d: number, leap?: boolean) => { toSolarDate(): Date };
    };
    const d = new mod.Lunar(
      lunar.year,
      lunar.month,
      lunar.day,
      lunar.isLeapMonth ?? false,
    ).toSolarDate();
    return d;
  } catch {
    return null;
  }
}

export function solarToLunar(solar: Date): LunarDate | null {
  try {
    const mod = require('lunardate') as {
      Solar: new (y: number, m: number, d: number) => {
        toLunarDate(): { year: number; month: number; day: number; isLeapMonth: boolean };
      };
    };
    const s = new mod.Solar(solar.getFullYear(), solar.getMonth() + 1, solar.getDate());
    const l = s.toLunarDate();
    return { year: l.year, month: l.month, day: l.day, isLeapMonth: l.isLeapMonth };
  } catch {
    return null;
  }
}
