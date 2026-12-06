/* 首页：标签图鉴、示例卡、开始/继续/重测。 */
(function () {
  "use strict";
  const ST = (window.ST = window.ST || {});
  const core = ST.core;
  const ui = ST.ui;

  let progress = core.loadProgress();
  let modalMode = "new";

  const startBtn = document.getElementById("startBtn");
  const resumeBtn = document.getElementById("resumeBtn");
  const resumeNote = document.getElementById("resumeNote");
  const modalStartBtn = document.getElementById("modalStartBtn");
  const modalResetBtn = document.getElementById("modalResetBtn");
  const modalSavedNote = document.getElementById("modalSavedNote");
  const startModal = document.getElementById("startModal");

  function renderSampleCard(el, tag, index) {
    if (!el || !tag) return;
    const c = ST.ui.cat(tag.category);
    el.innerHTML =
      '<div class="demo-card-top">' +
      ui.catBadge(tag.category) +
      '<span class="demo-card-index">' +
      String(index).padStart(2, "0") +
      "</span></div>" +
      '<div class="demo-icon">' +
      ui.catIcon(tag.category) +
      "</div>" +
      '<h2 class="demo-name">' +
      ui.escapeHTML(tag.name) +
      "</h2>" +
      '<div class="demo-en">' +
      ui.escapeHTML(tag.en) +
      "</div>" +
      '<div class="demo-score"><b>' +
      (tag.category === "A" ? "86" : "82") +
      '</b><span>% 匹配</span></div>' +
      '<div class="demo-bar"><i style="width:' +
      (tag.category === "A" ? "86" : "82") +
      '%"></i></div>';
  }

  function renderCategories() {
    const grid = document.getElementById("categoryGrid");
    if (!grid) return;
    const eCount = ST.dimensions.length * 2;
    const meta = [
      {
        key: "A",
        title: "现实思想谱系",
        desc: "中性定义、来源语境、常见误解、近邻标签。结果页固定写“非政治身份认定”。",
        samples: ST.tags.filter((t) => t.category === "A").slice(0, 3),
        count: ST.tags.filter((t) => t.category === "A").length,
      },
      {
        key: "B",
        title: "虚构 / 亚文化",
        desc: "科幻、游戏、网络亚文化里的标签。紫色虚线 + 斜纹 + 来源语境，绝不和现实标签混排。",
        samples: ST.tags.filter((t) => t.category === "B").slice(0, 3),
        count: ST.tags.filter((t) => t.category === "B").length,
      },
      {
        key: "C",
        title: "娱乐原型",
        desc: "网络人格式原型：性格画像、口头禅、优势、盲点、相处建议，外加娱乐化星座/MBTI 映射。",
        samples: ST.tags.filter((t) => t.category === "C").slice(0, 3),
        count: ST.tags.filter((t) => t.category === "C").length,
      },
      {
        key: "D",
        title: "混合彩蛋",
        desc: "两个标签组合出来的彩蛋，只在副标签或隐藏结果出现；不是独立现实立场。",
        samples: ST.tags.filter((t) => t.category === "D").slice(0, 3),
        count: ST.tags.filter((t) => t.category === "D").length,
      },
      {
        key: "E",
        title: "中性维度",
        desc: "只描述倾向，不是身份。比如“未来尺度偏好”“制度审慎”，用 0–100 表示这次回答的方向。",
        samples: ST.dimensions.slice(0, 3).map((d) => ({ name: d.highTag })),
        count: eCount,
      },
    ];

    grid.innerHTML = meta
      .map(
        (m) =>
          '<article class="category-card cat-' +
          m.key.toLowerCase() +
          '">' +
          '<div class="category-top">' +
          ui.catBadge(m.key) +
          '<span class="category-count">' +
          m.count +
          " 个</span></div>" +
          "<h3>" +
          m.title +
          "</h3><p>" +
          m.desc +
          '</p><div class="category-samples">' +
          m.samples
            .map((s) => "<span>" + ui.escapeHTML(s.name) + "</span>")
            .join("") +
          "</div></article>"
      )
      .join("");
  }

  function refresh() {
    progress = core.loadProgress();
    const count = core.answeredCount(progress);
    const complete = count === ST.questions.length && progress;

    if (complete) {
      modalMode = "view";
      startBtn.innerHTML =
        '查看上次结果 <svg class="arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      resumeNote.hidden = false;
      resumeNote.innerHTML =
        "上次已完成 · 结果仍然只保存在本机。 <button type=\"button\" id=\"clearProgress\">清除记录</button>";
      modalStartBtn.textContent = "我已知晓，查看上次结果";
      modalResetBtn.hidden = false;
      modalSavedNote.hidden = false;
      modalSavedNote.textContent = "你已有一次完成的结果。重新开始会清空本机记录。";
    } else if (count > 0) {
      modalMode = "resume";
      startBtn.innerHTML =
        "继续上次 · 已答 " +
        count +
        "/" +
        ST.questions.length +
        ' <svg class="arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      resumeNote.hidden = false;
      resumeNote.innerHTML =
        "上次答到 " +
        count +
        "/" +
        ST.questions.length +
        " · 仅保存在本机。 <button type=\"button\" id=\"clearProgress\">清除</button>";
      modalStartBtn.textContent = "我已知晓，继续上次";
      modalResetBtn.hidden = false;
      modalSavedNote.hidden = false;
      modalSavedNote.textContent =
        "上次答到 " + count + "/" + ST.questions.length + "，继续会从下一题开始。";
    } else {
      modalMode = "new";
      startBtn.innerHTML =
        '开始 48 题 · 约 6 分钟 <svg class="arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      resumeNote.hidden = true;
      resumeNote.textContent = "";
      modalStartBtn.textContent = "我已知晓，开始娱乐测试";
      modalResetBtn.hidden = true;
      modalSavedNote.hidden = true;
    }
    resumeBtn.hidden = true;

    const clear = document.getElementById("clearProgress");
    if (clear) {
      clear.addEventListener("click", () => {
        core.clearProgress();
        ui.toast("本机答题记录已清除");
        refresh();
      });
    }
  }

  function startNew() {
    const fresh = core.createProgress();
    core.saveProgress(fresh);
    window.location.href = "quiz.html";
  }

  if (startBtn) {
    startBtn.addEventListener("click", () => ui.openModal("startModal"));
  }

  if (modalStartBtn) {
    modalStartBtn.addEventListener("click", () => {
      if (modalMode === "view") {
        window.location.href = "result.html";
        return;
      }
      if (modalMode === "resume" && progress) {
        window.location.href = "quiz.html";
        return;
      }
      startNew();
    });
  }

  if (modalResetBtn) {
    modalResetBtn.addEventListener("click", startNew);
  }

  ui.bindModals();
  renderSampleCard(
    document.getElementById("sampleCardA"),
    ST.tags.find((t) => t.id === "ecologism") || ST.tags.find((t) => t.category === "A"),
    1
  );
  renderSampleCard(
    document.getElementById("sampleCardC"),
    ST.tags.find((t) => t.id === "architect") || ST.tags.find((t) => t.category === "C"),
    2
  );
  renderCategories();
  refresh();

  const errors = core.validateData();
  if (errors.length) {
    console.error("光谱双星数据校验失败", errors);
    ui.toast("数据文件有问题，请打开控制台查看");
  }
})();
