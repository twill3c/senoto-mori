import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { unstable_readConfig } from "wrangler";
import { SITE_URL } from "@/lib/jsonld";

// T-210 台: 配信先の設定(G-17)
//
// 公開アドレスは wrangler.jsonc(どこで配るか)と SITE_URL(og:image・sitemap・JSON-LD に
// 何と書くか)の二か所に人手で書かれている。片方だけ変えても、サイトは普通に表示される。
// 期待値の出所: SPEC §4.2。

const config = unstable_readConfig({ config: join(process.cwd(), "wrangler.jsonc") });

/** edge ランタイムの宣言。OpenNext の Cloudflare 版はこれを載せられない */
const EDGE = /export\s+const\s+runtime\s*=\s*["'](?:experimental-)?edge["']/;

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((e) => {
    const full = join(dir, e);
    if (statSync(full).isDirectory()) return sources(full);
    return /\.(ts|tsx|mdx)$/.test(e) ? [full] : [];
  });
}

describe("T-210: 配信先の設定", () => {
  it("独自ドメインと SITE_URL のホスト名が一致する", () => {
    const hosts = (config.routes ?? []).map((r) => (typeof r === "string" ? r : r.pattern));
    expect(hosts).toEqual([new URL(SITE_URL).host]);
  });

  it("T-210b: ISR の焼き直しが自分自身を呼び、キャッシュの置き場がある", () => {
    // どちらが欠けてもページは出るが、季節の表示がビルド日のまま止まる(F-08)
    const self = config.services?.find((s) => s.binding === "WORKER_SELF_REFERENCE");
    expect(self?.service).toBe(config.name);
    expect(config.kv_namespaces.map((k) => k.binding)).toContain("NEXT_INC_CACHE_KV");
  });
});

describe("T-211: edge ランタイムを宣言したルートが無い", () => {
  it("検査の型そのものが、悪い例を捕まえ、正当な例を撃たない", () => {
    expect(EDGE.test('export const runtime = "edge";')).toBe(true);
    expect(EDGE.test("export const runtime = 'experimental-edge'")).toBe(true);
    expect(EDGE.test('export const runtime = "nodejs";')).toBe(false);
  });

  it("src/app 以下に宣言が無い", () => {
    const files = sources(join(process.cwd(), "src", "app"));
    expect(files.some((f) => f.endsWith("route.tsx"))).toBe(true);
    expect(files.filter((f) => EDGE.test(readFileSync(f, "utf8")))).toEqual([]);
  });
});
