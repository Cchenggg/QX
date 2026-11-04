# 规则与脚本明细

> 此文件由 build.js 从 apps/*.js 生成，请勿手动修改。（内容来自 apps/*.js，改完 apps/ 跑 `node build.js` 会重新生成本页）

---

## 引用地址

| 用途 | 地址 |
|---|---|
| 重写（全部 App） | `https://ghfast.top/https://raw.githubusercontent.com/Cchenggg/QX/main/dist/AdBlock-All.snippet` |
| 过滤器（全部 App） | `https://ghfast.top/https://raw.githubusercontent.com/Cchenggg/QX/main/dist/AdBlock-Filter.snippet` |

只需这两个。单 App 地址见下方各 App 小节。

---

## 支持清单

| App | 平台 | 适配版本 | 重写规则 | 拦截域名 | MITM 域名 |
|---|---|---|---|---|---|
| 百度网盘 | ios | 13.35.2 | 0 | 16 | 0 |
| 两步路 / 户外助手 | ios | 9.2.7 | 6 | 31 | 1 |
| 优酷视频 | ios | 11.2.19 | 0 | 23 | 0 |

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
过滤器：https://ghfast.top/https://raw.githubusercontent.com/Cchenggg/QX/main/dist/baidu-netdisk-filter.snippet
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
过滤器：https://ghfast.top/https://raw.githubusercontent.com/Cchenggg/QX/main/dist/tbulu-filter.snippet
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
过滤器：https://ghfast.top/https://raw.githubusercontent.com/Cchenggg/QX/main/dist/youku-filter.snippet
# 本 App 无重写规则，只需添加「过滤器」这一条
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

## 修改规则

**不要直接改 `dist/` 或本页** —— 它们都是构建产物。改 `apps/<id>.js` 后执行：

```bash
node build.js        # 重新生成 dist/ 与本页
npm run verify       # 构建一致性 + 四层校验
```

新增 App 见 [CONTRIBUTING.md](CONTRIBUTING.md)。

