/*
 * 第三方规则集快照的加载与结构校验。
 *
 * 和 apps/*.js 的区别：
 *   - 这些规则由上游维护，仓库只保存原始快照，不声称自行抓包验证；
 *   - 上游列表允许 host-suffix（域名后缀）等 QX 分流规则类型；
 *   - 原文件保持上游格式，构建时再渲染成 QX 引用片段。
 *
 * 新增/更新第三方快照时，必须同时保留来源、规则指纹、许可与原始规则文件。
 */

const fs = require("fs");
const path = require("path");
const { ROOT } = require("./manifest");

const DECLARATIONS = [
  {
    id: "home-dns-adblock",
    name: "Home DNS Adblock",
    file: "home-dns-adblock.txt",
    license: "MIT",
    licenseFile: "home-dns-adblock.LICENSE",
    enabled: true,
    description:
      "针对抖音、番茄小说、红果短剧、小红书、高德等国内 App 的广告、埋点与统计域名；" +
      "使用 host-suffix 拦截整个域名后缀。",
  },
];

const FINGERPRINT_RE = /^#\s*规则指纹:\s*([0-9a-f]{16})\b/m;
const COUNT_RE = /^#\s*规则条数:\s*(\d+)\s*$/m;
const SOURCE_RE = /^#\s*项目:\s*(https?:\/\/\S+)\s*$/m;
const FILTER_RULE_RE = /^(host|host-suffix)\s*,\s*([^,]+?)\s*,\s*(reject)\s*$/;
const HOST_RE = /^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/;

function fail(id, message) {
  throw new Error(`rulesets/${id}: ${message}`);
}

function loadRuleSet(def) {
  const rel = `rulesets/${def.file}`;
  const abs = path.join(ROOT, rel);

  if (!fs.existsSync(abs)) fail(def.id, `缺少源文件 ${rel}`);
  const text = fs.readFileSync(abs, "utf8").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const lines = text.split("\n");

  const fingerprintMatch = text.match(FINGERPRINT_RE);
  const countMatch = text.match(COUNT_RE);
  const sourceMatch = text.match(SOURCE_RE);
  if (!fingerprintMatch) fail(def.id, "源文件缺少「规则指纹」头");
  if (!countMatch) fail(def.id, "源文件缺少「规则条数」头");
  if (!sourceMatch) fail(def.id, "源文件缺少「项目」来源地址");

  const fingerprint = fingerprintMatch[1];
  const declaredCount = Number(countMatch[1]);
  const sourceUrl = sourceMatch[1];
  const rules = [];
  const seen = new Set();

  lines.forEach((rawLine, i) => {
    const raw = rawLine.trim();
    if (raw === "" || raw.startsWith("#")) return;

    const m = raw.match(FILTER_RULE_RE);
    if (!m) fail(def.id, `第 ${i + 1} 行不是受支持的 host/host-suffix reject 规则: ${raw}`);

    const type = m[1];
    const host = m[2].trim();
    const action = m[3];

    if (!HOST_RE.test(host)) fail(def.id, `第 ${i + 1} 行域名格式非法: ${host}`);
    if (seen.has(host)) fail(def.id, `第 ${i + 1} 行域名重复: ${host}`);
    seen.add(host);

    rules.push({ type, host, action, raw });
  });

  if (rules.length !== declaredCount) {
    fail(def.id, `声明 ${declaredCount} 条规则，实际解析到 ${rules.length} 条`);
  }
  if (rules.length === 0) fail(def.id, "规则集为空");

  const licensePath = `rulesets/${def.licenseFile}`;
  if (def.licenseFile && !fs.existsSync(path.join(ROOT, licensePath))) {
    fail(def.id, `缺少许可文件 ${licensePath}`);
  }
  const licenseText = def.licenseFile
    ? fs.readFileSync(path.join(ROOT, licensePath), "utf8")
    : "";
  if (def.license && !licenseText) {
    fail(def.id, "声明了 license 但没有提供许可文件");
  }

  return {
    id: def.id,
    name: def.name,
    enabled: def.enabled !== false,
    description: def.description || "",
    path: rel,
    sourceUrl,
    fingerprint,
    declaredCount,
    license: def.license || "",
    licensePath,
    rules,
  };
}

function loadRuleSets() {
  return DECLARATIONS.map(loadRuleSet).sort((a, b) => a.id.localeCompare(b.id));
}

module.exports = { loadRuleSets, FILTER_RULE_RE };
