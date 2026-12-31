/*
 * 第三方规则集校验
 *
 * 这些规则不是本仓库通过 HAR 抓包自证的 App 规则，所以不走 test-evidence。
 * 本套件保证的是另一组边界：
 *   - 来源、规则指纹、条数、许可齐全；
 *   - 原始快照、独立片段、聚合片段逐行一致，且保持上游顺序；
 *   - host-suffix 类型在构建/解析链路中不丢失、不被改写成 host。
 */

const fs = require("fs");
const path = require("path");
const t = require("./lib/harness");

const { ROOT, FILES, loadApps } = require("../src/manifest");
const { loadRuleSets } = require("../src/rulesets");
const { parseSnippet } = require("../src/lib/parse");

const apps = loadApps();
const rulesets = loadRuleSets();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

t.section("1. 第三方快照必须带完整来源元数据与许可");

for (const rs of rulesets) {
  t.check(`${rs.id} 有来源地址`, /^https:\/\/github\.com\//.test(rs.sourceUrl), rs.sourceUrl);
  t.check(`${rs.id} 有 16 位规则指纹`, /^[0-9a-f]{16}$/.test(rs.fingerprint), rs.fingerprint);
  t.check(`${rs.id} 声明条数 = 实际规则数`, rs.declaredCount === rs.rules.length, `${rs.declaredCount} vs ${rs.rules.length}`);
  t.check(`${rs.id} 有许可文件`, fs.existsSync(path.join(ROOT, rs.licensePath)), rs.licensePath);
  const license = fs.readFileSync(path.join(ROOT, rs.licensePath), "utf8");
  t.check(`${rs.id} 许可文件为 MIT`, rs.license === "MIT" && license.includes("MIT License"));
  t.check(`${rs.id} 源文件不含 CRLF`, !read(rs.path).includes("\r\n"));
  t.check(`${rs.id} 规则非空`, rs.rules.length > 0);
  t.check(`${rs.id} 规则无重复域名`, new Set(rs.rules.map((r) => r.host)).size === rs.rules.length);
}

t.section("2. Home DNS Adblock 快照身份核对");

{
  const rs = rulesets.find((r) => r.id === "home-dns-adblock");
  t.check("存在 home-dns-adblock 规则集", !!rs);
  if (rs) {
    t.check("规则数为 75", rs.rules.length === 75, `实际 ${rs.rules.length}`);
    t.check("规则指纹为 01f133d571f7cbb4", rs.fingerprint === "01f133d571f7cbb4", rs.fingerprint);
    t.check("全部规则类型为 host-suffix", rs.rules.every((r) => r.type === "host-suffix"));
    t.check("全部规则动作为 reject", rs.rules.every((r) => r.action === "reject"));
    t.check("含 DoH 规则 dns.alidns.com", rs.rules.some((r) => r.host === "dns.alidns.com"));
    t.check("含 DoH 规则 doh.pub", rs.rules.some((r) => r.host === "doh.pub"));
  }
}

t.section("3. 独立第三方片段必须逐行保留上游规则与 host-suffix 类型");

for (const rs of rulesets) {
  const rel = `dist/${FILES.rulesetFilterSnippet(rs.id)}`;
  const text = read(rel);
  const p = parseSnippet(text);

  t.check(`${rel} 无 section 标题`, p.sections.length === 0);
  t.check(`${rel} 无 hostname 行`, p.hostnames.length === 0);
  t.check(`${rel} 规则数与源快照一致`, p.filters.length === rs.rules.length, `实际 ${p.filters.length}`);
  t.check(
    `${rel} 每条规则与上游原文完全一致且顺序不变`,
    JSON.stringify(p.filters.map((f) => f.raw)) === JSON.stringify(rs.rules.map((r) => r.raw))
  );
  t.check(`${rel} 保留 host-suffix 类型`, p.filters.every((f) => f.type === "host-suffix"));
  t.check(`${rel} 头部含来源地址`, text.includes(rs.sourceUrl));
  t.check(`${rel} 头部含规则指纹`, text.includes(rs.fingerprint));
}

t.section("4. 聚合分流必须包含第三方规则，且排在自建 App 规则之后");

{
  const parsed = parseSnippet(read(`dist/${FILES.allFilterSnippet}`));
  const appRuleCount = apps
    .filter((a) => a.enabled !== false)
    .reduce((n, a) => n + (a.filterGroups || []).reduce((m, g) => m + g.hosts.length, 0), 0);
  const enabledRulesets = rulesets.filter((r) => r.enabled !== false);
  const expectRules = enabledRulesets.flatMap((r) => r.rules.map((x) => x.raw));
  const actualRules = parsed.filters.slice(appRuleCount).map((f) => f.raw);

  t.check("聚合分流条数 = 自建 App + 第三方", parsed.filters.length === appRuleCount + expectRules.length);
  t.check(
    "聚合分流尾部逐行等于第三方规则原文",
    JSON.stringify(actualRules) === JSON.stringify(expectRules),
    `期望 ${expectRules.length} 条，实际尾部 ${actualRules.length} 条`
  );
  const suffixCount = parsed.filters.filter((f) => f.type === "host-suffix").length;
  t.check("聚合分流中 host-suffix 规则数不丢失", suffixCount === expectRules.length);

  const rawText = read(`dist/${FILES.allFilterSnippet}`);
  for (const rs of enabledRulesets) {
    t.check(`聚合分流含 ${rs.id} 的来源`, rawText.includes(rs.sourceUrl));
    t.check(`聚合分流含 ${rs.id} 的指纹`, rawText.includes(rs.fingerprint));
  }
}

module.exports = { file: "test-rulesets.js", failures: t.getFailures() };
