/**
 * 検索結果に出る題名と紹介文(F-13)。
 *
 * 検索結果だけを見た人が、実在のキャンプ場と思い込んで予約しようとしないよう、
 * どのページの題名と紹介文にも架空だと書く。画面に出す一文(lede)は変えない。
 */
export const SITE_TITLE = {
  default: "瀬音の杜（架空のキャンプ場のサイトの見本）",
  template: "%s — 瀬音の杜（架空のキャンプ場）",
} as const;

const LEAD = "架空のキャンプ場「瀬音の杜」のサイトの見本です。実在しません。";

/** 紹介文。もとの文がすでに架空と名乗っていれば、重ねて付けない */
export function metaDescription(lede?: string): string {
  if (!lede) return LEAD;
  return lede.includes("架空の") ? lede : `${LEAD}${lede}`;
}
