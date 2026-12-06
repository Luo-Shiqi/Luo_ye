window.INT = window.INT || {};

/*
 * 24 道共享核心题（12 维 × 2）+ 6 道一级光谱题 + 18 道版本专属题。
 * 单次问卷：24 + 18 + 6 = 48 题。
 * reverse=false 为正向，reverse=true 为反向。
 */
INT.questions = [
  // ---------------- 共享核心：亲密节奏 ----------------
  { id: "C01", dim: "pace", version: "both", reverse: false, text: "比起很快靠近，你更享受慢慢熟悉一个人的过程。" },
  { id: "C02", dim: "pace", version: "both", reverse: true, text: "如果对方一开始就很热情，你通常会觉得更有吸引力。" },

  // ---------------- 共享核心：浪漫 / 性吸引 ----------------
  { id: "C03", dim: "romance", version: "both", reverse: false, text: "对你来说，先有浪漫的氛围，比直接的肢体吸引更重要。" },
  { id: "C04", dim: "romance", version: "both", reverse: true, text: "比起甜言蜜语，你更看重两个人在一起时的身体化学反应。" },

  // ---------------- 共享核心：主导 / 顺从 ----------------
  { id: "C05", dim: "control", version: "both", reverse: false, text: "在亲密互动里，你更愿意主动决定节奏和方向。" },
  { id: "C06", dim: "control", version: "both", reverse: true, text: "如果对方来安排一切，你会觉得更放松。" },

  // ---------------- 共享核心：边界 ----------------
  { id: "C07", dim: "boundary", version: "both", reverse: false, text: "即使很喜欢，你也需要对方先确认“这样可以吗”。" },
  { id: "C08", dim: "boundary", version: "both", reverse: true, text: "只要气氛到了，很多边界可以之后再谈。" },

  // ---------------- 共享核心：情感连接 ----------------
  { id: "C09", dim: "connection", version: "both", reverse: false, text: "你很难在没有情感连接的情况下产生真正的吸引。" },
  { id: "C10", dim: "connection", version: "both", reverse: true, text: "有时身体吸引可以先于了解一个人发生。" },

  // ---------------- 共享核心：冒险度 ----------------
  { id: "C11", dim: "adventure", version: "both", reverse: false, text: "新鲜感和未知感，会让你更心动。" },
  { id: "C12", dim: "adventure", version: "both", reverse: true, text: "你更喜欢熟悉、稳定、可预期的相处。" },

  // ---------------- 共享核心：审美偏好 ----------------
  { id: "C13", dim: "aesthetic", version: "both", reverse: false, text: "一个人的穿搭、声音、香味这些细节，会明显影响你的心动。" },
  { id: "C14", dim: "aesthetic", version: "both", reverse: true, text: "外表和风格对你来说没那么重要，感觉对就行。" },

  // ---------------- 共享核心：ACG ----------------
  { id: "C15", dim: "acg", version: "both", reverse: false, text: "你会把 ACG 里的角色类型，当作理解自己偏好的参考。" },
  { id: "C16", dim: "acg", version: "both", reverse: true, text: "虚构设定和现实偏好，你分得很开，几乎不会混在一起。" },

  // ---------------- 共享核心：社交能量 ----------------
  { id: "C17", dim: "social", version: "both", reverse: false, text: "在热闹的场合里，你更容易被某个人吸引。" },
  { id: "C18", dim: "social", version: "both", reverse: true, text: "你更可能在安静、人少的场景里心动。" },

  // ---------------- 共享核心：仪式感 ----------------
  { id: "C19", dim: "ritual", version: "both", reverse: false, text: "纪念日、固定的小仪式，对你来说很重要。" },
  { id: "C20", dim: "ritual", version: "both", reverse: true, text: "比起仪式感，你更看重当下自然发生的感觉。" },

  // ---------------- 共享核心：信任建立 ----------------
  { id: "C21", dim: "trust", version: "both", reverse: false, text: "你需要很长时间，才会真正信任一个人。" },
  { id: "C22", dim: "trust", version: "both", reverse: true, text: "你更容易先相信对方，再慢慢验证。" },

  // ---------------- 共享核心：虚实区分 ----------------
  { id: "C23", dim: "reality", version: "both", reverse: false, text: "你能清楚区分“虚构萌点”和“现实里想要的关系”。" },
  { id: "C24", dim: "reality", version: "both", reverse: true, text: "虚构里的设定，有时会直接影响你对现实关系的期待。" },

  // ---------------- 一级光谱 ----------------
  { id: "O01", dim: "orientation", key: "men", version: "both", reverse: false, text: "我容易被男性的外表、声音或气质吸引。" },
  { id: "O02", dim: "orientation", key: "women", version: "both", reverse: false, text: "我容易被女性的外表、声音或气质吸引。" },
  { id: "O03", dim: "orientation", key: "both", version: "both", reverse: false, text: "我可能对不同性别的人产生浪漫或身体吸引。" },
  { id: "O04", dim: "orientation", key: "ace", version: "both", reverse: false, text: "我很少感到性吸引。" },
  { id: "O05", dim: "orientation", key: "explore", version: "both", reverse: false, text: "我的吸引类型还在变化，很难现在确定。" },
  { id: "O06", dim: "orientation", key: "split", version: "both", reverse: false, text: "浪漫吸引和身体吸引，对我来说可以分开。" },

  // ---------------- 男生问卷专属 ----------------
  { id: "M01", dim: "aesthetic", version: "M", reverse: false, text: "对方的声音低一点、语速慢一点，会让我更容易停下来。" },
  { id: "M02", dim: "aesthetic", version: "M", reverse: false, text: "我喜欢看对方穿衬衫或针织衫时露出的肩线。" },
  { id: "M03", dim: "control", version: "M", reverse: true, text: "如果对方在互动里更主动一点，我会更容易放松。" },
  { id: "M04", dim: "romance", version: "M", reverse: false, text: "对方记得我说过的小事，比直接夸我外表更让我心动。" },
  { id: "M05", dim: "acg", version: "M", reverse: false, text: "ACG 里的“清冷系”或“少年感”，会让我更容易注意到现实里的类似气质。" },
  { id: "M06", dim: "social", version: "M", reverse: false, text: "在游戏或同好局里认识的人，会比正式场合更吸引我。" },
  { id: "M07", dim: "ritual", version: "M", reverse: false, text: "一起打游戏到深夜、共享一副耳机，对我来说很有仪式感。" },
  { id: "M08", dim: "boundary", version: "M", reverse: false, text: "对方先问“可以吗”，会让我觉得比强势更性感。" },
  { id: "M09", dim: "adventure", version: "M", reverse: false, text: "我愿意因为一个很心动的人，尝试自己平时不会做的事。" },
  { id: "M10", dim: "connection", version: "M", reverse: false, text: "我更希望对方先成为能聊天的朋友，再谈心动。" },
  { id: "M11", dim: "trust", version: "M", reverse: false, text: "我会通过对方怎么处理小事，来判断他是否可靠。" },
  { id: "M12", dim: "reality", version: "M", reverse: false, text: "我能把“喜欢某个 ACG 类型”和“现实里要什么样的人”分开。" },
  { id: "M13", dim: "aesthetic", version: "M", reverse: false, text: "手好看、腕骨明显，会让我多看一眼。" },
  { id: "M14", dim: "aesthetic", version: "M", reverse: false, text: "我容易被低音、烟嗓或笑声好听的人吸引。" },
  { id: "M15", dim: "control", version: "M", reverse: true, text: "在关系里，我更愿意让对方拿主意。" },
  { id: "M16", dim: "romance", version: "M", reverse: true, text: "我不太需要浪漫仪式，舒服更重要。" },
  { id: "M17", dim: "acg", version: "M", reverse: false, text: "我会用“犬系 / 猫系”这种词来形容喜欢的人。" },
  { id: "M18", dim: "social", version: "M", reverse: true, text: "我更容易被安静、话不多的人吸引。" },

  // ---------------- 女生问卷专属 ----------------
  { id: "F01", dim: "aesthetic", version: "F", reverse: false, text: "对方的长发或低马尾，会让我更容易注意到她。" },
  { id: "F02", dim: "aesthetic", version: "F", reverse: false, text: "我喜欢看对方穿裙子或针织衫时的线条。" },
  { id: "F03", dim: "control", version: "F", reverse: true, text: "如果对方在互动里更主动一点，我会更容易放松。" },
  { id: "F04", dim: "romance", version: "F", reverse: false, text: "对方记得我说过的小事，比直接夸我外表更让我心动。" },
  { id: "F05", dim: "acg", version: "F", reverse: false, text: "ACG 里的“御姐”或“无口”，会让我更容易注意到现实里的类似气质。" },
  { id: "F06", dim: "social", version: "F", reverse: true, text: "在安静的书店或咖啡馆里，我更容易对一个人心动。" },
  { id: "F07", dim: "ritual", version: "F", reverse: false, text: "一起分享歌单、交换书，对我来说很有仪式感。" },
  { id: "F08", dim: "boundary", version: "F", reverse: false, text: "对方先问“可以吗”，会让我觉得比强势更性感。" },
  { id: "F09", dim: "adventure", version: "F", reverse: false, text: "我愿意因为一个很心动的人，尝试自己平时不会做的事。" },
  { id: "F10", dim: "connection", version: "F", reverse: false, text: "我更希望对方先成为能聊天的朋友，再谈心动。" },
  { id: "F11", dim: "trust", version: "F", reverse: false, text: "我会通过对方怎么处理小事，来判断她是否可靠。" },
  { id: "F12", dim: "reality", version: "F", reverse: false, text: "我能把“喜欢某个 ACG 类型”和“现实里要什么样的人”分开。" },
  { id: "F13", dim: "aesthetic", version: "F", reverse: false, text: "对方的声音软一点、笑声好听，会让我多留意。" },
  { id: "F14", dim: "aesthetic", version: "F", reverse: false, text: "我容易被发香、耳环、指尖这些细节吸引。" },
  { id: "F15", dim: "control", version: "F", reverse: true, text: "在关系里，我更愿意让对方拿主意。" },
  { id: "F16", dim: "romance", version: "F", reverse: true, text: "我不太需要浪漫仪式，舒服更重要。" },
  { id: "F17", dim: "acg", version: "F", reverse: false, text: "我会用“猫系 / 狐系”这种词来形容喜欢的人。" },
  { id: "F18", dim: "social", version: "F", reverse: true, text: "我更容易被安静、话不多的人吸引。" },
];
