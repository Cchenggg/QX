# 规则与脚本明细

> 此文件由 build.js 从 apps/*.js 与 rulesets/*.txt 生成，请勿手动修改。（改完 apps/ 或 rulesets/ 后跑 `node build.js` 会重新生成本页）

---

## 引用地址

| 用途 | 地址 |
|---|---|
| 重写（全部 App） | `https://ghfast.top/https://raw.githubusercontent.com/Cchenggg/QX/main/dist/AdBlock-All.snippet` |
| 分流（全部 App + 第三方规则集） | `https://ghfast.top/https://raw.githubusercontent.com/Cchenggg/QX/main/dist/AdBlock-Filter.snippet` |

只需这两个。单 App 地址见下方各 App 小节；第三方规则集可单独引用，见文末明细。

---

## 支持清单

| App | 平台 | 适配版本 | 重写规则 | 拦截域名 | MITM 域名 |
|---|---|---|---|---|---|
| 百度网盘 | ios | 13.35.2 | 0 | 16 | 0 |
| 两步路 / 户外助手 | ios | 9.2.7 | 6 | 31 | 1 |
| 优酷视频 | ios | 11.2.19 | 0 | 23 | 0 |

### 第三方规则集

| 规则集 | 规则数 | 规则类型 | 指纹 | 来源 |
|---|---|---|---|---|
| Home DNS Adblock | 75 | host-suffix | `01f133d571f7cbb4` | [https://github.com/abclq/home-dns-adblock](https://github.com/abclq/home-dns-adblock) |

---

## 各 App 明细

### 百度网盘

- **id**：`baidu-netdisk`　**包名**：`com.baidu.netdisk`
- **适配版本**：ios 13.35.2　**抓包日期**：2026-10-15
- **定义文件**：[apps/baidu-netdisk.js](apps/baidu-netdisk.js)
- **抓包证据**：[docs/baidu-netdisk/har-index.tsv](docs/baidu-netdisk/har-index.tsv)

**单 App 引用**（可选，替代聚合引用）：

```
重写：  https://ghfast.top/https://raw.githubusercontent.com/Cchenggg/QX/main/dist/baidu-netdisk.snippet
分流：  https://ghfast.top/https://raw.githubusercontent.com/Cchenggg/QX/main/dist/baidu-netdisk-filter.snippet
```

**处理的接口**：

| 接口路径 | 动作 | 说明 |
|---|---|---|
| `/febos/{ANYDIR}` | reject | 开屏广告素材（严浩翔/贺峻霖 PNG + 素材包 plane_v5.zip）。实测该路径下 32 个 URL 100% 是开屏素材；注意同域的搜索图标也用 /febos/staticsns/amis/ 前缀，无法用路径区分（该图标在 973 条抓包中出现 0 次，代价可接受，见 tests） |
| `/e/{HOST}/{ANYDIR}` | reject | 开屏素材的 CDN 代理路径 /e/（主机带 :19001 端口）。⚠️ 绝不能拦该域名的 /b/ 路径 —— 那是 App 渲染引擎 render_resourcd.zip(242MB)，拦了会破坏预览功能 |

**拦截的广告域名**：

- 百度自有广告框架（AFD）：广告决策入口与上报
  - `afd.baidu.com`、`mobads.baidu.com`、`mobads-logs.baidu.com`
- 广告聚合 / 竞价平台（「摇一摇跳京东」的决策链路）
  - `api-v3.mentamob.com`、`api-nxs-v4.mentamob.com`、`bid-adx2.vlion.cn`、`bj-td-menta-01-callback.advlion.com`、`adx-cfg-u1.ubixioe.com`
- 第三方广告素材与联盟
  - `p1-lm.adukwai.com`、`tstatic.66mobi.com`、`im-x.jd.com`、`ssdkauth.hpplay.cn`、`mobads-pre-config.cdn.bcebos.com`
- 广告归因 SDK（AppLovin）
  - `1qojio.skadsdkless.appsflyersdk.com`、`1qojio.launches.appsflyersdk.com`、`1qojio.inapps.appsflyersdk.com`

**明确放行**（不拦截）：`pan.baidu.com`、`update.pan.baidu.com`、`staticsns.cdn.bcebos.com`、`staticplat.cdn.bcebos.com`、`pop.pcsnetwork.netdisk.baidu.com`、`als.baidu.com`、`usr-api.yunxish.com`、`sp0.baidu.com`
> 原因：均为网盘核心功能或统计上报；其中 bcebos 是功能 CDN，antpcdn 整域含 242MB 渲染引擎，故对这些域名只做精确路径拦截（见 rewrites），不做整域 reject。

**MITM 主机名**：

**脚本**：　日志标签 `[baidu-netdisk-ads]`

---

### 两步路 / 户外助手

- **id**：`tbulu`　**包名**：`lolaage.2bulu.zhushou`
- **适配版本**：ios 9.2.7　**抓包日期**：2026-10-15
- **定义文件**：[apps/tbulu.js](apps/tbulu.js)
- **抓包证据**：[docs/tbulu/har-index.tsv](docs/tbulu/har-index.tsv)

**单 App 引用**（可选，替代聚合引用）：

```
重写：  https://ghfast.top/https://raw.githubusercontent.com/Cchenggg/QX/main/dist/tbulu.snippet
分流：  https://ghfast.top/https://raw.githubusercontent.com/Cchenggg/QX/main/dist/tbulu-filter.snippet
```

**处理的接口**：

| 接口路径 | 动作 | 说明 |
|---|---|---|
| `/adConfig/get` | script-response-body | 广告总开关：关闭开屏 + 插屏/弹窗广告（最关键的一条） |
| `/getSplash` | script-response-body | 开屏广告（冷启动 + 热启动二次开屏） |
| `/v9/advert/getUniversalAd` | script-response-body | 通用广告位 |
| `/advert/getAllAdInfo` | script-response-body | 广告位汇总 |
| `/getPopInfo` | script-response-body | 弹窗商品位 |
| `/v9/home/feed` | script-response-body | 首页信息流中的 A<数字> 推广位 |

**拦截的广告域名**：

- 开屏/插屏广告素材与投放（最关键：快手联盟，抓包里的创意图来源）
  - `p66-ad.adkwai.com`
- 穿山甲 / 字节 GroMore
  - `api-access.pangolin-sdk-toutiao.com`、`api-access.pangolin-sdk-toutiao1.com`、`log-api.pangolin-sdk-toutiao.com`、`gromore.pangolin-sdk-toutiao.com`、`sf3-fe-tos.pglstatp-toutiao.com`
- 广告聚合 / 竞价平台
  - `sdk.adx.adwangmai.com`、`sdk-cfg.adx.adwangmai.com`、`api-htp.beizi.biz`、`sdk.beizi.biz`、`sdkg.fancyapi.com`、`t2.fancyapi.com`、`static.fancyapi.com`、`lftxali.fancyapi.com`、`mpcfg.fancydsp.com`、`entry-su1.ubixioe.com`、`adx-cfg-u1.ubixioe.com`、`sdk.1rtb.net`、`s.tuia.cn`、`sdk-track.66mobi.com`、`tstatic.66mobi.com`、`sdk.zhangyuyidong.cn`、`sdklog.zhangyuyidong.cn`、`de.ad.gameley.com`、`jp.ad.gameley.com`
- 其他联盟
  - `mi.gdt.qq.com`、`v2mi.gdt.qq.com`、`adsmartget.guangtuikeji.com`、`report2.dhsz.cn`、`im-x.jd.com`、`api.ocpx.ydmob.com`

**明确放行**（不拦截）：`sdk.e.qq.com`、`tk.anythinktech.com`、`ujoy.anythinktech.com`、`adx-bj.anythinktech.com`、`da.statisticslinks.com`
> 原因：均为 SDK 上报接口，拦不拦都不影响去广告效果，少拦一点更稳。

**MITM 主机名**：`helper.2bulu.com`

**脚本**：`apps-scripts/tbulu-ads.js`　日志标签 `[2bulu-ads]`

---

### 优酷视频

- **id**：`youku`　**包名**：`com.youku.YouKu`
- **适配版本**：ios 11.2.19　**抓包日期**：2026-10-29
- **定义文件**：[apps/youku.js](apps/youku.js)
- **抓包证据**：[docs/youku/har-index.tsv](docs/youku/har-index.tsv)

**单 App 引用**（可选，替代聚合引用）：

```
分流：  https://ghfast.top/https://raw.githubusercontent.com/Cchenggg/QX/main/dist/youku-filter.snippet
# 本 App 无重写规则，只需添加「分流」这一条
```

**拦截的广告域名**：

- 优酷自有广告体系：SSP 下发 / ADX 竞价 / 点击曝光追踪 / 创意 CDN
  - `yk-ssp.ad.youku.com`、`adx-core.youku.com`、`adx-open-service.youku.com`、`cad.youku.com`、`youku-crm-product.youku.com`
- 阿里系广告素材与追踪（阿里妈妈量仓 / 淘宝 DSP / 淘宝广告埋点）
  - `liangcang-material.alicdn.com`、`qh-material.taobao.com`、`h-adashx.ut.taobao.com`、`ef-dongfeng.tanx.com`、`df.tanx.com`
- 第三方广告 SDK（优酷聚合了多家联盟，拦掉可防其换源兜底）
  - `api-access.pangolin-sdk-toutiao-b.com`、`log-api.pangolin-sdk-toutiao-b.com`、`sf6-fe-tos.pglstatp-toutiao.com`、`lf-cdn-tos.bytescm.com`、`sdk.e.qq.com`、`toblog.ctobsnssdk.com`、`g.fancyapi.com`、`ad-api.adn-plus.com.cn`、`caid-api.adn-plus.com.cn`、`sdk-log.partner.sm.cn`、`hc-ssp.sm.cn`、`sdk.1rtb.net`、`youku-sdk.voiceads.cn`

**明确放行**（不拦截）：`vali-g1.cp31.ott.cibntv.net`、`httpdns.alicdn.com`、`119.29.29.98`、`api.mobile.youku.com`、`activity.youku.com`、`player-gw-csl.youku.com`、`player-lg.youku.com`、`xpis-xcdn.youku.com`、`xpis-cnc-xcdn.youku.com`、`xpgw-cnc-xcdn.youku.com`、`pis-cnc-pcdn.youku.com`、`push.m.youku.com`、`atoken.m.taobao.com`、`acs.m.taobao.com`、`dypnsapi-dualstack.aliyuncs.com`、`zconfig.alibabausercontent.com`、`cnlogs.umeng.com`、`utoken.umeng.com`、`msg.umengcloud.com`
> 原因：vali-g1.cp31.ott.cibntv.net 是正常剧集视频 CDN（与广告视频同域，无法用路径区分，靠拦下发接口阻断广告）；httpdns.alicdn.com 与 119.29.29.98 是 DNS 解析服务；其余为播放器、主 API、推送、登录与统计，均为功能必需。

**MITM 主机名**：

**脚本**：　日志标签 `[youku-ads]`

---

## 第三方规则集明细

### Home DNS Adblock

- **来源**：[https://github.com/abclq/home-dns-adblock](https://github.com/abclq/home-dns-adblock)
- **原始快照**：[rulesets/home-dns-adblock.txt](rulesets/home-dns-adblock.txt)
- **规则指纹**：`01f133d571f7cbb4`
- **规则数**：75
- **许可**：MIT（[rulesets/home-dns-adblock.LICENSE](rulesets/home-dns-adblock.LICENSE)）
- **说明**：针对抖音、番茄小说、红果短剧、小红书、高德等国内 App 的广告、埋点与统计域名；使用 host-suffix 拦截整个域名后缀。

**单独引用**（可选；聚合分流已自动包含，不要重复添加）：

```
https://ghfast.top/https://raw.githubusercontent.com/Cchenggg/QX/main/dist/home-dns-adblock-filter.snippet
```

**规则原文**：

```
host-suffix, activity-ag.awemeughun.com, reject
host-suffix, ad.toutiao.com, reject
host-suffix, ads-vp5.xhscdn.com, reject
host-suffix, ads3-normal-hl.zijieapi.com, reject
host-suffix, ads3-normal-lf.zijieapi.com, reject
host-suffix, ads3-normal-lq.zijieapi.com, reject
host-suffix, ads5-normal-hl.zijieapi.com, reject
host-suffix, ads5-normal-lf.zijieapi.com, reject
host-suffix, ads5-normal-lq.zijieapi.com, reject
host-suffix, aeventlog.beacon.qq.com, reject
host-suffix, apd-pcdnwxlogin.teg.tencent-cloud.net, reject
host-suffix, api-access.pangolin-sdk-toutiao.com, reject
host-suffix, api-access.pangolin-sdk-toutiao1.com, reject
host-suffix, api.iegadp.qq.com, reject
host-suffix, apm-native.xiaohongshu.com, reject
host-suffix, cnlogs.umeng.com, reject
host-suffix, comfylink.com, reject
host-suffix, dig.bdurl.net, reject
host-suffix, dns.alidns.com, reject
host-suffix, doh.pub, reject
host-suffix, errnewlog.umeng.com, reject
host-suffix, jomoxc.com, reject
host-suffix, l2-toutiao-quic-ipv6-ml.gslb.ksyuncdn.com, reject
host-suffix, lng.xiaohongshu.com, reject
host-suffix, log-api.pangolin-sdk-toutiao.com, reject
host-suffix, log3-applog-lf.fqnovel.com, reject
host-suffix, log5-applog-hl.fqnovel.com, reject
host-suffix, log5-applog-lf.fqnovel.com, reject
host-suffix, minigame3-normal-hl.zijieapi.com, reject
host-suffix, minigame3-normal-lf.zijieapi.com, reject
host-suffix, minigame3-normal-lq.zijieapi.com, reject
host-suffix, minigame5-normal-hl.zijieapi.com, reject
host-suffix, minigame5-normal-lf.zijieapi.com, reject
host-suffix, minigame5-normal-lq.zijieapi.com, reject
host-suffix, mon11-misc-hl.fqnovel.com, reject
host-suffix, mon11-misc-lf.fqnovel.com, reject
host-suffix, mon3-misc-lf.fqnovel.com, reject
host-suffix, msync-im1-vip6-std.easemob.com, reject
host-suffix, ndcpp.com, reject
host-suffix, ossnt-errlog.umeng.com, reject
host-suffix, p3-ad-sign.byteimg.com, reject
host-suffix, p6-ad-sign.byteimg.com, reject
host-suffix, p9-ad-sign.byteimg.com, reject
host-suffix, pangle.io, reject
host-suffix, pangolin-sdk-toutiao.com, reject
host-suffix, pglstatp-toutiao.com, reject
host-suffix, praisewindow.ugsdk.cn, reject
host-suffix, qrstuvwxyzab.com, reject
host-suffix, rtlog3-applog-hl.fqnovel.com, reject
host-suffix, rtlog3-applog-lf.fqnovel.com, reject
host-suffix, rtlog5-applog-hl.fqnovel.com, reject
host-suffix, rtlog5-applog-lf.fqnovel.com, reject
host-suffix, sf3-ttcdn-tos.pstatp.com, reject
host-suffix, spider-tracker.xiaohongshu.com, reject
host-suffix, tnc0-aliec2.zijieapi.com, reject
host-suffix, tnc0-alisc1.zijieapi.com, reject
host-suffix, tnc3-aliec2.zijieapi.com, reject
host-suffix, tnc3-alisc1.zijieapi.com, reject
host-suffix, tracker.xiaomixiaoai.com, reject
host-suffix, ulogs.umeng.com, reject
host-suffix, v11-reading-ad.qznovelvod.com, reject
host-suffix, v13-reading-ad.qznovelvod.com, reject
host-suffix, v26-reading-ad.qznovelvod.com, reject
host-suffix, v5-bd-daily-reading-ad.qznovelvod.com, reject
host-suffix, v5-reading-ad.qznovelvod.com, reject
host-suffix, v5-se-sjy-daily-reading-ad.qznovelvod.com, reject
host-suffix, v6-reading-ad.qznovelvod.com, reject
host-suffix, v9-reading-ad.qznovelvod.com, reject
host-suffix, v96-reading-ad.qznovelvod.com, reject
host-suffix, webcast5-open-hl.douyin.com, reject
host-suffix, webcast5-open-hl.douyin.com.c.dsa.cdnbuild.net, reject
host-suffix, wmzfylgdsz.com, reject
host-suffix, wuchuyun.com, reject
host-suffix, xinqiucc.com, reject
host-suffix, ydycdn.com, reject
```

---

## 修改规则

**不要直接改 `dist/` 或本页** —— 它们都是构建产物。改 `apps/<id>.js` 或更新第三方 `rulesets/*.txt` 快照后执行：

```bash
node build.js        # 重新生成 dist/ 与本页
npm run verify       # 构建一致性 + 离线校验
```

新增 App 见 [CONTRIBUTING.md](CONTRIBUTING.md)。

