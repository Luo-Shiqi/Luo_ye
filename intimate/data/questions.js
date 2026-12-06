window.INT = window.INT || {};

/*
 * 24 道共享核心题（12 维 × 2）+ 6 道一级光谱题 + 18 道版本专属题。
 * 单次问卷：24 + 18 + 6 = 48 题。
 * 题目直接问“你会不会被这个瞬间打动”，不反复堆虚构术语。
 * reverse=false 为正向，reverse=true 为反向。
 */
INT.questions = [
  // ---------------- 共享核心：亲密节奏 ----------------
  { id: "C01", dim: "pace", version: "both", reverse: false, text: "你喜欢先从聊天和日常开始，再慢慢靠近一个人。" },
  { id: "C02", dim: "pace", version: "both", reverse: true, text: "如果第一次见面就很有火花，你会更想马上继续。" },

  // ---------------- 共享核心：浪漫 / 身体吸引 ----------------
  { id: "C03", dim: "romance", version: "both", reverse: false, text: "你更容易被“对方记得你说过的小事”打动，而不是直接的肢体吸引。" },
  { id: "C04", dim: "romance", version: "both", reverse: true, text: "两个人靠得很近时，你更容易先感觉到身体上的吸引。" },

  // ---------------- 共享核心：主导 / 顺从 ----------------
  { id: "C05", dim: "control", version: "both", reverse: false, text: "约会时，你更愿意自己决定去哪里、做什么。" },
  { id: "C06", dim: "control", version: "both", reverse: true, text: "如果对方把行程都安排好，你会更放松。" },

  // ---------------- 共享核心：边界 ----------------
  { id: "C07", dim: "boundary", version: "both", reverse: false, text: "即使气氛很好，你也希望对方先问一句“可以吗”。" },
  { id: "C08", dim: "boundary", version: "both", reverse: true, text: "只要当下感觉对，很多边界可以之后再说。" },

  // ---------------- 共享核心：情感连接 ----------------
  { id: "C09", dim: "connection", version: "both", reverse: false, text: "你需要先觉得“这个人懂我”，才会产生真正的吸引。" },
  { id: "C10", dim: "connection", version: "both", reverse: true, text: "有时候先被外表或气味吸引，再去了解一个人，也很正常。" },

  // ---------------- 共享核心：冒险度 ----------------
  { id: "C11", dim: "adventure", version: "both", reverse: false, text: "你更容易被“和你不一样的人”吸引。" },
  { id: "C12", dim: "adventure", version: "both", reverse: true, text: "你更喜欢熟悉、稳定、能预判的关系。" },

  // ---------------- 共享核心：审美偏好 ----------------
  { id: "C13", dim: "aesthetic", version: "both", reverse: false, text: "对方的穿搭、声音、香味，会明显改变你对他的感觉。" },
  { id: "C14", dim: "aesthetic", version: "both", reverse: true, text: "外表和风格不重要，聊得来才是关键。" },

  // ---------------- 共享核心：想象 / 虚构 ----------------
  { id: "C15", dim: "acg", version: "both", reverse: false, text: "你会因为电影、小说或游戏里的关系，重新理解自己想要什么。" },
  { id: "C16", dim: "acg", version: "both", reverse: true, text: "故事里的心动和现实里要相处的人，你分得很清楚。" },

  // ---------------- 共享核心：社交能量 ----------------
  { id: "C17", dim: "social", version: "both", reverse: false, text: "在聚会或人多的地方，你更容易被某个人吸引。" },
  { id: "C18", dim: "social", version: "both", reverse: true, text: "你更容易在安静、只有两个人的场景里心动。" },

  // ---------------- 共享核心：仪式感 ----------------
  { id: "C19", dim: "ritual", version: "both", reverse: false, text: "一起逛超市、做饭、散步这种日常，比隆重的约会更让你心动。" },
  { id: "C20", dim: "ritual", version: "both", reverse: true, text: "比起仪式，你更看重当下自然发生的感觉。" },

  // ---------------- 共享核心：信任建立 ----------------
  { id: "C21", dim: "trust", version: "both", reverse: false, text: "你需要很久才会真正信任一个人。" },
  { id: "C22", dim: "trust", version: "both", reverse: true, text: "你更容易先相信对方，再慢慢观察。" },

  // ---------------- 共享核心：虚实区分 ----------------
  { id: "C23", dim: "reality", version: "both", reverse: false, text: "你能清楚区分“幻想里的偏好”和“现实里要面对的人”。" },
  { id: "C24", dim: "reality", version: "both", reverse: true, text: "幻想里的设定，会直接影响你对现实关系的期待。" },

  // ---------------- 一级光谱 ----------------
  { id: "O01", dim: "orientation", key: "men", version: "both", reverse: false, text: "我容易被男生的外表、声音或气质吸引。" },
  { id: "O02", dim: "orientation", key: "women", version: "both", reverse: false, text: "我容易被女生的外表、声音或气质吸引。" },
  { id: "O03", dim: "orientation", key: "both", version: "both", reverse: false, text: "我可能对男生和女生都产生吸引。" },
  { id: "O04", dim: "orientation", key: "ace", version: "both", reverse: false, text: "我很少对别人产生性吸引。" },
  { id: "O05", dim: "orientation", key: "explore", version: "both", reverse: false, text: "我还不确定自己更容易被哪一种性别吸引。" },
  { id: "O06", dim: "orientation", key: "split", version: "both", reverse: false, text: "浪漫的心动和身体上的吸引，对我来说可以分开。" },

  // ---------------- 女生视角：看男生 ----------------
  { id: "M01", dim: "aesthetic", version: "M", reverse: false, text: "他低头做事时露出的手和手腕，会让你多看一眼。" },
  { id: "M02", dim: "aesthetic", version: "M", reverse: false, text: "他声音很低、说话很慢时，你会更容易安静下来。" },
  { id: "M03", dim: "aesthetic", version: "M", reverse: false, text: "他穿白衬衫或深色外套时，你会觉得他更好看。" },
  { id: "M04", dim: "connection", version: "M", reverse: false, text: "他站在你前面处理麻烦时，你会突然觉得他很可靠。" },
  { id: "M05", dim: "romance", version: "M", reverse: false, text: "他笨拙但认真地安慰你时，比完美的话更让你心动。" },
  { id: "M06", dim: "romance", version: "M", reverse: false, text: "他平时很冷，但对你一个人很有耐心，这种反差会让你心动。" },
  { id: "M07", dim: "aesthetic", version: "M", reverse: false, text: "他身上干净的洗衣液或木质香味，会让你想靠近一点。" },
  { id: "M08", dim: "aesthetic", version: "M", reverse: false, text: "他专注工作、讲自己懂的事情时，会很有吸引力。" },
  { id: "M09", dim: "control", version: "M", reverse: false, text: "他主动规划一次约会，而不是一直问“你想去哪”，会让你加分。" },
  { id: "M10", dim: "boundary", version: "M", reverse: false, text: "你说“不”的时候，他立刻停下来，会让你更信任他。" },
  { id: "M11", dim: "connection", version: "M", reverse: false, text: "他愿意在你面前承认自己也会累，会让你更想靠近。" },
  { id: "M12", dim: "social", version: "M", reverse: false, text: "和他一起打游戏、看球，或者计划一次短途旅行，都会让你觉得开心。" },
  { id: "M13", dim: "connection", version: "M", reverse: false, text: "他保护小动物或照顾小孩的样子，会让你心软。" },
  { id: "M14", dim: "aesthetic", version: "M", reverse: false, text: "他在电话里叫你名字的方式，会让你记住很久。" },
  { id: "M15", dim: "social", version: "M", reverse: false, text: "他在朋友面前自然介绍你，会让你觉得被认真对待。" },
  { id: "M16", dim: "trust", version: "M", reverse: false, text: "他答应的小事都做到，比昂贵的礼物更加分。" },
  { id: "M17", dim: "aesthetic", version: "M", reverse: false, text: "他运动后有点汗、袖子挽起来的样子，会让你觉得真实。" },
  { id: "M18", dim: "connection", version: "M", reverse: false, text: "他有自己认真投入的爱好，不会整天围着你转，反而更有吸引力。" },

  // ---------------- 男生视角：看女生 ----------------
  { id: "F01", dim: "aesthetic", version: "F", reverse: false, text: "她低头笑的时候，你会忍不住再看一眼。" },
  { id: "F02", dim: "aesthetic", version: "F", reverse: false, text: "她的头发扫过肩膀，或者有一点发香，会让你想靠近。" },
  { id: "F03", dim: "aesthetic", version: "F", reverse: false, text: "她声音软软地说话时，你会不自觉放低音量。" },
  { id: "F04", dim: "aesthetic", version: "F", reverse: false, text: "她穿裙子或宽松卫衣时，你会觉得她很有自己的样子。" },
  { id: "F05", dim: "romance", version: "F", reverse: false, text: "她平时很独立，但偶尔向你撒娇，会让你心软。" },
  { id: "F06", dim: "aesthetic", version: "F", reverse: false, text: "她认真做自己擅长的事时，会比刻意打扮更吸引你。" },
  { id: "F07", dim: "romance", version: "F", reverse: false, text: "她会记得你随口说过的小事，让你觉得自己被放在心上。" },
  { id: "F08", dim: "boundary", version: "F", reverse: false, text: "她明确说出自己的边界，反而让你更尊重她。" },
  { id: "F09", dim: "connection", version: "F", reverse: false, text: "她在外人面前护着你时，你会觉得很心动。" },
  { id: "F10", dim: "social", version: "F", reverse: false, text: "她愿意陪你做你喜欢的事，哪怕她不太懂，也会让你加分。" },
  { id: "F11", dim: "aesthetic", version: "F", reverse: false, text: "她身上的香味很淡，但经过之后你还会记得。" },
  { id: "F12", dim: "connection", version: "F", reverse: false, text: "她愿意在你面前哭或示弱，会让你更想保护她。" },
  { id: "F13", dim: "connection", version: "F", reverse: false, text: "她有自己的生活和朋友，不会把所有情绪都压在你身上。" },
  { id: "F14", dim: "social", version: "F", reverse: false, text: "她聪明地怼人、接住你的梗，会让你觉得她很有趣。" },
  { id: "F15", dim: "trust", version: "F", reverse: false, text: "她说过的事会做到，让你觉得可以依靠。" },
  { id: "F16", dim: "social", version: "F", reverse: false, text: "她和你朋友相处得自然，会让你更想认真对待这段关系。" },
  { id: "F17", dim: "ritual", version: "F", reverse: false, text: "她记得你们的纪念日或小习惯，会让你觉得很暖。" },
  { id: "F18", dim: "reality", version: "F", reverse: false, text: "她分得清玩笑和认真，不会用情绪绑架你。" },
];
