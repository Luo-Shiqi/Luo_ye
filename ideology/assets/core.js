/* 光谱双星 · 本地计算核心。没有网络请求，没有后端。 */
(function () {
  "use strict";

  const ST = (window.ST = window.ST || {});
  const C = ST.config;
  const dims = ST.dimensions;
  const questions = ST.questions;
  const tags = ST.tags;

  const dimById = new Map(dims.map((d) => [d.id, d]));
  const questionById = new Map(questions.map((q) => [q.id, q]));
  const tagById = new Map(tags.map((t) => [t.id, t]));

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function round(value) {
    return Math.round(value);
  }

  function shuffle(list) {
    const result = list.slice();
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function validateData() {
    const errors = [];
    if (dims.length !== 12) errors.push("维度数量不是 12");
    if (questions.length !== 48) errors.push("题目数量不是 48");
    if (tags.length < 30) errors.push("标签数量偏少（少于 30）");

    const dimIds = new Set(dims.map((d) => d.id));
    if (dimIds.size !== dims.length) errors.push("维度 id 有重复");

    const qIds = new Set();
    const perDim = new Map();
    questions.forEach((q) => {
      if (qIds.has(q.id)) errors.push("题目 id 重复：" + q.id);
      qIds.add(q.id);
      if (!dimIds.has(q.dim)) errors.push("题目维度不存在：" + q.id);
      perDim.set(q.dim, (perDim.get(q.dim) || 0) + 1);
      if (typeof q.reverse !== "boolean") errors.push("题目 reverse 不是布尔值：" + q.id);
      if (!q.text || q.text.length < 8) errors.push("题目过短：" + q.id);
    });
    dims.forEach((d) => {
      if (perDim.get(d.id) !== 4) {
        errors.push("维度题量不是 4：" + d.name + " = " + (perDim.get(d.id) || 0));
      }
    });

    const tagIds = new Set();
    tags.forEach((t) => {
      if (tagIds.has(t.id)) errors.push("标签 id 重复：" + t.id);
      tagIds.add(t.id);
      if (!["A", "B", "C", "D"].includes(t.category)) {
        errors.push("标签类别错误：" + t.id);
      }
      if (!t.vector) errors.push("标签缺少 vector：" + t.id);
      dims.forEach((d) => {
        const v = t.vector?.[d.id];
        if (typeof v !== "number" || v < -2 || v > 2) {
          errors.push("标签向量越界：" + t.id + " / " + d.id);
        }
      });
      if (t.category === "B" && !t.sourceContext) {
        errors.push("B 类标签缺少来源语境：" + t.id);
      }
      if (t.category === "A" && (!t.definition || !t.sourceContext)) {
        errors.push("A 类标签缺少定义或来源：" + t.id);
      }
      if (t.category === "C" && !t.profile) {
        errors.push("C 类标签缺少原型档案：" + t.id);
      }
      if (t.category === "D" && !t.parents) {
        errors.push("D 类标签缺少 parents：" + t.id);
      }
    });

    return errors;
  }

  /* ------------------------------------------------------------------
     localStorage：只保存答案、题序和进度，不保存任何个人信息
     ------------------------------------------------------------------ */
  function parseProgress(raw) {
    if (!raw) return null;
    try {
      const data = JSON.parse(raw);
      if (!data || !Array.isArray(data.order) || !data.answers) return null;
      const validAnswers = {};
      Object.entries(data.answers).forEach(([id, value]) => {
        if (questionById.has(id) && Number.isInteger(value) && value >= 1 && value <= 5) {
          validAnswers[id] = value;
        }
      });
      const order = data.order.filter((id) => questionById.has(id));
      if (order.length !== questions.length) return null;
      return {
        version: data.version || C.version,
        order,
        answers: validAnswers,
        index: clamp(Number(data.index) || 0, 0, questions.length),
        updatedAt: data.updatedAt || null,
      };
    } catch {
      return null;
    }
  }

  function readStore(name) {
    try {
      const store = window[name];
      if (!store) return null;
      return store.getItem(C.storageKey);
    } catch {
      return null;
    }
  }

  function loadProgress() {
    return parseProgress(readStore("localStorage")) || parseProgress(readStore("sessionStorage"));
  }

  function saveProgress(progress) {
    const payload = JSON.stringify({
      version: C.version,
      order: progress.order,
      answers: progress.answers,
      index: progress.index,
      updatedAt: new Date().toISOString(),
    });
    ["localStorage", "sessionStorage"].forEach((name) => {
      try {
        window[name]?.setItem(C.storageKey, payload);
      } catch {
        /* 浏览器禁用本地存储时，仍可正常答题，只是不能续答 */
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

  function createProgress() {
    const order = shuffle(questions.map((q) => q.id));
    return {
      version: C.version,
      order,
      answers: {},
      index: 0,
      updatedAt: new Date().toISOString(),
    };
  }

  function answeredCount(progress) {
    return Object.keys(progress?.answers || {}).length;
  }

  function isComplete(progress) {
    return answeredCount(progress) === questions.length;
  }

  function getQuestionAt(progress, index) {
    const id = progress.order[index];
    return questionById.get(id);
  }

  function getQuestionById(id) {
    return questionById.get(id);
  }

  function sectionForIndex(index) {
    if (index < 12) return "日常与资源";
    if (index < 24) return "规则与边界";
    if (index < 36) return "技术与未来";
    return "公共生活";
  }

  /* ------------------------------------------------------------------
     计分
     ------------------------------------------------------------------ */
  function scoreQuestion(question, raw) {
    return question.reverse ? 6 - raw : raw;
  }

  function computeDimensions(answers) {
    const result = {};
    dims.forEach((d) => {
      const qs = questions.filter((q) => q.dim === d.id);
      const centeredValues = [];
      qs.forEach((q) => {
        const raw = answers[q.id];
        if (Number.isInteger(raw) && raw >= 1 && raw <= 5) {
          centeredValues.push(scoreQuestion(q, raw) - 3);
        }
      });
      const mean = centeredValues.length
        ? centeredValues.reduce((a, b) => a + b, 0) / centeredValues.length
        : 0;
      const norm = clamp(((mean + 2) / 4) * 100, 0, 100);
      result[d.id] = {
        id: d.id,
        name: d.name,
        short: d.short,
        raw: Number(mean.toFixed(4)),
        norm: Number(norm.toFixed(2)),
        count: centeredValues.length,
        high: d.high,
        low: d.low,
        highTag: d.highTag,
        lowTag: d.lowTag,
        highDesc: d.highDesc,
        lowDesc: d.lowDesc,
        pole: mean >= 0 ? "high" : "low",
        poleLabel: mean >= 0 ? d.high : d.low,
      };
    });
    return result;
  }

  function weightedStats(a, b) {
    let dot = 0;
    let aSq = 0;
    let bSq = 0;
    let distSq = 0;
    let weightSum = 0;
    dims.forEach((d) => {
      const av = (a[d.id] || 0) / 2;
      const bv = (b[d.id] || 0) / 2;
      const w = d.weight || 1;
      dot += w * av * bv;
      aSq += w * av * av;
      bSq += w * bv * bv;
      distSq += w * (av - bv) * (av - bv);
      weightSum += w;
    });
    const cosine = aSq > 0 && bSq > 0 ? dot / Math.sqrt(aSq * bSq) : 0;
    const distance = weightSum ? Math.sqrt(distSq / weightSum) / 2 : 0;
    return { cosine, distance, weightSum };
  }

  function scoreTag(tag, dimScores) {
    const userVector = {};
    Object.values(dimScores).forEach((d) => {
      userVector[d.id] = d.raw;
    });
    const stats = weightedStats(userVector, tag.vector);
    const cosine01 = (stats.cosine + 1) / 2;
    const proximity = 1 - stats.distance;
    const score =
      100 *
      (C.cosineWeight * cosine01 + C.proximityWeight * proximity);
    return {
      ...tag,
      score: clamp(round(score), 0, 100),
      rawScore: Number(score.toFixed(2)),
      cosine: Number(stats.cosine.toFixed(4)),
      distance: Number(stats.distance.toFixed(4)),
    };
  }

  function tagDistance(a, b) {
    let distSq = 0;
    let weightSum = 0;
    dims.forEach((d) => {
      const av = (a.vector[d.id] || 0) / 2;
      const bv = (b.vector[d.id] || 0) / 2;
      const w = d.weight || 1;
      distSq += w * (av - bv) * (av - bv);
      weightSum += w;
    });
    return weightSum ? Math.sqrt(distSq / weightSum) / 2 : 0;
  }

  function buildETags(dimScores) {
    const list = [];
    dims.forEach((d) => {
      const score = dimScores[d.id].norm;
      list.push({
        id: "e-" + d.id + "-high",
        category: "E",
        name: d.highTag,
        en: "HIGH " + d.short,
        nature: "中性维度",
        summary: d.highDesc,
        oneLine: d.highDesc,
        dimensionId: d.id,
        dimensionName: d.name,
        pole: "high",
        raw: score,
        value: score,
        score: round(score),
        desc: d.highDesc,
      });
      list.push({
        id: "e-" + d.id + "-low",
        category: "E",
        name: d.lowTag,
        en: "LOW " + d.short,
        nature: "中性维度",
        summary: d.lowDesc,
        oneLine: d.lowDesc,
        dimensionId: d.id,
        dimensionName: d.name,
        pole: "low",
        raw: 100 - score,
        value: 100 - score,
        score: round(100 - score),
        desc: d.lowDesc,
      });
    });
    return list;
  }

  function pickPrimary(sorted) {
    const cfg = C;
    const threshold = (tag) =>
      cfg.primaryThresholds[tag.category] ?? 62;

    // 主标签 1 先取“允许成为主标签的最高分”。
    // B 类只有在分数非常高时才允许做主标签，避免把虚构标签硬塞进双主卡。
    const eligible = sorted.filter(
      (tag) =>
        tag.primaryEligible !== false &&
        (tag.category !== "B" || tag.score >= cfg.primaryThresholds.B)
    );
    const first = eligible[0] || sorted[0];
    const firstLow = first.score < threshold(first);

    // 第二主标签只从 A / C 里选，和第一主标签形成“现实谱系 × 娱乐原型”
    // （或 B × 现实/原型）的对照，避免两个标签过于同质。
    const different = sorted.filter(
      (tag) =>
        tag.id !== first.id &&
        ["A", "C"].includes(tag.category)
    );

    let second = different.find(
      (tag) =>
        tag.score >= cfg.secondPrimaryThreshold &&
        tagDistance(first, tag) >= cfg.minPrimaryDistance
    );
    let complementary = false;

    if (!second) {
      const comp = different
        .filter(
          (tag) =>
            tag.score >= cfg.complementaryFloor &&
            tagDistance(first, tag) >= cfg.minPrimaryDistance
        )
        .sort((a, b) => b.score - a.score);
      second = comp[0] || null;
      complementary = true;
    }

    if (!second) {
      second = different.sort((a, b) => b.score - a.score)[0];
      complementary = true;
    }

    return {
      first: { ...first, primaryIndex: 1, lowConfidence: firstLow },
      second: { ...second, primaryIndex: 2, complementary },
    };
  }

  function selectSecondary(sorted, primary, eTags) {
    const cfg = C;
    const chosen = [];
    const used = new Set(primary.map((t) => t.id));
    const counts = { A: 0, B: 0, C: 0, D: 0 };
    const limits = { A: 2, B: 1, C: 2, D: 2 };

    const nearPrimary = (tag) =>
      primary.some((p) => tagDistance(p, tag) < cfg.secondaryDistanceFromPrimary);

    const sortedPool = sorted
      .filter((tag) => !used.has(tag.id))
      .filter((tag) => !nearPrimary(tag))
      .filter(
        (tag) => tag.score >= (cfg.secondaryThresholds[tag.category] ?? 54)
      )
      .sort((a, b) => b.score - a.score);

    for (const tag of sortedPool) {
      if (chosen.length >= cfg.secondaryMax) break;
      if (counts[tag.category] >= limits[tag.category]) continue;
      chosen.push(tag);
      used.add(tag.id);
      counts[tag.category] += 1;
    }

    // 不够 2 个时，小幅放宽，不硬凑高分。
    if (chosen.length < cfg.secondaryMin) {
      const relaxed = sorted
        .filter((tag) => !used.has(tag.id))
        .filter((tag) => !nearPrimary(tag))
        .filter(
          (tag) =>
            tag.score >= (cfg.secondaryThresholds[tag.category] ?? 54) - 5
        )
        .sort((a, b) => b.score - a.score);
      for (const tag of relaxed) {
        if (chosen.length >= cfg.secondaryMin) break;
        if (counts[tag.category] >= limits[tag.category]) continue;
        chosen.push(tag);
        used.add(tag.id);
        counts[tag.category] += 1;
      }
    }

    // 极端情况下补到 2 个，但仍然显示真实分数。
    if (chosen.length < cfg.secondaryMin) {
      const fallback = sorted
        .filter((tag) => !used.has(tag.id))
        .sort((a, b) => b.score - a.score);
      for (const tag of fallback) {
        if (chosen.length >= cfg.secondaryMin) break;
        chosen.push(tag);
        used.add(tag.id);
      }
    }

    const selectedE = eTags
      .filter((tag) => tag.value >= cfg.eThreshold)
      .sort((a, b) => b.value - a.value)
      .slice(0, cfg.eMax);

    selectedE.forEach((tag) => {
      if (chosen.length < cfg.secondaryMax) {
        chosen.push(tag);
      }
    });

    return chosen.sort((a, b) => b.score - a.score);
  }

  function contribution(tag, dimScores) {
    return dims
      .map((d) => {
        const user = dimScores[d.id].raw / 2;
        const target = (tag.vector[d.id] || 0) / 2;
        const alignment = 1 - Math.abs(user - target) / 2;
        const intensity = 0.25 + Math.abs(target) / 2;
        return {
          dim: d,
          dimId: d.id,
          score: dimScores[d.id].norm,
          value:
            (d.weight || 1) * alignment * intensity,
          target,
          pole:
            target >= 0
              ? { key: "high", label: d.high }
              : { key: "low", label: d.low },
        };
      })
      .sort((a, b) => b.value - a.value);
  }

  function keyQuestionForDim(dimId, answers) {
    const qs = questions.filter((q) => q.dim === dimId);
    let best = qs[0];
    let bestValue = -1;
    qs.forEach((q) => {
      const raw = answers[q.id];
      if (!Number.isInteger(raw)) return;
      const centered = Math.abs(scoreQuestion(q, raw) - 3);
      if (centered > bestValue) {
        bestValue = centered;
        best = q;
      }
    });
    return best;
  }

  function buildReasons(primary, dimScores, answers) {
    const reasons = [];
    const usedDims = new Set();

    for (const tag of primary) {
      const ranked = contribution(tag, dimScores);
      let added = 0;
      for (const item of ranked) {
        if (added >= 2) break;
        if (usedDims.has(item.dimId)) continue;
        usedDims.add(item.dimId);
        const q = keyQuestionForDim(item.dimId, answers);
        reasons.push({
          tagId: tag.id,
          tagName: tag.name,
          dimId: item.dimId,
          dimName: item.dim.name,
          score: round(item.score),
          pole: item.pole.label,
          value: item.value,
          question: q ? q.text : "",
          text:
            "在「" +
            item.dim.name +
            "」上，你更接近「" +
            item.pole.label +
            "」，和「" +
            tag.name +
            "」的目标方向一致。",
        });
        added += 1;
      }
    }

    if (reasons.length < C.reasonCount) {
      const all = primary
        .flatMap((tag) => contribution(tag, dimScores))
        .filter((item) => !usedDims.has(item.dimId))
        .sort((a, b) => b.value - a.value);
      for (const item of all) {
        if (reasons.length >= C.reasonCount) break;
        usedDims.add(item.dimId);
        const tag = primary.find((t) => (t.vector[item.dimId] || 0) !== 0) || primary[0];
        reasons.push({
          tagId: tag.id,
          tagName: tag.name,
          dimId: item.dimId,
          dimName: item.dim.name,
          score: round(item.score),
          pole: item.pole.label,
          value: item.value,
          question: keyQuestionForDim(item.dimId, answers)?.text || "",
          text:
            "在「" +
            item.dim.name +
            "」上，你更接近「" +
            item.pole.label +
            "」，这也是这次匹配里贡献较大的部分。",
        });
      }
    }

    return reasons.slice(0, C.reasonCount);
  }

  function profileFor(primary, secondary) {
    const fromPrimary = primary.find((t) => t.category === "C");
    if (fromPrimary) return fromPrimary;
    const fromSecondary = secondary.find((t) => t.category === "C");
    if (fromSecondary) return fromSecondary;
    return null;
  }

  function buildResult(answers) {
    const dimScores = computeDimensions(answers);
    const userVector = {};
    Object.values(dimScores).forEach((d) => {
      userVector[d.id] = d.raw;
    });

    const norms = Object.values(dimScores).map((d) => d.norm);
    const spread = Math.max(...norms) - Math.min(...norms);
    const answerValues = Object.values(answers);
    const straightLine =
      answerValues.length > 0 &&
      answerValues.every((value) => value === answerValues[0]);
    const lowSignal = straightLine || spread < 12;

    const scored = tags
      .map((tag) => scoreTag(tag, dimScores))
      .sort((a, b) => b.score - a.score);

    const matchable = scored.filter((t) => ["A", "B", "C"].includes(t.category));
    const { first, second } = pickPrimary(matchable);
    const eTags = buildETags(dimScores);
    const secondary = selectSecondary(scored, [first, second], eTags);
    const reasons = buildReasons([first, second], dimScores, answers);
    const profileTag = profileFor([first, second], secondary);
    const tagline =
      "一个负责" + first.role + "，一个负责" + second.role + "。";

    return {
      createdAt: new Date().toISOString(),
      resultCode: "ST-" + Date.now().toString(36).toUpperCase(),
      answers,
      dimScores,
      primary: [first, second],
      secondary,
      eTags,
      reasons,
      tagline,
      profileTag,
      lowSignal,
      straightLine,
      spread: Number(spread.toFixed(1)),
      quote: first.funCopy,
      quoteSub: second.funCopy,
      notes: [
        {
          title: "你的默认动作",
          text: first.oneLine,
        },
        {
          title: "你的互补面",
          text: second.oneLine,
        },
        {
          title: "你的相处说明书",
          text:
            profileTag?.profile?.social ||
            "别急着用标签说服你，拿一个具体的小实验来，你更愿意认真听完。",
        },
      ],
      meta: {
        thresholds: C.primaryThresholds,
        secondThreshold: C.secondPrimaryThreshold,
        minDistance: C.minPrimaryDistance,
      },
    };
  }

  function getTag(id) {
    return tagById.get(id) || null;
  }

  function getCategory(key) {
    return ST.categories[key] || null;
  }

  function renderTagDetail(tag) {
    if (!tag) return "";
    const cat = getCategory(tag.category);
    const lines = [];
    lines.push(
      '<div class="tag-detail-head">' +
        '<span class="cat-badge cat-' +
        tag.category.toLowerCase() +
        '"><span class="badge-dot"></span>' +
        cat.name +
        "</span>" +
        "<h2>" +
        tag.name +
        "</h2>" +
        '<p class="tag-detail-en">' +
        (tag.en || "") +
        "</p></div>"
    );
    if (tag.category === "A") {
      lines.push("<h3>定义</h3><p>" + tag.definition + "</p>");
      lines.push("<h3>来源语境</h3><p>" + tag.sourceContext + "</p>");
      lines.push(
        "<h3>常被概括为</h3><ul>" +
          tag.coreClaims.map((x) => "<li>" + x + "</li>").join("") +
          "</ul>"
      );
      lines.push(
        "<h3>常见误解</h3><ul>" +
          tag.misunderstandings.map((x) => "<li>" + x + "</li>").join("") +
          "</ul>"
      );
      lines.push("<h3>近邻标签</h3><p>" + tag.neighbors.join(" · ") + "</p>");
      lines.push(
        '<p class="tag-detail-note">现实思想谱系参考，仅供娱乐，非政治身份认定。</p>'
      );
    } else if (tag.category === "B") {
      lines.push("<h3>虚构/亚文化属性</h3><p>" + tag.nature + "</p>");
      lines.push("<h3>定义</h3><p>" + tag.definition + "</p>");
      lines.push("<h3>来源语境</h3><p>" + tag.sourceContext + "</p>");
      if (tag.misunderstandings) {
        lines.push(
          "<h3>边界说明</h3><ul>" +
            tag.misunderstandings.map((x) => "<li>" + x + "</li>").join("") +
            "</ul>"
        );
      }
      lines.push(
        '<p class="tag-detail-note">虚构/亚文化标签，不对应现实组织或政治主张。</p>'
      );
    } else if (tag.category === "C") {
      lines.push("<h3>性格画像</h3><p>" + tag.summary + "</p>");
      lines.push(
        '<div class="profile-detail-grid">' +
          "<div><b>口头禅</b><p>" +
          tag.profile.catchphrase +
          "</p></div>" +
          "<div><b>优势</b><p>" +
          tag.profile.strengths +
          "</p></div>" +
          "<div><b>盲点</b><p>" +
          tag.profile.blindSpot +
          "</p></div>" +
          "<div><b>相处建议</b><p>" +
          tag.profile.social +
          "</p></div>" +
          "</div>"
      );
      lines.push(
        '<h3>娱乐化星座 / MBTI 映射</h3><p>' +
          tag.profile.mapping +
          '<br /><small>' +
          tag.profile.mappingNote +
          "</small></p>"
      );
      lines.push(
        '<p class="tag-detail-note">C 类娱乐原型，不是心理学人格类型，也不是 MBTI 结果。</p>'
      );
    } else if (tag.category === "D") {
      lines.push("<h3>组合方式</h3><p>" + (tag.combination || "") + "</p>");
      lines.push("<h3>定义</h3><p>" + tag.definition + "</p>");
      lines.push("<h3>来源语境</h3><p>" + tag.sourceContext + "</p>");
      lines.push(
        '<p class="tag-detail-note">混合彩蛋由两个标签组合生成，不是独立现实立场。</p>'
      );
    } else if (tag.category === "E") {
      lines.push("<h3>维度倾向</h3><p>" + tag.desc + "</p>");
      lines.push(
        '<p class="tag-detail-note">只描述这次回答的倾向，不是身份，也没有好坏。</p>'
      );
    }
    return lines.join("");
  }

  ST.core = {
    validateData,
    loadProgress,
    saveProgress,
    clearProgress,
    createProgress,
    answeredCount,
    isComplete,
    getQuestionAt,
    getQuestionById,
    sectionForIndex,
    computeDimensions,
    scoreQuestion,
    scoreTag,
    tagDistance,
    buildETags,
    buildResult,
    getTag,
    getCategory,
    renderTagDetail,
    clamp,
    round,
    shuffle,
  };
})();
