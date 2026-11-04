/*
 * 优酷视频 — 去广告定义
 *
 * 抓包依据：2026-10-29 抓包（227 条请求，优酷自身 116 条）
 * 证据：docs/youku/har-index.tsv
 *
 * ⚠️ 本 App 完全没有重写规则，是纯过滤器（域名拦截）方案。
 *    与两步路（改写配置响应）和百度网盘（有精确路径规则）都不同，
 *    因此 build.js 不会为它生成重写片段，只需引用「过滤器」。
 *
 * ── 广告架构（抓包实测）─────────────────────────────────
 *
 * 开屏广告：
 *   yk-ssp.ad.youku.com/adcache → 返回 25 条广告视频地址
 *     VIDEOURL=http://vali-g1.cp31.ott.cibntv.net/youku/.../03000C...mp4
 *     ET=22077（广告类型） PST=226（广告位）
 *   注：本次抓包中这些视频 URL 全部 404（素材已下架/过期），
 *       所以开屏广告大概率来自本地缓存。
 *
 * Banner 广告：
 *   yk-ssp.ad.youku.com/unite → 返回 BRS 创意图
 *     BRS=http://youku-crm-product.youku.com/adm-creative-manage/xxx.jpg
 *     PST=967（广告位） ET=139
 *     CUM=点击追踪(cad.youku.com/click)  EM.SUA.IMP=曝光追踪(cad.youku.com/imp)
 *
 * 结论：优酷没有「关闭广告」的开关字段（查过 AD_FLAG/POLITICS/CUF/RPLC/SPEC_ADV，
 *       均非总开关），只能切断广告下发链路。
 *
 * ── ⚠️ 高危陷阱（绝不能拦）───────────────────────────────
 *
 *   vali-g1.cp31.ott.cibntv.net
 *     既分发开屏广告视频，也分发正常剧集视频。两者 URL 形态完全一样
 *     （都是 /youku/<数字ID>/<编码>.mp4），无法用路径区分。
 *     拦了整个优酷视频就播不了 —— 所以广告视频只能靠「拦下发接口」阻断。
 *
 *   httpdns.alicdn.com / 119.29.29.98
 *     DNS 解析服务，拦了域名解析会出问题。
 *
 *   player-*、xpis-*、xpgw-*、pis-*、api.mobile.youku.com
 *     播放器与主 API，功能必需。
 */

module.exports = {
  id: "youku",
  name: "优酷",
  displayName: "优酷视频",
  enabled: true,

  app: {
    bundle: "com.youku.YouKu",
    platform: "ios",
    version: "11.2.19",
    capturedAt: "2026-10-29",
  },

  scripts: [],

  // 全部规则都是 reject，不解密任何流量 → 不需要 MITM
  hosts: [],

  // 无重写规则：优酷的广告没有可改写的明文配置，只能靠域名拦截
  rewrites: [],

  filterGroups: [
    {
      note: "优酷自有广告体系：SSP 下发 / ADX 竞价 / 点击曝光追踪 / 创意 CDN",
      hosts: [
        "yk-ssp.ad.youku.com",
        "adx-core.youku.com",
        "adx-open-service.youku.com",
        "cad.youku.com",
        "youku-crm-product.youku.com",
      ],
    },
    {
      note: "阿里系广告素材与追踪（阿里妈妈量仓 / 淘宝 DSP / 淘宝广告埋点）",
      hosts: [
        "liangcang-material.alicdn.com",
        "qh-material.taobao.com",
        "h-adashx.ut.taobao.com",
        "ef-dongfeng.tanx.com",
        "df.tanx.com",
      ],
    },
    {
      note: "第三方广告 SDK（优酷聚合了多家联盟，拦掉可防其换源兜底）",
      hosts: [
        "api-access.pangolin-sdk-toutiao-b.com",
        "log-api.pangolin-sdk-toutiao-b.com",
        "sf6-fe-tos.pglstatp-toutiao.com",
        "lf-cdn-tos.bytescm.com",
        "sdk.e.qq.com",
        "toblog.ctobsnssdk.com",
        "g.fancyapi.com",
        "ad-api.adn-plus.com.cn",
        "caid-api.adn-plus.com.cn",
        "sdk-log.partner.sm.cn",
        "hc-ssp.sm.cn",
        "sdk.1rtb.net",
        "youku-sdk.voiceads.cn",
      ],
    },
  ],

  logTag: "[youku-ads]",

  evidence: "youku/har-index.tsv",

  /*
   * 该域名在本次抓包中**未被实际请求**（它只作为 unite 响应的 BRS 创意图
   * 字段出现，说明 banner 未展示或走了缓存），因此抓包索引里没有它的请求行。
   * 但它是广告创意 CDN（路径 /adm-creative-manage/ 即 Ad Manager 创意管理），
   * 属于设计上应当拦截的域名，故显式豁免证据校验。
   */
  evidenceExempt: ["youku-crm-product.youku.com"],

  /*
   * 明确放行：这些域名在抓包里出现过，但承载正常功能。
   * 加进来会导致视频无法播放 / 域名解析异常，故绝不拦截。
   */
  filterExempt: [
    "vali-g1.cp31.ott.cibntv.net",
    "httpdns.alicdn.com",
    "119.29.29.98",
    "api.mobile.youku.com",
    "activity.youku.com",
    "player-gw-csl.youku.com",
    "player-lg.youku.com",
    "xpis-xcdn.youku.com",
    "xpis-cnc-xcdn.youku.com",
    "xpgw-cnc-xcdn.youku.com",
    "pis-cnc-pcdn.youku.com",
    "push.m.youku.com",
    "atoken.m.taobao.com",
    "acs.m.taobao.com",
    "dypnsapi-dualstack.aliyuncs.com",
    "zconfig.alibabausercontent.com",
    "cnlogs.umeng.com",
    "utoken.umeng.com",
    "msg.umengcloud.com",
  ],
  filterExemptNote:
    "vali-g1.cp31.ott.cibntv.net 是正常剧集视频 CDN（与广告视频同域，无法用路径区分，靠拦下发接口阻断广告）；" +
    "httpdns.alicdn.com 与 119.29.29.98 是 DNS 解析服务；" +
    "其余为播放器、主 API、推送、登录与统计，均为功能必需。",
};
