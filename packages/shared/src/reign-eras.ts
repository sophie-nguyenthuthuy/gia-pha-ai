/**
 * Niên hiệu (reign-era) → năm dương lịch.
 *
 * Sổ họ chép tay xưa luôn ghi theo niên hiệu vua, không theo dương lịch.
 * "Tự Đức năm thứ 22" = năm 1869. Bảng dưới đây liệt kê các niên hiệu
 * triều Nguyễn cùng năm khởi đầu (năm 1 trong niên hiệu).
 *
 * Đã đối chiếu với Đại Nam thực lục và Khâm định Việt sử thông giám
 * cương mục.
 */

export interface ReignEra {
  name: string;        // "Tự Đức"
  dynasty: string;     // "Nguyễn"
  startYear: number;   // 1848
  endYear: number;     // 1883
  notes?: string;
}

export const REIGN_ERAS: ReignEra[] = [
  { name: 'Gia Long',    dynasty: 'Nguyễn', startYear: 1802, endYear: 1820 },
  { name: 'Minh Mệnh',   dynasty: 'Nguyễn', startYear: 1820, endYear: 1841 },
  { name: 'Thiệu Trị',   dynasty: 'Nguyễn', startYear: 1841, endYear: 1848 },
  { name: 'Tự Đức',      dynasty: 'Nguyễn', startYear: 1848, endYear: 1883 },
  { name: 'Dục Đức',     dynasty: 'Nguyễn', startYear: 1883, endYear: 1883 },
  { name: 'Hiệp Hòa',    dynasty: 'Nguyễn', startYear: 1883, endYear: 1883 },
  { name: 'Kiến Phúc',   dynasty: 'Nguyễn', startYear: 1883, endYear: 1884 },
  { name: 'Hàm Nghi',    dynasty: 'Nguyễn', startYear: 1885, endYear: 1885 },
  { name: 'Đồng Khánh',  dynasty: 'Nguyễn', startYear: 1885, endYear: 1889 },
  { name: 'Thành Thái',  dynasty: 'Nguyễn', startYear: 1889, endYear: 1907 },
  { name: 'Duy Tân',     dynasty: 'Nguyễn', startYear: 1907, endYear: 1916 },
  { name: 'Khải Định',   dynasty: 'Nguyễn', startYear: 1916, endYear: 1925 },
  { name: 'Bảo Đại',     dynasty: 'Nguyễn', startYear: 1926, endYear: 1945 },
];

/** "Tự Đức năm thứ 22" → 1869. Returns null if reign unknown. */
export function reignYearToSolar(reign: string, yearInReign: number): number | null {
  const era = REIGN_ERAS.find((e) => e.name === reign);
  if (!era) return null;
  return era.startYear + yearInReign - 1;
}
