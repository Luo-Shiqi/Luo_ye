window.INT = window.INT || {};

INT.config = {
  version: "1.0.0",
  storageKey: "leaf-room-intimate-v1",
  profileKey: "leaf-room-intimate-profiles-v1",
  ageKey: "leaf-room-age-ok",
  selfGenderKey: "leaf-room-self-gender",

  cloudWords: 44,
  mobileCloudWords: 24,
  posterWords: 50,
  questionCount: 48,
  quizLengths: [24, 36, 48],
  defaultLength: 48,

  // 一级光谱的六段
  spectrumOrder: ["hetero", "bi", "pan", "homo", "ace", "explore"],

  cloudSizeTiers: [
    { count: 3, sizes: [34, 32, 30] },
    { count: 5, sizes: [28, 27, 26, 25, 24] },
    { count: 8, sizes: [23, 22, 21, 20, 20, 19, 19, 18] },
    { count: 12, sizes: [18, 17, 17, 16, 16, 15, 15, 14, 14, 13, 13, 12] },
    { count: 16, sizes: [12, 12, 11, 11, 11, 10, 10, 10, 9, 9, 9, 8, 8, 8, 7, 7] },
  ],

  categoryGroups: {
    "性格": "personality",
    "关系": "personality",
    "动物系": "personality",
    "气质": "feature",
    "发型": "feature",
    "穿搭": "feature",
    "配饰": "feature",
    "爱好": "hobby",
    "场景": "hobby",
    "小动作": "hobby",
    "萌点": "moe",
    "声音": "relation",
    "身体细节": "relation",
    "香味": "relation",
    "食物": "relation",
    "ACG": "scene",
  },

  groupLabels: {
    personality: "人物内核",
    feature: "外在气质",
    hobby: "生活",
    moe: "萌点",
    relation: "感官",
    scene: "ACG",
  },

  categoryBaseVectors: {
    "性格": { connection: 0.25, trust: 0.15 },
    "关系": { boundary: 0.45, trust: 0.35, connection: 0.25 },
    "动物系": { aesthetic: 0.3, connection: 0.15 },
    "气质": { aesthetic: 0.5, social: 0.1 },
    "发型": { aesthetic: 0.4, ritual: 0.1 },
    "声音": { aesthetic: 0.4, romance: 0.2, ritual: 0.1 },
    "身体细节": { aesthetic: 0.4, romance: 0.2, ritual: 0.1 },
    "香味": { aesthetic: 0.4, ritual: 0.2, romance: 0.1 },
    "穿搭": { aesthetic: 0.5, ritual: 0.2 },
    "配饰": { aesthetic: 0.5, ritual: 0.1 },
    "爱好": { social: 0.2, adventure: 0.2 },
    "场景": { ritual: 0.4, romance: 0.2 },
    "萌点": { romance: 0.4, adventure: 0.1 },
    "小动作": { romance: 0.3, ritual: 0.2 },
    "食物": { ritual: 0.2, romance: 0.1 },
    "ACG": { acg: 0.8, reality: -0.5 },
  },

  traitVectors: {
    warm: { connection: 0.5, romance: 0.3, control: -0.15 },
    cool: { connection: -0.3, boundary: 0.5, social: -0.3, aesthetic: 0.2 },
    bold: { control: 0.6, adventure: 0.4, social: 0.2 },
    soft: { control: -0.4, romance: 0.5, boundary: 0.2 },
    sensory: { aesthetic: 0.5, ritual: 0.25, romance: 0.2 },
    acg: { acg: 0.9, reality: -0.7 },
    slow: { pace: 0.6, trust: 0.3, adventure: -0.3 },
    social: { social: 0.6, adventure: 0.2 },
    romantic: { romance: 0.6, ritual: 0.35 },
    novel: { adventure: 0.6, pace: -0.3 },
    independent: { connection: -0.3, boundary: 0.4, trust: 0.2 },
    boundary: { boundary: 0.6 },
  },
};
