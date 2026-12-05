/* 结果页：渲染双主标签、原因、雷达、徽章墙、标签说明与海报。 */
(function () {
  "use strict";
  const ST = (window.ST = window.ST || {});
  const core = ST.core;
  const ui = ST.ui;

  const progress = core.loadProgress();
  if (!progress || !core.isComplete(progress)) {
    window.location.replace("index.html");
    return;
  }

  let result;
  try {
    result = core.buildResult(progress.answers);
  } catch (error) {
    console.error(error);
    document.getElementById("resultMain").innerHTML =
      '<div class="error-panel"><h2>结果生成失败</h2><p>数据文件可能有一处配置错误。请打开控制台查看详细信息，或回到首页重新开始。</p><a class="btn btn-primary" href="index.html">回到首页</a></div>';
    return;
  }

  const tagById = new Map();
  [...result.primary, ...result.secondary].forEach((tag) => tagById.set(tag.id, tag));

  let posterDataUrl = null;
  const $ = (id) => document.getElementById(id);

  function catKey(tag) {
    return tag.category;
  }

  function catNotice(tag) {
    if (tag.category === "A") return "A 类 · 现实思想谱系参考，仅供娱乐，非政治身份认定";
    if (tag.category === "B") return "B 类 · 虚构/亚文化，来源语境见标签说明";
    if (tag.category === "C") return "C 类 · 娱乐原型，不构成人格判断";
    if (tag.category === "D") return "D 类 · 混合彩蛋，不是独立现实立场";
    return "E 类 · 中性维度，只描述这次回答的倾向";
  }

  function primaryCard(tag, side, index) {
    const c = ST.ui.cat(tag.category);
    const flags = [];
    if (tag.complementary) flags.push("互补位");
    if (tag.lowConfidence) flags.push("低置信度");
    return (
      '<article class="primary-card ' +
      side +
      " cat-" +
      catKey(tag).toLowerCase() +
      '-card primary-clickable" data-tag-id="' +
      tag.id +
      '" tabindex="0" role="button" aria-label="查看' +
      ui.escapeHTML(tag.name) +
      '的标签说明">' +
      '<div class="pc-inner">' +
      '<div class="pc-top">' +
      ui.catBadge(catKey(tag)) +
      '<span class="pc-index">PRIMARY / 0' +
      index +
      (flags.length ? " · " + flags.join(" · ") : "") +
      "</span></div>" +
      '<div class="pc-icon">' +
      ui.catIcon(catKey(tag)) +
      "</div>" +
      '<h2 class="pc-name">' +
      ui.escapeHTML(tag.name) +
      "</h2>" +
      '<div class="pc-en">' +
      ui.escapeHTML(tag.en) +
      "</div>" +
      '<p class="pc-desc">' +
      ui.escapeHTML(tag.summary) +
      "</p>" +
      '<div class="pc-score-row"><div class="pc-score"><b>' +
      tag.score +
      '</b><span>%</span></div><div class="pc-match-label">加权维度<br />相似度</div></div>' +
      '<div class="pc-bar"><i style="width:' +
      tag.score +
      '%"></i></div>' +
      '<div class="pc-foot">' +
      ui.escapeHTML(catNotice(tag)) +
      "</div>" +
      "</div></article>"
    );
  }

  function renderHero() {
    const p1 = result.primary[0];
    const p2 = result.primary[1];
    const stage = $("dualStage");
    stage.innerHTML =
      primaryCard(p1, "left", 1) +
      '<div class="dual-connector">×<small>共生</small></div>' +
      primaryCard(p2, "right", 2);

    $("taglineText").innerHTML =
      "<b>" +
      ui.escapeHTML(p1.name) +
      " × " +
      ui.escapeHTML(p2.name) +
      "：</b>" +
      ui.escapeHTML(result.tagline);

    if (result.lowSignal) {
      const note = $("lowSignalNote");
      note.hidden = false;
      note.innerHTML =
        "<b>星图还没完全显影：</b>" +
        (result.straightLine
          ? "你这次的回答高度一致，系统很难区分不同维度。它仍然是一个娱乐结果，但更建议重测一次。"
          : "你这次回答的维度分布比较平，标签区分度有限。可以当娱乐结果，也可以重测一次。");
    }

    if ([p1, p2].some((t) => t.category === "B")) {
      const tags = document.querySelector(".result-hero-tags");
      if (tags) {
        const chip = document.createElement("span");
        chip.className = "hero-chip important";
        chip.textContent = "含虚构/亚文化标签";
        tags.appendChild(chip);
      }
    }

    document.title =
      "你的双星：" + p1.name + " × " + p2.name + " · 光谱双星";
    $("miniPosterTitle").innerHTML = "我的<br />思想双星";
    $("miniPosterNote").textContent =
      p1.name + " " + p1.score + "% · " + p2.name + " " + p2.score + "%";
  }

  function renderReasons() {
    const wrap = $("reasons");
    wrap.innerHTML = result.reasons
      .map(
        (reason, index) =>
          '<div class="reason-row">' +
          '<span class="reason-num">0' +
          (index + 1) +
          "</span>" +
          '<div class="reason-body"><h3>' +
          ui.escapeHTML(reason.dimName) +
          " · " +
          ui.escapeHTML(reason.pole) +
          '<span class="reason-tag">→ ' +
          ui.escapeHTML(reason.tagName) +
          "</span></h3>" +
          "<p>" +
          ui.escapeHTML(reason.text) +
          "</p>" +
          '<span class="reason-quote">关键题：' +
          ui.escapeHTML(reason.question) +
          "</span></div>" +
          '<div class="reason-score"><b>' +
          reason.score +
          '</b><span> / 100</span><div class="reason-meter"><i style="width:' +
          reason.score +
          '%"></i></div></div></div>'
      )
      .join("");
  }

  function renderBadges() {
    const wrap = $("badgeWall");
    if (!result.secondary.length) {
      wrap.innerHTML = '<div class="badge-empty"><b>未触发副标签</b>这次回答没有足够接近的副标签。</div>';
    } else {
      wrap.innerHTML = result.secondary
        .map(
          (tag) =>
            '<article class="badge-item cat-' +
            catKey(tag).toLowerCase() +
            ' badge-clickable" data-tag-id="' +
            tag.id +
            '" tabindex="0" role="button" aria-label="查看' +
            ui.escapeHTML(tag.name) +
            '的标签说明"><div class="bi-inner"><div class="bi-top"><span class="bi-cat">' +
            catKey(tag) +
            " · " +
            ST.ui.cat(catKey(tag)).name +
            '</span><span class="bi-score">' +
            tag.score +
            "%</span></div>" +
            '<h3 class="bi-name">' +
            ui.escapeHTML(tag.name) +
            "</h3>" +
            '<p class="bi-desc">' +
            ui.escapeHTML(tag.summary || tag.oneLine || tag.desc) +
            "</p></div><span class=\"bi-line\"></span></article>"
        )
        .join("");
    }
    $("secondaryCount").innerHTML =
      result.secondary.length + " TAGS<br />MATCHED";
  }

  function renderDimensions() {
    $("dimensionGrid").innerHTML = ST.dimensions
      .map((d) => {
        const dim = result.dimScores[d.id];
        const score = Math.round(dim.norm);
        const high = Math.abs(dim.norm - 50) >= 18;
        return (
          '<div class="dimension-item ' +
          (high ? "high" : "") +
          '" title="' +
          ui.escapeHTML(dim.poleLabel) +
          '">' +
          '<div class="dim-top"><span class="dim-name">' +
          ui.escapeHTML(d.name) +
          "<small>" +
          ui.escapeHTML(dim.poleLabel) +
          '</small></span><span class="dim-score">' +
          score +
          '</span></div><div class="dim-track"><i style="width:' +
          score +
          '%"></i></div></div>'
        );
      })
      .join("");
  }

  function renderCopy() {
    $("copyQuote").innerHTML =
      ui.escapeHTML(result.quote) +
      "<span>" +
      ui.escapeHTML(result.quoteSub) +
      "</span>";
    $("copyNotes").innerHTML = result.notes
      .map(
        (note, index) =>
          '<div class="copy-note"><span class="note-mark">0' +
          (index + 1) +
          "</span><div><b>" +
          ui.escapeHTML(note.title) +
          "</b><p>" +
          ui.escapeHTML(note.text) +
          "</p></div></div>"
      )
      .join("");
  }

  function renderProfile() {
    const head = $("profileHead");
    const body = $("profileBody");
    const tag = result.profileTag;
    if (tag) {
      head.innerHTML =
        '<div><span class="section-label"><span class="sq"></span>ARCHETYPE FILE</span><h2>' +
        ui.escapeHTML(tag.name) +
        ' · 角色档案</h2><p>C 类娱乐原型，不是人格类型，也不是 MBTI 结果。</p></div>' +
        ui.catBadge("C", "profile-cat");
      body.innerHTML =
        '<div class="profile-grid">' +
        '<div class="profile-quote"><span>口头禅</span>“' +
        ui.escapeHTML(tag.profile.catchphrase) +
        '”</div>' +
        '<div class="profile-item"><b>优势</b><p>' +
        ui.escapeHTML(tag.profile.strengths) +
        '</p></div><div class="profile-item"><b>盲点</b><p>' +
        ui.escapeHTML(tag.profile.blindSpot) +
        '</p></div><div class="profile-item"><b>相处建议</b><p>' +
        ui.escapeHTML(tag.profile.social) +
        '</p></div><div class="profile-mapping"><span>娱乐化映射</span>' +
        ui.escapeHTML(tag.profile.mapping) +
        "<small>" +
        ui.escapeHTML(tag.profile.mappingNote) +
        "</small></div></div>";
    } else {
      const p1 = result.primary[0];
      const p2 = result.primary[1];
      head.innerHTML =
        '<div><span class="section-label"><span class="sq"></span>DUO FILE</span><h2>双星档案</h2><p>这次没有抽到 C 类原型，下面是两个主标签的速写。</p></div>';
      body.innerHTML =
        '<div class="profile-grid duo-fallback">' +
        '<div class="profile-quote"><span>双星标语</span>“' +
        ui.escapeHTML(result.tagline) +
        '”</div>' +
        '<div class="profile-item"><b>' +
        ui.escapeHTML(p1.name) +
        "</b><p>" +
        ui.escapeHTML(p1.oneLine) +
        '</p></div><div class="profile-item"><b>' +
        ui.escapeHTML(p2.name) +
        "</b><p>" +
        ui.escapeHTML(p2.oneLine) +
        '</p></div></div>';
    }
  }

  function sourceBody(tag) {
    if (tag.category === "A") {
      return (
        "<p><b>定义：</b>" +
        ui.escapeHTML(tag.definition) +
        "</p><p><b>来源语境：</b>" +
        ui.escapeHTML(tag.sourceContext) +
        "</p><p><b>常被概括为：</b>" +
        ui.escapeHTML(tag.coreClaims.join("；")) +
        "</p><p><b>常见误解：</b>" +
        ui.escapeHTML(tag.misunderstandings.join("；")) +
        "</p><p><b>近邻标签：</b>" +
        ui.escapeHTML(tag.neighbors.join(" · ")) +
        "</p>"
      );
    }
    if (tag.category === "B") {
      return (
        "<p><b>属性：</b>" +
        ui.escapeHTML(tag.nature) +
        "</p><p><b>定义：</b>" +
        ui.escapeHTML(tag.definition) +
        "</p><p><b>来源语境：</b>" +
        ui.escapeHTML(tag.sourceContext) +
        "</p><p><b>边界：</b>不对应现实组织、政党或政治主张。</p>"
      );
    }
    if (tag.category === "C") {
      return (
        "<p><b>属性：</b>原创娱乐原型，不是心理学人格类型。</p><p><b>画像：</b>" +
        ui.escapeHTML(tag.summary) +
        "</p><p><b>娱乐化映射：</b>" +
        ui.escapeHTML(tag.profile.mapping) +
        "（" +
        ui.escapeHTML(tag.profile.mappingNote) +
        "）</p>"
      );
    }
    if (tag.category === "D") {
      return (
        "<p><b>组合方式：</b>" +
        ui.escapeHTML(tag.combination || "") +
        "</p><p><b>定义：</b>" +
        ui.escapeHTML(tag.definition) +
        "</p><p><b>来源语境：</b>" +
        ui.escapeHTML(tag.sourceContext) +
        "</p>"
      );
    }
    return "<p>" + ui.escapeHTML(tag.desc || tag.summary || "") + "</p>";
  }

  function renderSources() {
    const list = [];
    const seen = new Set();
    [...result.primary, ...result.secondary.filter((t) => t.category === "B")].forEach(
      (tag) => {
        if (!tag || seen.has(tag.id)) return;
        seen.add(tag.id);
        list.push(tag);
      }
    );
    $("sourceList").innerHTML = list
      .map(
        (tag, index) =>
          '<details class="source-item source-' +
          catKey(tag).toLowerCase() +
          '"' +
          (index === 0 ? " open" : "") +
          "><summary class=\"source-summary\"><span class=\"src-icon\">" +
          catKey(tag) +
          '</span><span class="src-name">' +
          ui.escapeHTML(tag.name) +
          " · " +
          ui.escapeHTML(ST.ui.cat(catKey(tag)).name) +
          '</span><span class="src-type">' +
          ui.escapeHTML(ST.ui.cat(catKey(tag)).en) +
          '</span><svg class="chevron" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6" stroke-linecap="round" stroke-linejoin="round"/></svg></summary><div class="source-body">' +
          sourceBody(tag) +
          "</div></details>"
      )
      .join("");
    $("sourceDisclaimer").innerHTML =
      "<b>结果仅基于你的回答做模式匹配，仅供娱乐，不代表对你的政治身份、人格或心理状态做定论。</b> " +
      "现实思想谱系参考，仅供娱乐，非政治身份认定。虚构/亚文化标签均有独立徽章与来源语境。星座 / MBTI 映射仅娱乐化比喻，不具科学依据。";
  }

  function renderFooter() {
    $("footerResultDisclaimer").textContent = ST.copy.resultDisclaimer + " ";
    $("footerCode").innerHTML =
      "SPECTRUM TWIN / v1.0<br />RESULT ID: " +
      ui.escapeHTML(result.resultCode) +
      "<br />NO SERVER · NO TRACKING<br /><span class=\"credit\">MADE BY LUOYE</span>";
  }

  function findTag(id) {
    return tagById.get(id) || null;
  }

  function openTag(id) {
    const tag = findTag(id);
    if (!tag) return;
    $("tagModalBody").innerHTML = core.renderTagDetail(tag);
    ui.openModal("tagModal");
  }

  function openPoster() {
    try {
      if (!posterDataUrl) {
        posterDataUrl = ST.poster.generate(result);
      }
      $("posterImage").src = posterDataUrl;
      ui.openModal("posterModal");
    } catch (error) {
      console.error(error);
      ui.toast("海报生成失败，请换一个浏览器再试");
    }
  }

  function downloadPoster() {
    if (!posterDataUrl) return;
    const a = document.createElement("a");
    a.href = posterDataUrl;
    a.download =
      "光谱双星-" +
      result.primary[0].name +
      "-" +
      result.primary[1].name +
      ".png";
    document.body.appendChild(a);
    a.click();
    a.remove();
    ui.toast("海报已开始下载");
  }

  async function sharePoster() {
    if (!posterDataUrl) return;
    try {
      const blob = await (await fetch(posterDataUrl)).blob();
      const file = new File([blob], "光谱双星-分享海报.png", {
        type: "image/png",
      });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: "我的光谱双星",
          text:
            "我的思想双星：" +
            result.primary[0].name +
            " × " +
            result.primary[1].name +
            "。仅供娱乐。",
        });
        return;
      }
    } catch (error) {
      console.error(error);
    }
    downloadPoster();
  }

  async function copyShareText() {
    const p1 = result.primary[0];
    const p2 = result.primary[1];
    const url = location.protocol.startsWith("http")
      ? location.origin + location.pathname
      : "光谱双星（本地文件）";
    const text =
      "我的思想双星：" +
      p1.name +
      " " +
      p1.score +
      "% × " +
      p2.name +
      " " +
      p2.score +
      "%\n" +
      result.tagline +
      "\n" +
      url +
      "\n仅供娱乐，不代表真实政治身份、人格或心理状态。";
    const ok = await ui.copyText(text);
    ui.toast(ok ? "分享文案已复制" : "复制失败，请手动选择文本");
  }

  function bind() {
    ui.bindModals();
    $("dualStage").addEventListener("click", (event) => {
      const card = event.target.closest("[data-tag-id]");
      if (card) openTag(card.getAttribute("data-tag-id"));
    });
    $("dualStage").addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      const card = event.target.closest("[data-tag-id]");
      if (card) {
        event.preventDefault();
        openTag(card.getAttribute("data-tag-id"));
      }
    });
    $("badgeWall").addEventListener("click", (event) => {
      const badge = event.target.closest("[data-tag-id]");
      if (badge) openTag(badge.getAttribute("data-tag-id"));
    });
    $("badgeWall").addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      const badge = event.target.closest("[data-tag-id]");
      if (badge) {
        event.preventDefault();
        openTag(badge.getAttribute("data-tag-id"));
      }
    });

    $("posterBtn").addEventListener("click", openPoster);
    $("openPosterBtn").addEventListener("click", openPoster);
    $("miniPoster").addEventListener("click", openPoster);
    $("downloadPosterBtn").addEventListener("click", downloadPoster);
    $("sharePosterBtn").addEventListener("click", sharePoster);
    $("copyShareBtn").addEventListener("click", copyShareText);

    $("retestBtn").addEventListener("click", () => ui.openModal("confirmModal"));
    $("confirmRetestBtn").addEventListener("click", () => {
      core.clearProgress();
      window.location.href = "index.html";
    });
  }

  renderHero();
  renderReasons();
  ST.radar.draw($("resultRadar"), result.dimScores);
  renderBadges();
  renderDimensions();
  renderCopy();
  renderProfile();
  renderSources();
  renderFooter();
  bind();

  const errors = core.validateData();
  if (errors.length) {
    console.error("光谱双星数据校验失败", errors);
    ui.toast("数据文件有问题，请打开控制台查看");
  }
})();
