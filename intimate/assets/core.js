/* 绯色星图 · 本地计算核心（纯前端，无网络请求） */
(function () {
  "use strict";
  const INT = (window.INT = window.INT || {});
  const C = INT.config;
  const dims = INT.dimensions;
  const dimById = new Map(dims.map((d) => [d.id, d]));
  const allQuestions = INT.questions;

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const round = (v) => Math.round(v);

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function buildVector(category, traits) {
    const vector = {};
    dims.forEach((d) => {
      vector[d.id] = 0;
    });
    const base = C.categoryBaseVectors[category] || {};
    Object.entries(base).forEach(([k, v]) => {
      if (vector[k] !== undefined) vector[k] += v;
    });
    traits.forEach((t) => {
      const add = C.traitVectors[t] || {};
      Object.entries(add).forEach(([k, v]) => {
        if (vector[k] !== undefined) vector[k] += v;
      });
    });
    dims.forEach((d) => {
      vector[d.id] = clamp(Number(vector[d.id].toFixed(2)), -2, 2);
    });
    return vector;
  }

  function makeTag(entry, version, index) {
    const [name, category, desc, traitsRaw] = entry;
    const traits = traitsRaw.split(" ").filter(Boolean);
    const source =
      category === "ACG" || traits.includes("acg") ? "ACG虚构" : "现实审美";
    return {
      id: version.toLowerCase() + "-" + index,
      name,
      category,
      desc,
      traits,
      source,
      group: C.categoryGroups[category] || "personality",
      vector: buildVector(category, traits),
      ageNote:
        source === "ACG虚构"
          ? "ACG 虚构审美；所有角色默认成年人，不涉及现实未成年人。"
          : "",
      consentNote:
        source === "ACG虚构"
          ? "虚构偏好≠现实要求；同意与边界优先。"
          : "",
    };
  }

  function getTags(version) {
    const base = INT.baseTags.map((e, i) => makeTag(e, "B", i));
    const extra = (INT.versionTags[version] || []).map((e, i) =>
      makeTag(e, version, i)
    );
    return base.concat(extra);
  }

  function getQuestions(version) {
    return allQuestions.filter(
      (q) => q.version === "both" || q.version === version
    );
  }

  function getQuestionSet(version, length) {
    const all = getQuestions(version);
    const total = C.quizLengths.includes(Number(length)) ? Number(length) : 48;
    if (total === 48) return all;
    const orientation = all.filter((q) => q.dim === "orientation");
    const core = all.filter(
      (q) => q.version === "both" && q.dim !== "orientation"
    );
    const specific = all.filter((q) => q.version === version);
    if (total === 36) {
      return core.concat(orientation, specific.slice(0, 6));
    }
    // 24 题：12 个维度各留一道正向核心题 + 6 道光谱 + 6 道版本题
    const onePerDim = [];
    const seen = new Set();
    core.forEach((q) => {
      if (!q.reverse && !seen.has(q.dim)) {
        seen.add(q.dim);
        onePerDim.push(q);
      }
    });
    return onePerDim.concat(orientation, specific.slice(0, 6));
  }

  function validateData() {
    const errors = [];
    if (dims.length !== 12) errors.push("维度不是 12 个");
    if (INT.baseTags.length !== 176) errors.push("base 标签不是 176 个");
    if (INT.versionTags.M?.length !== 24) errors.push("男版专属标签不是 24 个");
    if (INT.versionTags.F?.length !== 24) errors.push("女版专属标签不是 24 个");

    ["M", "F"].forEach((version) => {
      const qs = getQuestions(version);
      if (qs.length !== 48) errors.push(version + " 完整问卷不是 48 题：" + qs.length);
      [24, 36, 48].forEach((length) => {
        if (getQuestionSet(version, length).length !== length) {
          errors.push(version + " 的 " + length + " 题模式数量不对");
        }
      });
      const orientation = qs.filter((q) => q.dim === "orientation");
      if (orientation.length !== 6) errors.push(version + " 光谱题不是 6 题");
      const ids = new Set();
      qs.forEach((q) => {
        if (ids.has(q.id)) errors.push("题目 id 重复：" + q.id);
        ids.add(q.id);
        if (!q.text || q.text.length < 8) errors.push("题干过短：" + q.id);
        if (q.dim !== "orientation" && !dimById.has(q.dim)) {
          errors.push("题目维度不存在：" + q.id);
        }
      });
      const tags = getTags(version);
      if (tags.length !== 200) errors.push(version + " 标签不是 200 个");
      const names = new Set();
      tags.forEach((t) => {
        if (names.has(t.name)) errors.push(version + " 标签名重复：" + t.name);
        names.add(t.name);
        if (!INT.tagCategories.includes(t.category)) {
          errors.push("标签分类错误：" + t.name);
        }
        dims.forEach((d) => {
          const v = t.vector[d.id];
          if (typeof v !== "number" || v < -2 || v > 2) {
            errors.push("标签向量异常：" + t.name + "/" + d.id);
          }
        });
      });
    });
    return errors;
  }

  /* ---------------- storage ---------------- */
  function parseProgress(raw) {
    if (!raw) return null;
    try {
      const data = JSON.parse(raw);
      if (!data || !["M", "F"].includes(data.version)) return null;
      if (!data.answers || !Array.isArray(data.order)) return null;
      const total = [24, 36, 48].includes(Number(data.length))
        ? Number(data.length)
        : data.order.length;
      if (![24, 36, 48].includes(total)) return null;
      const allowed = new Set(getQuestionSet(data.version, total).map((q) => q.id));
      const answers = {};
      Object.entries(data.answers).forEach(([id, value]) => {
        if (allowed.has(id) && Number.isInteger(value) && value >= 1 && value <= 5) {
          answers[id] = value;
        }
      });
      const seen = new Set();
      const order = data.order.filter((id) => {
        if (!allowed.has(id) || seen.has(id)) return false;
        seen.add(id);
        return true;
      });
      if (!order.length) return null;
      return {
        version: data.version,
        selfGender: data.selfGender || "none",
        length: total,
        order,
        answers,
        index: clamp(Number(data.index) || 0, 0, order.length),
        reusedCount: Math.max(0, total - order.length),
        updatedAt: data.updatedAt || null,
      };
    } catch {
      return null;
    }
  }

  function readStore(name) {
    try {
      return window[name]?.getItem(C.storageKey) || null;
    } catch {
      return null;
    }
  }

  function loadProgress() {
    return parseProgress(readStore("localStorage")) || parseProgress(readStore("sessionStorage"));
  }

  function saveProgress(progress) {
    const payload = JSON.stringify({
      version: progress.version,
      selfGender: progress.selfGender || "none",
      length: progress.length || progress.order.length,
      order: progress.order,
      answers: progress.answers,
      index: progress.index,
      updatedAt: new Date().toISOString(),
    });
    ["localStorage", "sessionStorage"].forEach((name) => {
      try {
        window[name]?.setItem(C.storageKey, payload);
      } catch {
        /* ignore */
      }
    });
  }

  function clearProgress() {
    ["localStorage", "sessionStorage"].forEach((name) => {
      try {
        window[name]?.removeItem(C.storageKey);
      } catch {
        /* ignore */
      }
    });
  }

  function readProfiles() {
    try {
      const raw = localStorage.getItem(C.profileKey);
      const data = raw ? JSON.parse(raw) : {};
      const out = {};
      ["M", "F"].forEach((v) => {
        const p = parseProgress(JSON.stringify(data[v] || {}));
        if (p && isComplete(p)) out[v] = p;
      });
      return out;
    } catch {
      return {};
    }
  }

  function saveProfile(progress) {
    try {
      const profiles = readProfiles();
      profiles[progress.version] = parseProgress(JSON.stringify(progress));
      const payload = {};
      Object.entries(profiles).forEach(([v, p]) => {
        if (!p) return;
        payload[v] = {
          version: p.version,
          selfGender: p.selfGender,
          length: p.length || p.order.length,
          order: p.order,
          answers: p.answers,
          index: p.order.length,
          updatedAt: new Date().toISOString(),
        };
      });
      localStorage.setItem(C.profileKey, JSON.stringify(payload));
      return payload;
    } catch {
      return null;
    }
  }

  function clearProfile(version) {
    try {
      const profiles = readProfiles();
      delete profiles[version];
      localStorage.setItem(C.profileKey, JSON.stringify(profiles));
    } catch {
      /* ignore */
    }
  }

  function clearProfiles() {
    try {
      localStorage.removeItem(C.profileKey);
    } catch {
      /* ignore */
    }
  }

  function createProgress(version, selfGender, length, reuseFrom) {
    const total = C.quizLengths.includes(Number(length))
      ? Number(length)
      : C.defaultLength;
    const qs = getQuestionSet(version, total);
    const reused = {};
    const reusedIds = new Set();
    if (reuseFrom?.answers) {
      qs.forEach((q) => {
        if (reuseFrom.answers[q.id] !== undefined) {
          reused[q.id] = reuseFrom.answers[q.id];
          reusedIds.add(q.id);
        }
      });
    }
    const order = shuffle(
      qs.filter((q) => !reusedIds.has(q.id)).map((q) => q.id)
    );
    return {
      version,
      selfGender: selfGender || "none",
      length: total,
      reusedCount: reusedIds.size,
      order,
      answers: reused,
      index: 0,
      updatedAt: new Date().toISOString(),
    };
  }

  function answeredCount(progress) {
    if (!progress) return 0;
    return progress.order.filter(
      (id) => progress.answers[id] !== undefined
    ).length;
  }

  function isComplete(progress) {
    return (
      !!progress &&
      progress.order.length > 0 &&
      answeredCount(progress) === progress.order.length
    );
  }

  function getQuestionAt(progress, index) {
    return allQuestions.find((q) => q.id === progress.order[index]);
  }

  function ageConfirmed() {
    try {
      return sessionStorage.getItem(C.ageKey) === "1";
    } catch {
      return false;
    }
  }

  function confirmAge() {
    try {
      sessionStorage.setItem(C.ageKey, "1");
    } catch {
      /* ignore */
    }
  }

  /* ---------------- scoring ---------------- */
  function scoreAnswer(q, raw) {
    return q.reverse ? 6 - raw : raw;
  }

  function computeDimensions(answers) {
    const result = {};
    dims.forEach((d) => {
      const qs = allQuestions.filter(
        (q) => q.dim === d.id && answers[q.id] !== undefined
      );
      const vals = qs.map((q) => scoreAnswer(q, answers[q.id]) - 3);
      const mean = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
      const norm = clamp(((mean + 2) / 4) * 100, 0, 100);
      result[d.id] = {
        id: d.id,
        name: d.name,
        short: d.short,
        raw: Number(mean.toFixed(4)),
        norm: Number(norm.toFixed(2)),
        count: vals.length,
        pole: mean >= 0 ? "high" : "low",
        poleLabel: mean >= 0 ? d.high : d.low,
      };
    });
    return result;
  }

  function weightedScore(a, b) {
    let dot = 0;
    let aSq = 0;
    let bSq = 0;
    let distSq = 0;
    let wSum = 0;
    dims.forEach((d) => {
      const av = (a[d.id] || 0) / 2;
      const bv = (b[d.id] || 0) / 2;
      const w = d.weight || 1;
      dot += w * av * bv;
      aSq += w * av * av;
      bSq += w * bv * bv;
      distSq += w * (av - bv) * (av - bv);
      wSum += w;
    });
    const cosine = aSq > 0 && bSq > 0 ? dot / Math.sqrt(aSq * bSq) : 0;
    const distance = wSum ? Math.sqrt(distSq / wSum) / 2 : 0;
    const proximity = 1 - distance;
    return {
      cosine,
      distance,
      score: 100 * (0.65 * ((cosine + 1) / 2) + 0.35 * proximity),
    };
  }

  function scoreTag(tag, dimScores) {
    const user = {};
    dims.forEach((d) => {
      user[d.id] = dimScores[d.id].raw;
    });
    const s = weightedScore(user, tag.vector);
    return {
      ...tag,
      score: round(clamp(s.score, 0, 100)),
      rawScore: Number(s.score.toFixed(2)),
      distance: Number(s.distance.toFixed(4)),
    };
  }

  function computeOrientation(answers, selfGender) {
    const values = {};
    allQuestions
      .filter((q) => q.dim === "orientation")
      .forEach((q) => {
        const raw = answers[q.id];
        values[q.key] = raw ? (raw - 1) / 4 : 0;
      });
    const men = values.men || 0;
    const women = values.women || 0;
    const both = values.both || 0;
    const ace = values.ace || 0;
    const explore = values.explore || 0;
    const split = values.split || 0;

    const male = selfGender === "male";
    const female = selfGender === "female";
    const heteroRaw = male ? women : female ? men : men;
    const homoRaw = male ? men : female ? women : women;
    const bi = both * 0.65 + Math.min(men, women) * 0.35;
    const pan = both * 0.8 + ((men + women) / 2) * 0.2;
    const exploreRaw = explore * 0.8 + split * 0.2;

    const rawMap = {
      hetero: heteroRaw + 0.04,
      bi: bi + 0.04,
      pan: pan + 0.04,
      homo: homoRaw + 0.04,
      ace: ace + 0.04,
      explore: exploreRaw + 0.04,
    };
    const sum = Object.values(rawMap).reduce((a, b) => a + b, 0) || 1;
    const valuesOut = {};
    Object.entries(rawMap).forEach(([k, v]) => {
      valuesOut[k] = Math.round((v / sum) * 1000) / 10;
    });

    const labels = {
      hetero:
        selfGender === "male" || selfGender === "female"
          ? "异性"
          : "男性吸引",
      homo:
        selfGender === "male" || selfGender === "female" ? "同性" : "女性吸引",
      bi: "双性",
      pan: "泛性",
      ace: "无性",
      explore: "探索",
    };
    const colors = {
      hetero: "#f1b6c0",
      bi: "#e78a9b",
      pan: "#b06fd1",
      homo: "#8b6fd6",
      ace: "#a8889c",
      explore: "#d9a441",
    };
    const segments = C.spectrumOrder.map((key) => ({
      key,
      label: labels[key],
      value: valuesOut[key],
      color: colors[key],
    }));
    const dominant = segments.reduce((a, b) => (b.value > a.value ? b : a), segments[0]);

    return {
      values: valuesOut,
      segments,
      dominant,
      labels,
      selfGender,
      romance: split,
      explore: explore,
      split,
      note:
        "性取向是流动的，测试不能定义你；如有困惑请咨询专业人士。",
    };
  }

  function buildReasons(dimScores, answers) {
    const sorted = dims
      .map((d) => ({ d, dim: dimScores[d.id] }))
      .sort((a, b) => Math.abs(b.dim.norm - 50) - Math.abs(a.dim.norm - 50))
      .slice(0, 3);
    return sorted.map(({ d, dim }) => {
      const qs = allQuestions.filter(
        (q) => q.dim === d.id && answers[q.id] !== undefined
      );
      const keyQ = qs.sort(
        (a, b) =>
          Math.abs(scoreAnswer(b, answers[b.id]) - 3) -
          Math.abs(scoreAnswer(a, answers[a.id]) - 3)
      )[0];
      return {
        dimName: d.name,
        score: round(dim.norm),
        pole: dim.poleLabel,
        text:
          "在「" +
          d.name +
          "」上，你更接近「" +
          dim.poleLabel +
          "」，这会影响你更容易被哪些词吸引。",
        question: keyQ ? keyQ.text : "",
      };
    });
  }

  function buildSpectrumNarrative(spectrum, version) {
    const top = spectrum.segments
      .slice()
      .sort((a, b) => b.value - a.value)
      .slice(0, 2);
    return (
      "这次最靠前的是「" +
      top[0].label +
      " " +
      top[0].value +
      "%」和「" +
      top[1].label +
      " " +
      top[1].value +
      "%。"
    );
  }

  function computeTendency(dimScores) {
    const v = (id) => dimScores[id].norm;
    const raw = [
      {
        key: "soulmate",
        name: "灵魂伴侣型",
        desc: "你要的不是热闹，是有人真的听得懂你。能聊到深处，比什么技巧都重要。",
        score:
          0.35 * v("connection") +
          0.25 * v("trust") +
          0.2 * v("romance") +
          0.2 * v("boundary"),
      },
      {
        key: "daily",
        name: "生活搭子型",
        desc: "一起逛超市、做饭、散步，比盛大的约会更打动你。你要的是能过日子的默契。",
        score:
          0.3 * v("ritual") +
          0.25 * v("connection") +
          0.25 * v("pace") +
          0.2 * v("trust"),
      },
      {
        key: "safe",
        name: "安全港型",
        desc: "稳定、边界清楚、遇事不消失，是你最看重的。心动可以慢慢来，安全感不能。",
        score:
          0.35 * v("boundary") +
          0.3 * v("trust") +
          0.2 * v("connection") +
          0.15 * (100 - v("adventure")),
      },
      {
        key: "spark",
        name: "心动捕手型",
        desc: "你容易被声音、手、穿搭和一点点危险感点燃。细节对了，心就跟着走。",
        score:
          0.3 * v("aesthetic") +
          0.25 * v("adventure") +
          0.2 * v("romance") +
          0.15 * v("social") +
          0.1 * (100 - v("boundary")),
      },
      {
        key: "long",
        name: "长期主义型",
        desc: "慢一点没关系，你要的是能一起走很久。答应的小事，比一时的热烈更重要。",
        score:
          0.3 * v("trust") +
          0.25 * v("ritual") +
          0.2 * v("pace") +
          0.15 * v("boundary") +
          0.1 * v("connection"),
      },
      {
        key: "free",
        name: "自由探索型",
        desc: "你需要空间，也需要新鲜感；太用力反而会让你退。舒服的距离，才是你的靠近。",
        score:
          0.3 * v("adventure") +
          0.25 * v("social") +
          0.2 * (100 - v("connection")) +
          0.15 * v("aesthetic") +
          0.1 * v("acg"),
      },
    ];
    raw.forEach((t) => {
      t.value = Math.round(clamp(t.score, 0, 100));
    });
    raw.sort((a, b) => b.value - a.value);
    const top = raw[0];
    const axisX = Math.round(v("connection"));
    const axisY = Math.round(v("adventure"));
    return {
      top,
      list: raw.slice(0, 3),
      axisX,
      axisY,
      note:
        "择偶倾向不是人格类型，只是这次回答里，你更想要的那一种关系。",
    };
  }

  function buildResult(progress) {
    const dimScores = computeDimensions(progress.answers);
    const spectrum = computeOrientation(progress.answers, progress.selfGender);
    const tendency = computeTendency(dimScores);
    const tags = getTags(progress.version).map((t) => scoreTag(t, dimScores)).sort(
      (a, b) => b.score - a.score
    );
    const cloud = tags.slice(0, C.cloudWords).map((tag, index) => {
      const size = sizeForRank(index);
      return {
        ...tag,
        size,
        y: Math.round(Math.sin(index * 1.7) * 9),
        r: Number((Math.cos(index * 1.3) * 1.6).toFixed(1)),
      };
    });
    const poster = tags.slice(0, C.posterWords).map((tag, index) => ({
      ...tag,
      size: sizeForRank(index, true),
      y: Math.round(Math.sin(index * 1.4) * 7),
      r: Number((Math.cos(index * 1.2) * 1.2).toFixed(1)),
    }));
    const top = cloud[0];
    const topThree = cloud.slice(0, 3).map((t) => t.name);
    const reasons = buildReasons(dimScores, progress.answers);
    const lowSignal =
      Math.max(...Object.values(dimScores).map((d) => d.norm)) -
        Math.min(...Object.values(dimScores).map((d) => d.norm)) <
      10;

    return {
      version: progress.version,
      selfGender: progress.selfGender,
      questionCount: progress.length || progress.order.length,
      newCount: progress.order.length,
      reusedCount: Math.max(
        0,
        (progress.length || progress.order.length) - progress.order.length
      ),
      dimScores,
      spectrum,
      tendency,
      tags,
      cloud,
      poster,
      reasons,
      top,
      lowSignal,
      quote:
        "你最容易停下来的，是「" +
        top.name +
        "」里那一点不急着靠近的分寸。",
      quoteSub:
        "你想要的不是被谁定义，而是有人愿意先听懂你的边界。",
      notes: [
        {
          title: "你的默认动作",
          text: "先观察对方怎么对待小事，再决定要不要靠近。",
        },
        {
          title: "你的隐藏萌点",
          text: "云图里最大的三个词是：" + topThree.join("、") + "。",
        },
        {
          title: "你的相处说明书",
          text: "把“我需要一点时间”说清楚；真正合适的人不会把边界当成拒绝。",
        },
      ],
      spectrumNarrative: buildSpectrumNarrative(spectrum, progress.version),
      resultCode: "VO-" + Date.now().toString(36).toUpperCase(),
    };
  }

  function sizeForRank(index, poster = false) {
    const tiers = C.cloudSizeTiers;
    let cursor = 0;
    for (const tier of tiers) {
      if (index < cursor + tier.count) {
        const size = tier.sizes[index - cursor] || tier.sizes[tier.sizes.length - 1];
        return poster ? size + 3 : size;
      }
      cursor += tier.count;
    }
    return poster ? 9 : 7;
  }

  function topTagReason(tag, dimScores) {
    const ranked = dims
      .map((d) => ({
        d,
        value: Math.abs(tag.vector[d.id] || 0) * (1 - Math.abs(dimScores[d.id].raw - tag.vector[d.id]) / 4),
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 2);
    return ranked.map((x) => x.d.name).join(" / ");
  }

  function getTagDetail(tag, dimScores) {
    return {
      ...tag,
      related: dimScores ? topTagReason(tag, dimScores) : "",
    };
  }

  function sectionForIndex(index) {
    if (index < 12) return "日常与靠近";
    if (index < 24) return "边界与节奏";
    if (index < 36) return "审美与想象";
    return "现实与同意";
  }

  INT.core = {
    validateData,
    getTags,
    getQuestions,
    getQuestionSet,
    loadProgress,
    saveProgress,
    clearProgress,
    readProfiles,
    saveProfile,
    clearProfile,
    clearProfiles,
    createProgress,
    answeredCount,
    isComplete,
    getQuestionAt,
    ageConfirmed,
    confirmAge,
    computeDimensions,
    computeOrientation,
    buildResult,
    sizeForRank,
    getTagDetail,
    sectionForIndex,
    scoreAnswer,
    clamp,
    round,
  };
})();
