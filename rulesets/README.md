# 第三方规则集快照

这里存放**上游维护、本仓库原样收录**的规则，不冒充本仓库通过设备抓包自证的 App 规则。

当前包含：

## Home DNS Adblock

- 上游项目：<https://github.com/abclq/home-dns-adblock>
- 上游导出文件：`dist/quantumultx-rules.txt`（2026-12-31 比对时与本快照 SHA-256 完全一致）
- 快照文件：[home-dns-adblock.txt](home-dns-adblock.txt)
- 规则指纹：`01f133d571f7cbb4`
- 规则数：75
- 规则类型：全部 `host-suffix, <域名>, reject`（匹配域名及其所有子域）
- 许可：MIT，见 [home-dns-adblock.LICENSE](home-dns-adblock.LICENSE)
- 适配用途：QX / Loon 分流规则，主要覆盖抖音、番茄小说、红果短剧、小红书、高德等国内 App 的广告、埋点与统计域名。

`home-dns-adblock.txt` 保留上游导出文件的头部、规则原文与顺序。**不要手工编辑这个文件**；
更新时用上游导出的新快照整体替换，并核对头部指纹与条数。构建不会改写规则内容，
只会在分发件外增加来源与风险说明注释。

## 已识别的风险

第三方规则按原样被聚合分流收录，因此以下影响会进入统一订阅：

- `host-suffix` 比 `host` 范围更大，会拦截目标域名及其所有子域。
- `dns.alidns.com`、`doh.pub` 是公共 DNS-over-HTTPS 入口；依赖它们的 App 或系统配置可能受影响。
- `jomoxc.com` 曾在本仓库百度网盘抓包中出现在天气/装饰图片链路（非广告）；第三方整后缀拦截
  可能让这类内容加载失败，自建百度规则没有加入该域名。
- 与自建规则有 3 个重叠的严格域名（`api-access.pangolin-sdk-toutiao.com`、
  `api-access.pangolin-sdk-toutiao1.com`、`log-api.pangolin-sdk-toutiao.com`），
  在聚合中分别保留为 `host` 与 `host-suffix`，无功能影响。

## 构建与校验

`build.js` 读取 `rulesets/*.txt`，生成：

- `dist/home-dns-adblock-filter.snippet`：可单独引用的纯规则片段；
- 追加到 `dist/AdBlock-Filter.snippet` 和 `dist/AdBlock-All.conf` 的 `[filter_local]`；
- `SCRIPTS.md` 中的第三方规则集明细。

`tests/test-rulesets.js` 会检查：来源/指纹/条数/许可元数据、原文与顺序未被改写、
`host-suffix` 类型没有丢失、独立片段和聚合内容一致。第三方规则不走抓包证据校验，
因为其来源不是本仓库的 HAR；不要给它伪造 `docs/<app>/har-index.tsv`。

## 更新流程

1. 用上游新导出文件整体替换 `rulesets/home-dns-adblock.txt`。
2. 如有新增风险域名，同步更新本文件、根目录 `README.md` 的已知限制。
3. 如上游许可变化，替换 `home-dns-adblock.LICENSE` 并更新 `src/rulesets.js` 中的许可声明。
4. 执行 `node build.js && npm run verify`，确认测试通过后提交。
