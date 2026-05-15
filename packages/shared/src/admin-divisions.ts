/**
 * Đơn vị hành chính Việt Nam sau Nghị định 110/2025/NĐ-CP về sáp nhập
 * (`ART-HCQG-2025-110`).
 *
 * Đợt sáp nhập 2025 giảm số tỉnh và xã đáng kể. Sổ họ cũ ghi "phủ Hoài Đức,
 * tổng Thượng Phúc, xã Trung Văn" cần ánh xạ sang:
 *   - tỉnh "Hà Nội" (mã 01)
 *   - xã "Trung Văn" mới (mã do bộ Nội Vụ công bố)
 *
 * Bảng đầy đủ load lazy từ JSON ở runtime (xem `loadAdminDivisions`). Code
 * này định nghĩa kiểu, không nhúng dữ liệu để tránh phình bundle.
 */

export interface Province {
  code: string;       // "01"
  name: string;       // "Thành phố Hà Nội"
  shortName: string;  // "Hà Nội"
  region: 'BAC' | 'TRUNG' | 'NAM';
  mergedFromCodes?: string[]; // sau sáp nhập 2025
}

export interface Ward {
  code: string;
  name: string;
  provinceCode: string;
  oldDistrict?: string;       // phủ / huyện thời phong kiến (nếu biết)
  oldCommune?: string;         // xã / thôn cũ
}

export interface AdminDivisionsBundle {
  schemaVersion: string;
  effectiveDate: string;
  provinces: Province[];
  wards: Ward[];
}

/** Load bundle from API or static JSON. Implementations differ per host. */
export type LoadAdminDivisions = () => Promise<AdminDivisionsBundle>;
