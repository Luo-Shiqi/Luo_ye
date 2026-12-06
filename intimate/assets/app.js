/* 绯色星图 · 单页应用逻辑 */
(function () {
  "use strict";
  const INT = window.INT;
  const C = INT.config;
  const core = INT.core;
  const $ = (id) => document.getElementById(id);

  const state = {
    progress: null,
    result: null,
    version: null,
    selfGender: "none",
    length: C.defaultLength,
    profiles: {},
    pendingVersion: null,
    resumeAfterAge: false,
    reuseFrom: null,
    posterDataUrl: null,
    locked: false,
    index: 0,
  };

  const optionMeta = [
    { value: 1, label: "非常不同意", note: "几乎不会" },
    { value: 2, label: "不同意", note: "可能不会" },
    { value: 3, label: "中立", note: "看情况" },
    { value: 4, label: "同意", note: "通常会" },
    { value: 5, label: "非常同意", note: "几乎总是" },
  ];

  const esc = (v) =>
    String(v ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");

  function versionLabel(v) {
    return v === "M" ? "女生视角" : "男生视角";
  }

  function versionLong(v) {
    return v === "M" ? "女生视角 / 看男生" : "男生视角 / 看女生";
  }

  function versionShort(v) {
    return v === "M" ? "女生视角" : "男生视角";
  }

  function otherVersion(v) {
    return v === "M" ? "F" : "M";
  }

  function openModal(id) {
    const el = $(id);
    if (!el) return;
    el.classList.add("is-open");
    document.documentElement.classList.add("modal-open");
  }

  function closeModal(id) {
    const el = $(id);
    if (!el) return;
    el.classList.remove("is-open");
    if (!document.querySelector(".modal-backdrop.is-open")) {
      document.documentElement.classList.remove("modal-open");
    }
  }

  let toastTimer = null;
  function toast(text) {
    const el = $("toast");
    if (!el) return;
    el.textContent = text;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-visible"), 2300);
  }

  function showView(name) {
    ["startView", "quizView", "resultView"].forEach((id) => {
      $(id).hidden = id !== name;
    });
    window.scrollTo(0, 0);
  }

  function updateSelfButtons() {
    document.querySelectorAll("[data-self]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.self === state.selfGender);
    });
  }

  function updateLengthButtons() {
    document.querySelectorAll("[data-length]").forEach((btn) => {
      btn.classList.toggle("is-active", Number(btn.dataset.length) === state.length);
    });
  }

  function renderResume() {
    const banner = $("resumeBanner");
    const p = state.progress;
    if (!p) {
      banner.hidden = true;
      return;
    }
    banner.hidden = false;
    if (core.isComplete(p)) {
      $("resumeText").innerHTML =
        "<b>上次已完成 · " + versionLabel(p.version) + "问卷</b> · 结果只保存在本机";
      $("resumeBtn").textContent = "查看";
      return;
    }
    const count = core.answeredCount(p);
    $("resumeBtn").textContent = "继续";
    $("resumeText").innerHTML =
      "<b>上次答到 " + count + "/" + p.order.length + "</b> · " + versionLabel(p.version) + " · 只保存在本机";
  }

  function openResume() {
    if (!state.progress) return;
    if (!core.ageConfirmed()) {
      state.pendingVersion = state.progress.version;
      state.resumeAfterAge = true;
      $("ageVersionLabel").textContent = versionLabel(state.pendingVersion);
      $("ageConfirm").checked = false;
      $("ageEnterBtn").disabled = true;
      openModal("ageModal");
      setTimeout(() => $("ageConfirm").focus(), 40);
      return;
    }
    if (core.isComplete(state.progress)) showResult();
    else showQuiz();
  }

  function showStart() {
    showView("startView");
    renderResume();
    updateSelfButtons();
    updateLengthButtons();
  }

  function showQuiz() {
    if (!state.progress) return;
    state.version = state.progress.version;
    state.selfGender = state.progress.selfGender || "none";
    state.index = state.progress.index;
    const total = state.progress.order.length;
    while (
      state.index < total &&
      state.progress.answers[state.progress.order[state.index]]
    ) {
      state.index += 1;
    }
    if (state.index >= total) {
      finishQuiz();
      return;
    }
    showView("quizView");
    renderQuestion();
  }

  function startQuiz(version, reuseFrom) {
    const selfGender = version === "M" ? "female" : "male";
    state.progress = core.createProgress(
      version,
      selfGender,
      state.length,
      reuseFrom || null
    );
    state.version = version;
    state.selfGender = selfGender;
    state.reuseFrom = null;
    state.result = null;
    state.posterDataUrl = null;
    core.saveProgress(state.progress);
    state.index = 0;
    showView("quizView");
    renderQuestion();
  }

  function renderQuestion() {
    const q = core.getQuestionAt(state.progress, state.index);
    if (!q) {
      finishQuiz();
      return;
    }
    const total = state.progress.order.length;
    const answered = core.answeredCount(state.progress);
    const percent = Math.round((answered / total) * 100);
    $("quizCount").textContent = String(state.index + 1);
    $("quizTotal").textContent = String(total);
    $("quizPercent").textContent =
      percent + "% · 约剩 " + Math.max(1, Math.ceil((total - state.index) / 8)) + " 分钟";
    $("quizBar").style.width = percent + "%";
    $("quizSection").textContent = core.sectionForIndex(state.index);
    $("quizVersion").textContent = versionLong(state.version);
    $("questionSeq").textContent =
      "Q" + String(state.index + 1).padStart(2, "0") + " / " + total;
    $("questionText").textContent = q.text;
    $("questionHint").textContent =
      q.dim === "orientation"
        ? "这一题只用于第一层光谱，不影响词云。按真实感觉选。"
        : "想象一个你熟悉的场景，按第一感觉选。没有标准答案。";
    const selected = state.progress.answers[q.id];
    $("likert").innerHTML = optionMeta
      .map(
        (o) =>
          '<button class="likert-option ' +
          (selected === o.value ? "is-selected" : "") +
          '" type="button" role="radio" aria-checked="' +
          (selected === o.value) +
          '" data-value="' + o.value + '"><span class="scale-dot"></span><span class="option-label">' +
          o.label + '</span><span class="option-note">' + o.note + "</span></button>"
      )
      .join("");
    $("selectionHelper").textContent = "选择后自动进入下一题";
    state.locked = false;
    const card = $("questionCard");
    card.style.animation = "none";
    void card.offsetWidth;
    card.style.animation = "";
  }

  function choose(value) {
    if (state.locked) return;
    state.locked = true;
    const q = core.getQuestionAt(state.progress, state.index);
    if (!q) return;
    state.progress.answers[q.id] = value;
    core.saveProgress(state.progress);
    document.querySelectorAll(".likert-option").forEach((btn) => {
      const on = Number(btn.dataset.value) === value;
      btn.classList.toggle("is-selected", on);
      btn.setAttribute("aria-checked", String(on));
    });
    $("selectionHelper").textContent = "已记录 · 即将进入下一题";
    setTimeout(() => {
      state.index += 1;
      state.progress.index = state.index;
      core.saveProgress(state.progress);
      if (state.index >= state.progress.order.length) finishQuiz();
      else renderQuestion();
    }, 220);
  }

  function goBack() {
    if (state.locked || state.index <= 0) return;
    state.index -= 1;
    state.progress.index = state.index;
    core.saveProgress(state.progress);
    renderQuestion();
  }

  function finishQuiz() {
    state.progress.index = state.progress.order.length;
    core.saveProgress(state.progress);
    core.saveProfile(state.progress);
    state.profiles = core.readProfiles();
    showCalc();  }

  function showCalc() {
    const overlay = $("calcScreen");
    overlay.hidden = false;
    const total = state.progress.length || state.progress.order.length;
    const fresh = state.progress.order.length;
    $("calcSub").textContent = state.progress.reusedCount
      ? "这次 " + fresh + " 道新题，接上上次 " + (total - fresh) + " 道共享题，折成 6 段颜色和 12 个维度。"
      : "把 " + total + " 次直觉，折成 6 段颜色和 12 个维度。";
    document.documentElement.classList.add("modal-open");
    const duration = 2100;
    const start = performance.now();
    function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 2);
      const pct = Math.round(eased * 100);
      $("calcPercent").textContent = pct;
      $("calcBar").style.width = pct + "%";
      $("calcStatus").textContent = pct > 80 ? "DONE" : "RUN";
      if (t < 1) requestAnimationFrame(tick);
      else {
        setTimeout(() => {
          overlay.hidden = true;
          document.documentElement.classList.remove("modal-open");
          state.result = core.buildResult(state.progress);
          state.posterDataUrl = null;
          showResult();
        }, 180);
      }
    }
    requestAnimationFrame(tick);
  }

  function showResult() {
    if (!state.progress || !core.isComplete(state.progress)) {
      showStart();
      return;
    }
    state.version = state.progress.version;
    state.selfGender = state.progress.selfGender || "none";
    state.length = state.progress.length || state.progress.order.length;
    state.profiles = core.readProfiles();
    state.result = state.result || core.buildResult(state.progress);
    state.posterDataUrl = null;
    showView("resultView");
    renderResult();
  }

  function renderResult() {
    const r = state.result;
    state.length = r.questionCount;
    $("heroVersion").textContent =
      versionLong(r.version) +
      " · 18+ · " +
      r.questionCount +
      " 题" +
      (r.reusedCount ? "（" + r.newCount + " 新题）" : "");
    $("resultSub").textContent =
      "不是给你贴一个标签，而是把你这次回答里冒出来的词，铺成一张云图。";
    renderSpectrum(r);
    renderTendency(r);
    renderCloud(r);
    renderReasons(r);
    renderScenes(r);
    drawRadar(r.dimScores);
    renderCopy(r);
    renderNextGuide(r);
    renderCombined(r);
    $("miniCloud").textContent = r.cloud.slice(0, 8).map((t) => t.name).join(" · ");
    $("resultDisclaimer").textContent =
      "仅供娱乐，非诊断，非现实性癖鉴定。性取向是流动的，测试不能定义你；如有困惑请咨询专业人士。所有内容非露骨；所有标签默认描述成年人，不涉及现实未成年人性化内容。";
  }

  function renderSpectrum(r) {
    const s = r.spectrum;
    let cursor = 0;
    let pointer = 50;
    s.segments.forEach((seg) => {
      if (seg.key === s.dominant.key) pointer = cursor + seg.value / 2;
      cursor += seg.value;
    });
    const romance = Math.round(r.dimScores.romance.norm);
    const explore = Math.round(s.explore * 100);
    $("spectrumCard").innerHTML =
      '<div class="spectrum-top"><div><span class="level-label">LEVEL 01 / 吸引光谱</span><h2>你的光谱，更像一片正在移动的星云</h2><p>' +
      esc(r.spectrumNarrative) +
      '</p></div><div class="spectrum-dominant"><b>' +
      s.dominant.value +
      '%</b><span>' +
      esc(s.dominant.label) +
      '<br />这次最靠前</span></div></div>' +
      '<div class="spectrum-track-wrap"><div class="spectrum-pointer" style="left:' +
      clamp(pointer, 2, 98) +
      '%"></div><div class="spectrum-track">' +
      s.segments
        .map(
          (seg) =>
            '<span class="spectrum-seg" style="width:' +
            seg.value +
            "%;background:" +
            seg.color +
            '"></span>'
        )
        .join("") +
      '</div></div><div class="spectrum-labels">' +
      s.segments
        .map(
          (seg) =>
            '<span class="spectrum-label"><b><span class="swatch" style="background:' +
            seg.color +
            '"></span>' +
            esc(seg.label) +
            " " +
            seg.value +
            "%</b>" +
            (seg.key === "hetero" ? "熟悉的入口" : seg.key === "homo" ? "同频的吸引" : seg.key === "bi" ? "两种都亮" : seg.key === "pan" ? "看人不看框" : seg.key === "ace" ? "低吸引权重" : "仍在移动") +
            "</span>"
        )
        .join("") +
      '</div><div class="spectrum-meters"><div class="meter-row"><div class="meter-top"><span>更偏浪漫</span><b>' +
      romance +
      '%</b><span>更偏身体</span></div><div class="meter-track"><i style="width:' +
      romance +
      '%"></i><span class="mark" style="left:' +
      romance +
      '%"></span></div></div><div class="meter-row"><div class="meter-top"><span>更确定</span><b>探索 ' +
      explore +
      '%</b><span>更探索</span></div><div class="meter-track"><i style="width:' +
      explore +
      '%"></i><span class="mark" style="left:' +
      explore +
      '%"></span></div></div></div><p class="spectrum-foot">' +
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><path d="M12 8v4.5m0 3v.1" stroke-linecap="round"/></svg>' +
      "性取向是流动的，测试不能定义你；如有困惑请咨询专业人士。" +
      (r.selfGender === "none" ? " 未填写性别，所以用对象光谱命名。" : "") +
      "</p>";
  }

  function renderTendency(r) {
    const t = r.tendency;
    $("tendencyName").textContent = t.top.name;
    $("tendencyDesc").textContent = t.top.desc;
    $("tendencyBars").innerHTML = t.list
      .map(
        (item) =>
          '<div class="tendency-bar"><b>' +
          esc(item.name) +
          '</b><span class="bar-track"><i style="width:' +
          item.value +
          '%"></i></span><span class="bar-value">' +
          item.value +
          "</span></div>"
      )
      .join("");
    const dot = $("tendencyDot");
    const left = 8 + t.axisX * 0.84;
    const top = 8 + (100 - t.axisY) * 0.84;
    dot.style.left = clamp(left, 6, 94) + "%";
    dot.style.top = clamp(top, 6, 94) + "%";
    $("tendencyNote").textContent = t.note;
  }

  function renderCloud(r) {    const cloud = $("cloudWords");
    const mobile = window.matchMedia("(max-width: 899px)").matches;
    const list = r.cloud.slice(0, mobile ? C.mobileCloudWords : r.cloud.length);
    cloud.innerHTML = "";
    list.forEach((tag) => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "cloud-word " + tag.group;
      el.dataset.tagId = tag.id;
      const size = mobile ? Math.max(9, tag.size - 2) : tag.size;
      el.style.setProperty("--size", size + "px");
      el.style.setProperty("--y", (mobile ? tag.y * 0.35 : tag.y) + "px");
      el.style.setProperty("--r", (mobile ? tag.r * 0.5 : tag.r) + "deg");
      el.textContent = tag.name;
      if (tag.source === "ACG虚构") {
        const sup = document.createElement("sup");
        sup.textContent = "*";
        el.appendChild(sup);
      }
      cloud.appendChild(el);
    });
    $("cloudCount").innerHTML =
      list.length + " WORDS<br />" + (mobile ? "MOBILE" : "SIZE = MATCH");
  }

  function renderReasons(r) {
    $("reasonList").innerHTML = r.reasons
      .map(
        (reason, i) =>
          '<div class="reason"><span class="reason-num">0' +
          (i + 1) +
          '</span><div><h4>' +
          esc(reason.dimName) +
          " · " +
          reason.score +
          "</h4><p>" +
          esc(reason.text) +
          '</p></div><div class="reason-score">' +
          reason.score +
          '<span>/ 100</span><div class="reason-meter"><i style="width:' +
          reason.score +
          '%"></i></div></div></div>'
      )
      .join("");
  }

  function renderScenes(r) {
    let scenes = r.tags.filter((t) => t.category === "场景").slice(0, 3);
    if (scenes.length < 3) {
      scenes = scenes.concat(
        r.tags.filter((t) => t.category === "小动作").slice(0, 3 - scenes.length)
      );
    }
    $("sceneList").innerHTML = scenes
      .map(
        (tag, i) =>
          '<div class="scene-item"><span>0' +
          (i + 1) +
          "</span><div><b>" +
          esc(tag.name) +
          "</b><p>" +
          esc(tag.desc) +
          "</p></div></div>"
      )
      .join("");
  }

  function renderCopy(r) {
    $("copyQuote").innerHTML =
      esc(r.quote) + "<span>" + esc(r.quoteSub) + "</span>";
    $("copyNotes").innerHTML = r.notes
      .map(
        (n, i) =>
          '<div class="copy-note"><span class="mark">0' +
          (i + 1) +
          "</span><div><b>" +
          esc(n.title) +
          "</b><p>" +
          esc(n.text) +
          "</p></div></div>"
      )
      .join("");
  }

  function renderNextGuide(r) {
    const guide = $("nextGuide");
    const other = otherVersion(r.version);
    const both = !!(state.profiles.M && state.profiles.F);
    if (both) {
      $("nextGuideTitle").textContent = "两边都测完了";
      $("nextGuideText").textContent =
        "下面多出一张「双视角合并云图」：把女生视角和男生视角的两次结果叠在一起，看看哪些词在两边都亮。";
      $("nextGuideBtn").textContent = "看双视角结果";
      $("nextGuideBtn").dataset.action = "combined";
    } else {
      $("nextGuideTitle").textContent =
        "你完成了「" + versionShort(r.version) + "」";
      $("nextGuideText").textContent =
        "要不要再测一次「" + versionShort(other) + "」？两次都完成后，会多输出一张两性视角结合的结果。";
      $("nextGuideBtn").textContent = "再测" + versionShort(other);
      $("nextGuideBtn").dataset.action = "other";
    }
    guide.hidden = false;
  }

  function renderCombined(r) {
    const section = $("combinedSection");
    const M = state.profiles.M;
    const F = state.profiles.F;
    if (!M || !F) {
      section.hidden = true;
      return;
    }
    const a = core.buildResult(M);
    const b = core.buildResult(F);
    const map = new Map();
    [...a.tags, ...b.tags].forEach((tag) => {
      const old = map.get(tag.name);
      if (!old) {
        map.set(tag.name, { ...tag, total: tag.score, count: 1 });
      } else {
        old.total += tag.score;
        old.count += 1;
      }
    });
    const merged = [...map.values()]
      .map((tag) => ({ ...tag, score: Math.round(tag.total / tag.count) }))
      .sort((x, y) => y.score - x.score)
      .slice(0, 24)
      .map((tag, index) => ({
        ...tag,
        size: core.sizeForRank(index),
        y: Math.round(Math.sin(index * 1.5) * 6),
        r: Number((Math.cos(index * 1.2) * 1.2).toFixed(1)),
      }));
    const cloud = $("combinedWords");
    cloud.innerHTML = "";
    merged.forEach((tag) => {
      const el = document.createElement("span");
      el.className = "cloud-word " + tag.group;
      el.style.setProperty("--size", tag.size + "px");
      el.style.setProperty("--y", tag.y + "px");
      el.style.setProperty("--r", tag.r + "deg");
      el.textContent = tag.name;
      if (tag.source === "ACG虚构") {
        const sup = document.createElement("sup");
        sup.textContent = "*";
        el.appendChild(sup);
      }
      cloud.appendChild(el);
    });
    $("combinedCount").innerHTML = merged.length + " WORDS<br />BLENDED";
    $("combinedNote").textContent =
      "两次视角重合词 · 字号 = 平均匹配度。不是身份判断，只是把两次回答叠在一起看。";
    section.hidden = false;
  }

  function drawRadar(dimScores) {
    const svg = $("resultRadar");
    const NS = "http://www.w3.org/2000/svg";
    const labels = INT.dimensions.map((d) => d.short);
    const values = INT.dimensions.map((d) => dimScores[d.id].norm);
    const width = 360, height = 330, cx = 180, cy = 160, radius = 104, labelR = 126;
    const el = (tag, attrs) => {
      const n = document.createElementNS(NS, tag);
      Object.entries(attrs || {}).forEach(([k, v]) => n.setAttribute(k, String(v)));
      return n;
    };
    const polar = (r, i) => {
      const a = ((360 / labels.length) * i - 90) * (Math.PI / 180);
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    };
    const polygon = (r) => labels.map((_, i) => polar(r, i).join(",")).join(" ");
    svg.setAttribute("viewBox", "0 0 360 330");
    svg.innerHTML = "";
    [0.25, 0.5, 0.75, 1].forEach((level, i) => {
      svg.appendChild(el("polygon", {
        points: polygon(radius * level),
        fill: i === 3 ? "rgba(246,217,213,.035)" : "none",
        stroke: i === 3 ? "rgba(246,217,213,.3)" : "rgba(246,217,213,.12)",
        "stroke-width": i === 3 ? 1 : 0.8,
        "stroke-dasharray": i === 1 ? "2 3" : "none",
      }));
    });
    labels.forEach((_, i) => {
      const [x, y] = polar(radius, i);
      svg.appendChild(el("line", {
        x1: cx, y1: cy, x2: x, y2: y,
        stroke: "rgba(246,217,213,.12)", "stroke-width": 0.8,
      }));
    });
    const points = values.map((v, i) => polar((v / 100) * radius, i).join(",")).join(" ");
    svg.appendChild(el("polygon", {
      points, fill: "rgba(231,138,155,.2)", stroke: "#e78a9b",
      "stroke-width": 1.8, "stroke-linejoin": "round",
    }));
    values.forEach((v, i) => {
      const [x, y] = polar((v / 100) * radius, i);
      svg.appendChild(el("circle", {
        cx: x, cy: y, r: 2.4, fill: "#f6d9d5", stroke: "#2a1722", "stroke-width": 0.8,
      }));
    });
    const max = Math.max(...values);
    labels.forEach((label, i) => {
      const [x, y] = polar(labelR, i);
      const a = ((360 / labels.length) * i - 90) * (Math.PI / 180);
      const cos = Math.cos(a);
      const text = el("text", {
        x, y,
        "text-anchor": cos > 0.24 ? "start" : cos < -0.24 ? "end" : "middle",
        "dominant-baseline": "middle",
        fill: values[i] === max ? "#fbf2e7" : "#b99ba7",
        "font-family": "'Microsoft YaHei','PingFang SC','Segoe UI',sans-serif",
        "font-size": 8.6,
        "font-weight": values[i] === max ? 800 : 600,
      });
      text.textContent = label;
      svg.appendChild(text);
    });
  }

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  function findTag(id) {
    return state.result?.tags.find((t) => t.id === id);
  }

  function openTag(id) {
    const tag = findTag(id);
    if (!tag) return;
    const related = core.getTagDetail(tag, state.result.dimScores).related;
    $("tagModalBody").innerHTML =
      '<div class="tag-detail-head"><div><span class="tag-detail-cat">' +
      esc(tag.category) +
      " / " +
      esc(tag.source) +
      '</span><h2>' +
      esc(tag.name) +
      '</h2></div><div class="tag-detail-score">' +
      tag.score +
      "%</div></div>" +
      '<p class="tag-detail-desc">' +
      esc(tag.desc) +
      "</p>" +
      '<div class="tag-detail-row"><b>所属类别</b><span>' +
      esc(tag.category) +
      " · " +
      esc(C.groupLabels[tag.group]) +
      "</span></div>" +
      '<div class="tag-detail-row"><b>匹配依据</b><span>更接近的维度：' +
      esc(related || "—") +
      "。字号/百分比只表示这次回答的相近程度，不排主次。</span></div>" +
      '<div class="tag-detail-row"><b>说明</b><span>' +
      (tag.source === "ACG虚构"
        ? "ACG 虚构审美，不代表现实要求。"
        : "审美描述，不等同于现实身份或对某个人的判断。") +
      "</span></div>" +
      (tag.ageNote
        ? '<p class="tag-detail-note">' + esc(tag.ageNote) + "<br />" + esc(tag.consentNote) + "</p>"
        : '<p class="tag-detail-note">所有标签默认描述成年人。仅限 18+ 成人向娱乐。</p>');
    openModal("tagModal");
  }

  function clientShareText() {
    const r = state.result;
    const top = r.cloud.slice(0, 12).map((t) => t.name).join(" · ");
    return (
      "我的亲密偏好云图：" +
      top +
      "\n" +
      r.spectrumNarrative +
      "\n仅供娱乐，非诊断，非现实性癖鉴定。"
    );
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch { ok = false; }
      area.remove();
      return ok;
    }
  }

  function openPoster() {
    if (!state.result) return;
    try {
      state.posterDataUrl = state.posterDataUrl || INT.poster.generate(state.result);
      $("posterImage").src = state.posterDataUrl;
      openModal("posterModal");
    } catch (error) {
      console.error(error);
      toast("海报生成失败，请换一个浏览器再试");
    }
  }

  function downloadPoster() {
    if (!state.posterDataUrl) return;
    const a = document.createElement("a");
    a.href = state.posterDataUrl;
    a.download = "绯色星图-偏好云图-" + state.result.version + ".png";
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast("海报已开始下载");
  }

  async function sharePoster() {
    if (!state.posterDataUrl) return;
    try {
      const blob = await (await fetch(state.posterDataUrl)).blob();
      const file = new File([blob], "绯色星图-偏好云图.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: "我的偏好云图", text: "仅供娱乐。 " });
        return;
      }
    } catch (error) {
      console.error(error);
    }
    downloadPoster();
  }

  /* -------------------- events -------------------- */
  function bind() {
    state.resumeAfterAge = false;
    document.querySelectorAll("[data-version]").forEach((card) => {
      card.addEventListener("click", () => {
        state.pendingVersion = card.dataset.version;
        state.resumeAfterAge = false;
        state.reuseFrom = null;
        $("ageVersionLabel").textContent = versionLabel(state.pendingVersion);
        $("ageConfirm").checked = false;
        $("ageEnterBtn").disabled = true;
        openModal("ageModal");
        setTimeout(() => $("ageConfirm").focus(), 40);
      });
    });

    document.querySelectorAll("[data-self]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selfGender = btn.dataset.self;
        updateSelfButtons();
        try { sessionStorage.setItem(C.selfGenderKey, state.selfGender); } catch {}
      });
    });

    document.querySelectorAll("[data-length]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.length = Number(btn.dataset.length);
        updateLengthButtons();
      });
    });

    $("ageConfirm").addEventListener("change", () => {
      $("ageEnterBtn").disabled = !$("ageConfirm").checked;
    });
    $("ageEnterBtn").addEventListener("click", () => {
      if (!$("ageConfirm").checked || !state.pendingVersion) return;
      core.confirmAge();
      closeModal("ageModal");
      if (state.resumeAfterAge) {
        state.resumeAfterAge = false;
        if (core.isComplete(state.progress)) showResult();
        else showQuiz();
        return;
      }
      startQuiz(state.pendingVersion, state.reuseFrom);
    });
    $("ageBackBtn").addEventListener("click", () => {
      state.resumeAfterAge = false;
      closeModal("ageModal");
    });
    $("closeAgeModal").addEventListener("click", () => {
      state.resumeAfterAge = false;
      closeModal("ageModal");
    });

    $("quizBackHome").addEventListener("click", (e) => {
      e.preventDefault();
      core.saveProgress(state.progress);
      showStart();
    });
    $("pauseBtn").addEventListener("click", () => {
      core.saveProgress(state.progress);
      showStart();
      toast("进度已保存，可点“继续”");
    });
    $("backBtn").addEventListener("click", goBack);
    $("likert").addEventListener("click", (e) => {
      const btn = e.target.closest(".likert-option");
      if (btn) choose(Number(btn.dataset.value));
    });
    document.addEventListener("keydown", (e) => {
      if (!$("quizView").hidden && !state.locked && /^[1-5]$/.test(e.key)) {
        choose(Number(e.key));
      }
      if (e.key === "Escape") {
        document.querySelectorAll(".modal-backdrop.is-open").forEach((el) => closeModal(el.id));
      }
    });

    $("resumeBtn").addEventListener("click", openResume);
    $("clearBtn").addEventListener("click", () => {
      core.clearProgress();
      core.clearProfiles();
      state.progress = null;
      state.result = null;
      state.profiles = {};
      renderResume();
      toast("本机进度已清除");
    });

    $("cloudWords").addEventListener("click", (e) => {
      const word = e.target.closest("[data-tag-id]");
      if (word) openTag(word.dataset.tagId);
    });

    $("posterBtn").addEventListener("click", openPoster);
    $("posterBtn2").addEventListener("click", openPoster);
    $("downloadPosterBtn").addEventListener("click", downloadPoster);
    $("sharePosterBtn").addEventListener("click", sharePoster);
    $("copyPosterBtn").addEventListener("click", async () => {
      const ok = await copyText(clientShareText());
      toast(ok ? "分享文案已复制" : "复制失败");
    });
    $("copyBtn").addEventListener("click", async () => {
      const ok = await copyText(clientShareText());
      toast(ok ? "分享文案已复制" : "复制失败");
    });

    $("retestBtn").addEventListener("click", () => openModal("confirmModal"));
    $("confirmResetBtn").addEventListener("click", () => {
      if (state.version) core.clearProfile(state.version);
      core.clearProgress();
      state.progress = null;
      state.result = null;
      state.posterDataUrl = null;
      closeModal("confirmModal");
      showStart();
    });

    $("nextGuideBtn").addEventListener("click", () => {
      if ($("nextGuideBtn").dataset.action === "combined") {
        $("combinedSection").scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      const other = otherVersion(state.version);
      state.pendingVersion = other;
      state.resumeAfterAge = false;
      state.reuseFrom = state.profiles[state.version] || null;
      $("ageVersionLabel").textContent = versionLabel(other);
      $("ageConfirm").checked = false;
      $("ageEnterBtn").disabled = true;
      openModal("ageModal");
      setTimeout(() => $("ageConfirm").focus(), 40);
    });

    document.querySelectorAll("[data-close]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.close));
    });
    document.querySelectorAll(".modal-backdrop").forEach((modal) => {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeModal(modal.id);
      });
    });
  }

  function init() {
    bind();
    state.profiles = core.readProfiles();
    const p = core.loadProgress();
    if (p) {
      state.progress = p;
      state.version = p.version;
      state.selfGender = p.selfGender || "none";
      state.length = p.order.length;
      updateSelfButtons();
      updateLengthButtons();
      if (core.isComplete(p) && core.ageConfirmed()) {
        showResult();
        return;
      }
    }
    showStart();
    const errors = core.validateData();
    if (errors.length) {
      console.error("数据校验失败", errors);
      toast("数据文件有问题，请打开控制台查看");
    }
  }

  init();
})();
