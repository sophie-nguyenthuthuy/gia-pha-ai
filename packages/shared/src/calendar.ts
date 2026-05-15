// Lịch âm ↔ dương. Front-end và worker đều cần — đặt ở shared.
//
// Sổ họ ghi "Tự Đức năm thứ 22, tháng Giêng, ngày 15". Chuỗi xử lý:
//   1. reignYearToSolar("Tự Đức", 22)  →  1869 (năm âm lịch)
//   2. lunarToSolar({year:1869,month:1,day:15})  →  Date(1869, 2, 25)
//
// Triển khai dùng `lunar-javascript` (HuiLin Yang). API:
//   Solar.fromYmd(y, m, d).getLunar()
//   Lunar.fromYmd(y, m, d).getSolar()
// Tháng nhuận biểu diễn bằng số âm (vd. month = -4 = tháng tư nhuận).
// Lazy-load qua try/catch để shared dùng được trong các env không bundle
// thư viện (vd. test runner cô lập).

export interface LunarDate {
  year: number;
  month: number;
  day: number;
  isLeapMonth?: boolean;
}

interface LunarLib {
  Lunar: {
    fromYmd(y: number, m: number, d: number): {
      getSolar(): { getYear(): number; getMonth(): number; getDay(): number };
    };
  };
  Solar: {
    fromYmd(y: number, m: number, d: number): {
      getLunar(): { getYear(): number; getMonth(): number; getDay(): number };
    };
  };
}

function loadLib(): LunarLib | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    return require('lunar-javascript') as LunarLib;
  } catch {
    return null;
  }
}

export function lunarToSolar(lunar: LunarDate): Date | null {
  const lib = loadLib();
  if (!lib) return null;
  try {
    const month = lunar.isLeapMonth ? -lunar.month : lunar.month;
    const s = lib.Lunar.fromYmd(lunar.year, month, lunar.day).getSolar();
    return new Date(s.getYear(), s.getMonth() - 1, s.getDay());
  } catch {
    return null;
  }
}

export function solarToLunar(solar: Date): LunarDate | null {
  const lib = loadLib();
  if (!lib) return null;
  try {
    const l = lib.Solar.fromYmd(
      solar.getFullYear(),
      solar.getMonth() + 1,
      solar.getDate(),
    ).getLunar();
    const m = l.getMonth();
    return {
      year: l.getYear(),
      month: Math.abs(m),
      day: l.getDay(),
      isLeapMonth: m < 0,
    };
  } catch {
    return null;
  }
}
