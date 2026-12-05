/* 问卷页：48 题、进度、暂停、计算中。 */
(function () {
  "use strict";
  const ST = (window.ST = window.ST || {});
  const core = ST.core;
  const ui = ST.ui;

  let progress = core.loadProgress();
  if (!progress) {
    progress = core.createProgress();
    core.saveProgress(progress);
  }

  if (core.isComplete(progress)) {
    window.location.replace("result.html");
    return;
  }

  // 如果上次在“已答但还没翻页”的瞬间关闭，跳到下一道未答题。
  while (
    progress.index < ST.questions.length &&
    progress.answers[progress.order[progress.index]]
  ) {
    progress.index += 1;
  }
  if (progress.index >= ST.questions.length) {
    window.location.replace("result.html");
    return;
  }
  core.saveProgress(progress);

  let currentIndex = progress.index;
  let locked = false;
  let finished = false;

  const countEl = document.getElementById("quizCount");
  const percentEl = document.getElementById("quizPercent");
  const trackEl = document.getElementById("quizTrack");
  const sectionEl = document.getElementById("quizSection");
  const seqEl = document.getElementById("questionSeq");
  const textEl = document.getElementById("questionText");
  const hintEl = document.getElementById("questionHint");
  const likertEl = document.getElementById("likert");
  const helperEl = document.getElementById("selectionHelper");
  const cardEl = document.getElementById("questionCard");
  const backBtn = document.getElementById("backBtn");
  const pauseBtn = document.getElementById("pauseBtn");
  const pauseOverlay = document.getElementById("pauseOverlay");
  const resumeQuizBtn = document.getElementById("resumeQuizBtn");
  const calcOverlay = document.getElementById("calcOverlay");
  const calcPercent = document.getElementById("calcPercent");
  const calcBar = document.getElementById("calcBar");
  const calcLog = document.getElementById("calcLog");

  const optionMeta = [
    { value: 1, label: "非常不同意", note: "几乎不会" },
    { value: 2, label: "不同意", note: "可能不会" },
    { value: 3, label: "中立", note: "看情况" },
    { value: 4, label: "同意", note: "通常会" },
    { value: 5, label: "非常同意", note: "几乎总是" },
  ];

  function remainingMinutes(index) {
    return Math.max(1, Math.ceil((ST.questions.length - index) / 8));
  }

  function render() {
    const question = core.getQuestionAt(progress, currentIndex);
    if (!question) {
      showCalculating();
      return;
    }

    const count = core.answeredCount(progress);
    const percent = Math.round((count / ST.questions.length) * 100);
    const selected = progress.answers[question.id];

    countEl.textContent = String(currentIndex + 1);
    percentEl.textContent =
      percent + "% · 约剩 " + remainingMinutes(currentIndex) + " 分钟";
    sectionEl.textContent =
      "第 " + (Math.floor(currentIndex / 12) + 1) + " 组 · " +
      core.sectionForIndex(currentIndex);
    seqEl.textContent =
      question.id + " / " + String(ST.questions.length).padStart(2, "0");

    textEl.textContent = question.text;
    hintEl.textContent = "想象一个你熟悉的场景，按第一感觉选。没有标准答案。";

    trackEl.setAttribute("aria-valuenow", String(count));
    trackEl.querySelector("i").style.width = percent + "%";

    likertEl.innerHTML = optionMeta
      .map(
        (o) =>
          '<button class="likert-option ' +
          (selected === o.value ? "is-selected" : "") +
          '" type="button" role="radio" aria-checked="' +
          (selected === o.value ? "true" : "false") +
          '" data-value="' +
          o.value +
          '"><span class="scale-dot"></span><span class="option-label">' +
          o.label +
          '</span><span class="option-note">' +
          o.note +
          "</span></button>"
      )
      .join("");

    helperEl.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.8"><path d="m5 12 4.2 4L19 6.5" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      (selected ? "已记录 · 选择后自动进入下一题" : "选择后自动进入下一题");

    cardEl.classList.remove("is-entering");
    void cardEl.offsetWidth;
    cardEl.classList.add("is-entering");
    locked = false;
  }

  function choose(value) {
    if (locked || finished) return;
    locked = true;
    const question = core.getQuestionAt(progress, currentIndex);
    if (!question) return;
    progress.answers[question.id] = value;
    core.saveProgress(progress);

    likertEl.querySelectorAll(".likert-option").forEach((btn) => {
      const selected = Number(btn.dataset.value) === value;
      btn.classList.toggle("is-selected", selected);
      btn.setAttribute("aria-checked", selected ? "true" : "false");
    });
    const selectedBtn = likertEl.querySelector(
      '.likert-option[data-value="' + value + '"]'
    );
    if (selectedBtn) selectedBtn.classList.add("is-pulsing");

    helperEl.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.8"><path d="m5 12 4.2 4L19 6.5" stroke-linecap="round" stroke-linejoin="round"/></svg>已记录 · 即将进入下一题';

    setTimeout(() => {
      currentIndex += 1;
      progress.index = currentIndex;
      core.saveProgress(progress);
      if (currentIndex >= ST.questions.length) {
        showCalculating();
      } else {
        render();
      }
    }, ui.reducedMotion() ? 30 : 260);
  }

  function goBack() {
    if (locked || finished || currentIndex <= 0) return;
    currentIndex -= 1;
    progress.index = currentIndex;
    core.saveProgress(progress);
    render();
  }

  function showPause() {
    core.saveProgress(progress);
    pauseOverlay.hidden = false;
    document.documentElement.classList.add("modal-open");
    resumeQuizBtn.focus();
  }

  function hidePause() {
    pauseOverlay.hidden = true;
    document.documentElement.classList.remove("modal-open");
    pauseBtn.focus();
  }

  function showCalculating() {
    if (finished) return;
    finished = true;
    pauseOverlay.hidden = true;
    calcOverlay.hidden = false;
    document.documentElement.classList.add("modal-open");

    const duration = ui.reducedMotion() ? 300 : 2300;
    const start = performance.now();
    let lastLog = "";

    function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 2);
      const percent = Math.round(eased * 100);
      calcPercent.textContent = String(percent);
      calcBar.style.width = percent + "%";
      let log = "RUN";
      if (percent > 35) log = "72%";
      if (percent > 70) log = "MATCH";
      if (percent > 92) log = "DONE";
      if (log !== lastLog) {
        calcLog.textContent = log;
        lastLog = log;
      }
      if (t < 1) {
        requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          window.location.href = "result.html";
        }, ui.reducedMotion() ? 80 : 260);
      }
    }
    requestAnimationFrame(tick);
  }

  likertEl.addEventListener("click", (event) => {
    const btn = event.target.closest(".likert-option");
    if (!btn) return;
    choose(Number(btn.dataset.value));
  });

  backBtn.addEventListener("click", goBack);
  pauseBtn.addEventListener("click", showPause);
  resumeQuizBtn.addEventListener("click", hidePause);

  pauseOverlay.addEventListener("click", (event) => {
    if (event.target === pauseOverlay) hidePause();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !pauseOverlay.hidden) {
      hidePause();
      return;
    }
    if (!pauseOverlay.hidden || !calcOverlay.hidden) return;
    if (/^[1-5]$/.test(event.key)) {
      choose(Number(event.key));
    }
    if (event.key === "ArrowLeft") goBack();
  });

  render();

  const errors = core.validateData();
  if (errors.length) {
    console.error("光谱双星数据校验失败", errors);
    ui.toast("数据文件有问题，请打开控制台查看");
  }
})();
