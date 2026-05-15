/**
 * Vietnamese name decomposition.
 *
 * Most genealogy tools treat a Vietnamese name as `(surname, givenName)`. That
 * loses the two pieces of middle-name information that gia phả actually rely
 * on:
 *
 *   1. `lineageMid` — chỉ chi nhánh. "Phúc" in "Nguyễn Phúc <…>" marks the
 *      Nguyễn Phúc branch of Huế. Two Nguyễn Văn families and two Nguyễn Phúc
 *      families are NOT the same clan even though they share the surname.
 *
 *   2. `generationalMid` — chữ đệm theo đời, often dictated by a generational
 *      poem (đế hệ thi, phiên hệ thi). E.g. Nguyễn Phúc dynasty used the
 *      poem "Miên Hồng Ưng Bửu Vĩnh Bảo Quý Định …" — each son in the same
 *      generation shares one character. This is the strongest within-clan
 *      grouping signal a matcher has.
 *
 * Heuristic decomposition for `decomposeName(full, clanHints)`:
 *
 *   - Split on whitespace.
 *   - First token is `surname`.
 *   - If clanHints.lineageMidTokens contains the next token, it is
 *     `lineageMid`; else nothing.
 *   - If clanHints.generationalPoem contains the next token, it is
 *     `generationalMid`; else if there are ≥2 remaining tokens, the
 *     second-to-last is treated as `generationalMid` (Vietnamese convention).
 *   - The remaining tokens are `givenName`.
 */

export interface ClanHints {
  lineageMidTokens?: string[];
  generationalPoem?: string[];
}

export interface DecomposedName {
  surname: string;
  lineageMid: string | null;
  generationalMid: string | null;
  givenName: string;
}

export function decomposeName(full: string, clanHints: ClanHints = {}): DecomposedName {
  const tokens = full.trim().split(/\s+/);
  if (tokens.length === 0) {
    return { surname: '', lineageMid: null, generationalMid: null, givenName: '' };
  }
  const surname = tokens[0]!;
  let rest = tokens.slice(1);

  let lineageMid: string | null = null;
  if (rest.length > 1 && clanHints.lineageMidTokens?.includes(rest[0]!)) {
    lineageMid = rest[0]!;
    rest = rest.slice(1);
  }

  let generationalMid: string | null = null;
  if (rest.length > 1) {
    if (clanHints.generationalPoem?.includes(rest[0]!)) {
      generationalMid = rest[0]!;
      rest = rest.slice(1);
    } else if (rest.length >= 2) {
      generationalMid = rest[0]!;
      rest = rest.slice(1);
    }
  }

  return {
    surname,
    lineageMid,
    generationalMid,
    givenName: rest.join(' ') || '',
  };
}

export function fullNameNormalized(parts: Partial<DecomposedName>): string {
  return [parts.surname, parts.lineageMid, parts.generationalMid, parts.givenName]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd');
}
