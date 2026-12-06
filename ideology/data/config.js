/*
 * 全局配置。
 * 你以后最常改的就是这里的阈值；改完刷新页面即可。
 */
window.ST = window.ST || {};

ST.config = {
  version: "1.0.0",
  storageKey: "spectrum-twin-progress-v1",

  // 主标签：不同类别设不同门槛；B 类虚构标签更谨慎。
  // B 只有在分数非常高时才可能成为主标签，否则只进副标签。
  primaryThresholds: { A: 64, B: 78, C: 62 },

  // 第二主标签：分数下限 + 与第一主标签的距离下限 + 类别必须不同。
  secondPrimaryThreshold: 56,
  minPrimaryDistance: 0.16,
  complementaryFloor: 48,

  // 副标签：最低分、最多几个、至少几个。
  secondaryThresholds: { A: 54, B: 60, C: 54, D: 58 },
  secondaryMax: 6,
  secondaryMin: 2,
  secondaryDistanceFromPrimary: 0.1,

  // E 中性维度标签：用维度倾向值，不参与余弦主匹配。
  eThreshold: 64,
  eMax: 2,

  // 匹配原因：显示几条。
  reasonCount: 4,

  // 匹配公式：余弦 + 距离的混合权重。
  cosineWeight: 0.62,
  proximityWeight: 0.38,

  // 海报尺寸（3:4）。
  poster: { width: 1080, height: 1440 },
};

ST.categories = {
  A: {
    key: "A",
    name: "现实思想谱系",
    short: "现实谱系",
    en: "REAL-WORLD REFERENCE",
    color: "#3155e8",
    soft: "#e9efff",
    notice: "现实思想谱系参考，仅供娱乐，非政治身份认定。",
  },
  B: {
    key: "B",
    name: "虚构 / 亚文化",
    short: "虚构/亚文化",
    en: "FICTIONAL / SUBCULTURE",
    color: "#8153e8",
    soft: "#f1eaff",
    notice: "虚构/亚文化标签，来源语境见标签说明；不对应现实组织或政治主张。",
  },
  C: {
    key: "C",
    name: "娱乐原型",
    short: "娱乐原型",
    en: "ENTERTAINMENT ARCHETYPE",
    color: "#ef653c",
    soft: "#ffe9e0",
    notice: "娱乐原型，不构成人格判断；星座/MBTI 映射仅为娱乐化比喻。",
  },
  D: {
    key: "D",
    name: "混合彩蛋",
    short: "混合彩蛋",
    en: "HYBRID EASTER EGG",
    color: "#0b9684",
    soft: "#e2f6f2",
    notice: "由两个标签组合出的彩蛋，不是独立现实立场。",
  },
  E: {
    key: "E",
    name: "中性维度",
    short: "中性维度",
    en: "NEUTRAL DIMENSION",
    color: "#707a8f",
    soft: "#eceff4",
    notice: "只描述这次回答的倾向，不是身份，也没有好坏。",
  },
};

ST.copy = {
  disclaimer:
    "本测试仅供娱乐，结果不代表你的真实政治身份、人格或心理状态。",
  resultDisclaimer:
    "结果仅基于你的回答做模式匹配，仅供娱乐，不代表对你的政治身份、人格或心理状态做定论。",
  realNotice: "现实思想谱系参考，仅供娱乐，非政治身份认定。",
  fictionNotice:
    "虚构/亚文化标签已单独标注来源语境，不对应现实组织或政治主张。",
  mappingNotice: "星座 / MBTI 映射仅娱乐化比喻，不具科学依据。",
  privacy:
    "不登录 · 不收集个人信息 · 答案只保存在你的浏览器里，不上传服务器。",
};
