import { describe, expect, it } from "vitest";
import { metaDescription, SITE_TITLE } from "@/lib/meta";
import { ROUTES } from "@/lib/routes";

// T-163: 検索結果の題名と紹介文(F-13)
// 期待値の出所: SPEC F-13。検索結果だけを見た人が、実在のキャンプ場と思い込まないこと。
// 全ページの出荷 HTML は scripts/verify-output.mjs が見る。ここは組み立ての規則だけを見る。
describe("T-163: 検索結果に架空と出る", () => {
  it("題名の既定と型に架空が入る", () => {
    expect(SITE_TITLE.default).toContain("架空の");
    expect(SITE_TITLE.template).toContain("架空の");
    expect(SITE_TITLE.template).toContain("%s");
  });

  it("全ルートの紹介文に架空が入り、もとの一文も残る", () => {
    expect(ROUTES.length).toBeGreaterThan(0);
    for (const r of ROUTES) {
      expect(metaDescription(r.lede), r.path).toContain("架空の");
      expect(metaDescription(r.lede), r.path).toContain(r.lede);
    }
  });

  it("すでに架空と書いてある文には重ねて付けない", () => {
    expect(metaDescription("架空のキャンプ場です。")).toBe("架空のキャンプ場です。");
  });

  it("文が無いときも架空と名乗る", () => {
    expect(metaDescription(undefined)).toContain("架空の");
  });
});
