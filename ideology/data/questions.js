/*
 * 48 道题，12 个维度 × 4 题。
 * reverse: false = 正向计分（同意越高，该维度越高）
 * reverse: true  = 反向计分（同意越高，该维度越低）
 * 题目在运行时会被打乱；这里按维度分组只是为了维护方便。
 * 计分方向、设计理由会由 docs 生成表格。
 */
window.ST = window.ST || {};

ST.questions = [
  // 经济分配
  {
    id: "Q01",
    dim: "econ",
    text: "如果一项公共服务能让很多人受益，但需要每个人多承担一点公共成本，我愿意接受。",
    reverse: false,
    reason: "测量对公共保障与再分配成本的接受度，场景具体，避免直接问“你是否支持福利”。",
  },
  {
    id: "Q02",
    dim: "econ",
    text: "收入差距本身不是问题，关键是机会是否公平。",
    reverse: true,
    reason: "把分配问题归因于机会而非结果，反向测量再分配倾向。",
  },
  {
    id: "Q03",
    dim: "econ",
    text: "面对生活困难的人，社会应该先提供基本保障，再谈个人努力。",
    reverse: false,
    reason: "测量“兜底优先”还是“个人责任优先”，不绑定具体政策工具。",
  },
  {
    id: "Q04",
    dim: "econ",
    text: "很多社会问题交给市场和个人选择，会比公共项目更有效。",
    reverse: true,
    reason: "测量对市场机制的信任，反向对应再分配倾向。",
  },

  // 国家角色
  {
    id: "Q05",
    dim: "state",
    text: "遇到跨地区的大问题，国家层面统一协调通常比各地各自处理更有效。",
    reverse: false,
    reason: "用跨地区协调场景测量国家能力偏好，避免抽象地问“大政府还是小政府”。",
  },
  {
    id: "Q06",
    dim: "state",
    text: "很多社区事务交给当地居民自己决定，会比上面统一安排更好。",
    reverse: true,
    reason: "测量地方自组织倾向，反向对应国家角色偏好。",
  },
  {
    id: "Q07",
    dim: "state",
    text: "公共基础设施即使短期不赚钱，也值得由公共机构投入。",
    reverse: false,
    reason: "测量对公共投入与长期基础设施的态度，具体且可回答。",
  },
  {
    id: "Q08",
    dim: "state",
    text: "政府管得越少，社会通常越有活力。",
    reverse: true,
    reason: "测量对政府范围的总体态度；用“通常”降低绝对化。",
  },

  // 自由与秩序
  {
    id: "Q09",
    dim: "liberty",
    text: "即使一种表达让人不舒服，只要没有直接伤害，也应尽量允许它存在。",
    reverse: false,
    reason: "测量对表达自由的容忍边界，不涉及具体国家或群体。",
  },
  {
    id: "Q10",
    dim: "liberty",
    text: "为了公共安全，适当限制一些日常便利是可以接受的。",
    reverse: true,
    reason: "测量安全与便利的权衡，反向对应自由优先。",
  },
  {
    id: "Q11",
    dim: "liberty",
    text: "规则应该尽量少，除非它能防止明确的伤害。",
    reverse: false,
    reason: "测量对规则数量的态度，偏原则而非具体政策。",
  },
  {
    id: "Q12",
    dim: "liberty",
    text: "一个社会如果没有清晰的秩序，自由也很难真正落实。",
    reverse: true,
    reason: "测量秩序作为自由前提的接受度，反向对应自由优先。",
  },

  // 平等与等级
  {
    id: "Q13",
    dim: "equality",
    text: "团队里即使经验不同，决策时也应尽量给每个人同等发言权。",
    reverse: false,
    reason: "用团队场景测量去层级倾向，避免直接问“你是否支持平等”。",
  },
  {
    id: "Q14",
    dim: "equality",
    text: "有些岗位和责任天然需要更明显的层级，这样事情才跑得动。",
    reverse: true,
    reason: "测量对功能性层级的接受度，反向对应平等优先。",
  },
  {
    id: "Q15",
    dim: "equality",
    text: "社会应该尽量减少出身带来的机会差距，即使这意味着一些额外成本。",
    reverse: false,
    reason: "测量对机会平等的优先级，并明确成本取舍。",
  },
  {
    id: "Q16",
    dim: "equality",
    text: "人与人之间有点高低差别是正常的，不必刻意拉平。",
    reverse: true,
    reason: "测量对差异与层级的态度，反向对应平等优先。",
  },

  // 技术态度
  {
    id: "Q17",
    dim: "tech",
    text: "面对复杂问题，新技术通常值得先试点，再逐步完善。",
    reverse: false,
    reason: "测量技术试点的开放度，具体但不绑定某一种技术。",
  },
  {
    id: "Q18",
    dim: "tech",
    text: "一项技术即使效率更高，如果普通人难以理解，也应放慢使用。",
    reverse: true,
    reason: "测量对社会接受度与技术审慎的权重。",
  },
  {
    id: "Q19",
    dim: "tech",
    text: "很多老问题会随着技术进步自然变得更容易解决。",
    reverse: false,
    reason: "测量技术乐观程度；用“很多/更容易”避免绝对化。",
  },
  {
    id: "Q20",
    dim: "tech",
    text: "在技术副作用还不清楚时，先放慢使用通常是值得的。",
    reverse: true,
    reason: "测量审慎倾向，反向对应技术乐观。",
  },

  // 生态态度
  {
    id: "Q21",
    dim: "eco",
    text: "做长期计划时，应该把对生态系统的影响放在很靠前的位置。",
    reverse: false,
    reason: "测量生态约束在长期决策中的权重。",
  },
  {
    id: "Q22",
    dim: "eco",
    text: "如果一项发展能给很多人带来好处，环境代价可以适当接受。",
    reverse: true,
    reason: "测量发展与生态之间的取舍，反向对应生态优先。",
  },
  {
    id: "Q23",
    dim: "eco",
    text: "即使生活成本高一点，我也愿意选择更耐用、更少浪费的东西。",
    reverse: false,
    reason: "用日常消费场景测量生态倾向，避免宏大口号。",
  },
  {
    id: "Q24",
    dim: "eco",
    text: "环境问题主要应该靠技术进步解决，而不是限制发展。",
    reverse: true,
    reason: "测量“技术解决 vs 限制发展”的归因，反向对应生态优先。",
  },

  // 身份政治
  {
    id: "Q25",
    dim: "identity",
    text: "讨论公共问题时，了解不同群体的处境很重要，即使这会增加复杂度。",
    reverse: false,
    reason: "测量对群体处境信息的重视，不指向任何具体群体。",
  },
  {
    id: "Q26",
    dim: "identity",
    text: "评价一个人或一项政策，应该尽量只看个人选择和具体结果，而不看群体背景。",
    reverse: true,
    reason: "测量个体主义归因，反向对应身份关注。",
  },
  {
    id: "Q27",
    dim: "identity",
    text: "当某个群体长期较少被听见时，公共讨论中需要主动留出表达空间。",
    reverse: false,
    reason: "测量对“被听见”的补偿性安排的态度，措辞一般化。",
  },
  {
    id: "Q28",
    dim: "identity",
    text: "我担心，过度强调身份差异会让社会变得更分裂。",
    reverse: true,
    reason: "测量对身份政治副作用的担忧，反向对应身份关注。",
  },

  // 变革方式
  {
    id: "Q29",
    dim: "change",
    text: "改变一个复杂系统，最好先小范围试行，再逐步推广。",
    reverse: false,
    reason: "测量渐进变革偏好，场景具体、可操作。",
  },
  {
    id: "Q30",
    dim: "change",
    text: "如果现有做法明显不公，就应该尽快做结构性改变，而不是慢慢修补。",
    reverse: true,
    reason: "测量结构变革的紧迫感，反向对应渐进偏好。",
  },
  {
    id: "Q31",
    dim: "change",
    text: "改革应该尽量保留已经运转良好的部分，只改真正需要改的地方。",
    reverse: false,
    reason: "测量“保留可用部分”的渐进思路。",
  },
  {
    id: "Q32",
    dim: "change",
    text: "有时候必须先把旧规则打破，新的可能性才会出现。",
    reverse: true,
    reason: "测量对突破性改变的接受度，反向对应渐进。",
  },

  // 国际与本土
  {
    id: "Q33",
    dim: "intl",
    text: "面对气候、疫情这类问题，国家之间合作比各自为战更有效。",
    reverse: false,
    reason: "用全球公共问题测量国际合作倾向。",
  },
  {
    id: "Q34",
    dim: "intl",
    text: "在资源有限时，应该优先照顾本国或本地人的需要。",
    reverse: true,
    reason: "测量本土优先倾向，反向对应国际主义。",
  },
  {
    id: "Q35",
    dim: "intl",
    text: "我愿意为其他地区的人道困境承担一点额外成本。",
    reverse: false,
    reason: "测量跨地区责任的意愿，措辞克制。",
  },
  {
    id: "Q36",
    dim: "intl",
    text: "一个社会应该首先保护自己的文化和生活方式，再谈对外开放。",
    reverse: true,
    reason: "测量文化/生活方式的本土优先，反向对应国际主义。",
  },

  // 民主观
  {
    id: "Q37",
    dim: "democracy",
    text: "受一项决策影响的人，应该有机会参与决策过程。",
    reverse: false,
    reason: "测量参与式决策偏好，不绑定具体政治制度。",
  },
  {
    id: "Q38",
    dim: "democracy",
    text: "复杂问题最好交给有专业训练的人决定，普通人不必事事参与。",
    reverse: true,
    reason: "测量专家决策倾向，反向对应参与民主。",
  },
  {
    id: "Q39",
    dim: "democracy",
    text: "即使参与会让决策变慢，更多讨论通常也值得。",
    reverse: false,
    reason: "测量对协商成本的接受度。",
  },
  {
    id: "Q40",
    dim: "democracy",
    text: "一个组织要高效运转，关键时刻需要有人能拍板，而不是反复协商。",
    reverse: true,
    reason: "测量集中拍板与效率偏好，反向对应参与民主。",
  },

  // 未来主义
  {
    id: "Q41",
    dim: "future",
    text: "做决定时，应该把十年、几十年后的影响也算进去。",
    reverse: false,
    reason: "测量长期时间尺度的权重。",
  },
  {
    id: "Q42",
    dim: "future",
    text: "与其担心遥远的未来，不如先解决眼前的具体困难。",
    reverse: true,
    reason: "测量当下优先倾向，反向对应未来主义。",
  },
  {
    id: "Q43",
    dim: "future",
    text: "我愿意为降低长期风险承担一些当下的成本。",
    reverse: false,
    reason: "测量为长期风险付成本的意愿。",
  },
  {
    id: "Q44",
    dim: "future",
    text: "政策应该优先回应这一代人的现实需求，未来的事留给未来。",
    reverse: true,
    reason: "测量代际优先次序，反向对应未来主义。",
  },

  // 制度信任
  {
    id: "Q45",
    dim: "trust",
    text: "大多数公共机构在按程序办事时，通常是可信的。",
    reverse: false,
    reason: "测量对程序与公共机构的一般信任。",
  },
  {
    id: "Q46",
    dim: "trust",
    text: "对掌握权力的机构，保持怀疑比直接信任更安全。",
    reverse: true,
    reason: "测量制度审慎，反向对应制度信任。",
  },
  {
    id: "Q47",
    dim: "trust",
    text: "专业评估和公开程序，能让复杂决策更可靠。",
    reverse: false,
    reason: "测量对专业评估与公开程序的信任。",
  },
  {
    id: "Q48",
    dim: "trust",
    text: "制度往往会保护自己，而不是优先解决问题。",
    reverse: true,
    reason: "测量对制度自我保护的怀疑，反向对应制度信任。",
  },
];
