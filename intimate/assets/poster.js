/* 绯色星图 · 1080×1440 云图海报（Canvas，纯本地） */
(function () {
  "use strict";
  const INT = window.INT;
  const C = INT.config;

  const COLORS = {
    personality: "#c0a8ff",
    feature: "#ff9eb0",
    hobby: "#6fd1c2",
    moe: "#e8c06a",
    relation: "#a9c986",
    scene: "#d6a6e8",
  };

  const SERIF = '"STSong", "SimSun", "Songti SC", "Noto Serif SC", serif';
  const SANS = '"Microsoft YaHei", "PingFang SC", "Segoe UI", sans-serif';
  const MONO = '"Cascadia Mono", "Consolas", monospace';

  function rr(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function text(ctx, str, x, y, opts = {}) {
    ctx.save();
    ctx.font = opts.font || "14px " + SANS;
    ctx.fillStyle = opts.color || "#f6d9d5";
    ctx.textAlign = opts.align || "left";
    ctx.textBaseline = opts.baseline || "alphabetic";
    if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
    ctx.fillText(str, x, y);
    ctx.restore();
  }

  function multiline(ctx, lines, x, y, lineHeight, opts = {}) {
    lines.forEach((line, i) => {
      text(ctx, line, x, y + i * lineHeight, opts);
    });
  }

  function wrap(ctx, str, maxWidth, font) {
    ctx.save();
    ctx.font = font;
    const chars = Array.from(str);
    const lines = [];
    let line = "";
    chars.forEach((ch) => {
      const next = line + ch;
      if (ctx.measureText(next).width > maxWidth && line) {
        lines.push(line);
        line = ch;
      } else {
        line = next;
      }
    });
    if (line) lines.push(line);
    ctx.restore();
    return lines;
  }

  function drawStars(ctx, x, y, w, h) {
    const stars = [
      [0.12, 0.18, 2.2, "#e78a9b"],
      [0.84, 0.2, 1.6, "#d9a441"],
      [0.2, 0.76, 1.8, "#6fd1c2"],
      [0.9, 0.72, 2.0, "#c0a8ff"],
      [0.48, 0.08, 1.2, "#fbf2e7"],
      [0.62, 0.9, 1.3, "#fbf2e7"],
      [0.3, 0.4, 1.2, "#fbf2e7"],
      [0.74, 0.54, 1.4, "#fbf2e7"],
    ];
    stars.forEach(([sx, sy, r, color]) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(x + sx * w, y + sy * h, r, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.8;
      ctx.shadowColor = color;
      ctx.shadowBlur = 9;
      ctx.fill();
      ctx.restore();
    });
  }

  function drawSpectrum(ctx, result, x, y, w) {
    const s = result.spectrum;
    rr(ctx, x, y, w, 116, 14);
    ctx.fillStyle = "rgba(255,255,255,.035)";
    ctx.fill();
    ctx.strokeStyle = "rgba(246,217,213,.2)";
    ctx.lineWidth = 1;
    ctx.stroke();

    text(ctx, "LEVEL 01 / 吸引光谱", x + 18, y + 23, {
      font: "700 13px " + MONO,
      color: "#e78a9b",
    });
    text(ctx, "双性倾向 " + s.values.bi + "% · 探索中 " + s.values.explore + "%", x + w - 18, y + 23, {
      font: "11px " + MONO,
      color: "#9e808b",
      align: "right",
    });

    const barX = x + 18;
    const barY = y + 40;
    const barW = w - 36;
    const barH = 14;
    rr(ctx, barX, barY, barW, barH, 7);
    ctx.fillStyle = "rgba(255,255,255,.06)";
    ctx.fill();
    let cursor = barX;
    s.segments.forEach((seg) => {
      const segW = (seg.value / 100) * barW;
      ctx.save();
      rr(ctx, cursor, barY, segW, barH, 0);
      ctx.clip();
      ctx.fillStyle = seg.color;
      ctx.fillRect(cursor, barY, segW, barH);
      ctx.restore();
      cursor += segW;
    });

    const labelY = y + 75;
    const colW = barW / 6;
    s.segments.forEach((seg, i) => {
      const lx = barX + i * colW;
      ctx.save();
      ctx.fillStyle = seg.color;
      ctx.fillRect(lx, labelY - 7, 5, 5);
      ctx.restore();
      text(ctx, seg.label + " " + seg.value + "%", lx + 9, labelY, {
        font: "700 11px " + SANS,
        color: "#fbf2e7",
      });
      text(ctx, i === 1 ? "这次最靠前" : i === 4 ? "低吸引权重" : i === 5 ? "仍在移动" : "相对权重", lx + 9, labelY + 12, {
        font: "8px " + SANS,
        color: "#9e808b",
      });
    });

    text(ctx, "性取向是流动的，测试不能定义你；如有困惑请咨询专业人士。", x + 18, y + 106, {
      font: "8px " + SANS,
      color: "#806773",
    });
  }

  function drawCloud(ctx, result, x, y, w, h) {
    rr(ctx, x, y, w, h, 18);
    ctx.fillStyle = "rgba(255,255,255,.035)";
    ctx.fill();
    ctx.strokeStyle = "rgba(246,217,213,.18)";
    ctx.lineWidth = 1;
    ctx.stroke();

    const aura = ctx.createRadialGradient(x + w * 0.5, y + h * 0.48, 10, x + w * 0.5, y + h * 0.48, w * 0.55);
    aura.addColorStop(0, "rgba(231,138,155,.16)");
    aura.addColorStop(0.5, "rgba(139,111,214,.08)");
    aura.addColorStop(1, "rgba(231,138,155,0)");
    ctx.save();
    ctx.fillStyle = aura;
    ctx.fillRect(x, y, w, h);
    ctx.restore();

    // orbit rings
    ctx.save();
    ctx.strokeStyle = "rgba(246,217,213,.1)";
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 5]);
    ctx.beginPath();
    ctx.ellipse(x + w * 0.5, y + h * 0.5, w * 0.38, h * 0.3, 0.08, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(x + w * 0.5, y + h * 0.5, w * 0.25, h * 0.19, -0.14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    drawStars(ctx, x, y, w, h);

    // ghost words
    ctx.save();
    ctx.globalAlpha = 0.055;
    ctx.fillStyle = "#f6d9d5";
    ctx.font = "700 95px " + SERIF;
    ctx.textAlign = "left";
    ctx.fillText("靠近", x + 28, y + h * 0.34);
    ctx.textAlign = "right";
    ctx.fillText("眼缘", x + w - 30, y + h * 0.78);
    ctx.restore();

    text(ctx, "LEVEL 02 / 偏好云图", x + 20, y + 25, {
      font: "700 14px " + SERIF,
      color: "#fbf2e7",
    });
    text(ctx, "字号 = 相近程度 · 颜色 = 类别 · 不分主次", x + w - 20, y + 25, {
      font: "9px " + MONO,
      color: "#9e808b",
      align: "right",
    });

    const words = result.poster || result.cloud.slice(0, 50);
    const innerW = w - 56;
    const maxSize = 64;
    ctx.save();
    ctx.font = "700 " + maxSize + "px " + SERIF;
    const rows = [];
    let row = [];
    let rowWidth = 0;
    words.forEach((word) => {
      const size = Math.min(maxSize, Math.max(16, (word.size || 16) * 1.75));
      ctx.font = "700 " + size + "px " + SERIF;
      const wWord = ctx.measureText(word.name + (word.source === "ACG虚构" ? "*" : "")).width;
      const gap = 18;
      if (row.length && rowWidth + gap + wWord > innerW) {
        rows.push({ items: row, width: rowWidth });
        row = [];
        rowWidth = 0;
      }
      row.push({ word, size, width: wWord });
      rowWidth += (row.length > 1 ? gap : 0) + wWord;
    });
    if (row.length) rows.push({ items: row, width: rowWidth });
    ctx.restore();

    const cloudTop = y + 70;
    const cloudBottom = y + h - 58;
    const available = cloudBottom - cloudTop;
    const rowGap = Math.max(4, Math.min(24, available / Math.max(1, rows.length) - 22));
    const rowHeight = Math.min(54, Math.max(26, available / Math.max(1, rows.length)));
    const totalH = rows.length * rowHeight + (rows.length - 1) * rowGap;
    let cy = cloudTop + Math.max(0, (available - totalH) / 2);
    rows.forEach((r) => {
      let cx = x + (w - r.width) / 2;
      r.items.forEach((item) => {
        const word = item.word;
        const fill = COLORS[word.group] || "#f6d9d5";
        ctx.save();
        ctx.translate(cx + item.width / 2, cy + rowHeight / 2);
        ctx.rotate(((word.r || 0) * Math.PI) / 180);
        ctx.font = "700 " + item.size + "px " + SERIF;
        ctx.fillStyle = fill;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.shadowColor = "rgba(0,0,0,.25)";
        ctx.shadowBlur = 8;
        ctx.fillText(word.name, 0, (word.y || 0) * 0.35);
        if (word.source === "ACG虚构") {
          ctx.font = "700 " + Math.max(8, item.size * 0.42) + "px " + SANS;
          ctx.fillStyle = "#d9a441";
          ctx.textAlign = "left";
          ctx.fillText("*", item.width / 2 + 1, -item.size * 0.35);
        }
        ctx.restore();
        cx += item.width + 16;
      });
      cy += rowHeight + rowGap;
    });

    // legend
    const legend = [
      ["personality", "人物内核"],
      ["feature", "外在气质"],
      ["hobby", "生活"],
      ["moe", "萌点"],
      ["relation", "感官"],
      ["scene", "ACG"],
    ];
    let lx = x + 20;
    const ly = y + h - 24;
    legend.forEach(([key, label]) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(lx, ly - 3, 3, 0, Math.PI * 2);
      ctx.fillStyle = COLORS[key];
      ctx.fill();
      ctx.restore();
      text(ctx, label, lx + 7, ly, { font: "8px " + SANS, color: "#9e808b" });
      ctx.save();
      ctx.font = "8px " + SANS;
      lx += ctx.measureText(label).width + 24;
      ctx.restore();
    });

    text(ctx, "所有标签默认描述成年人；带 * 的为 ACG 虚构审美。", x + w - 20, ly, {
      font: "7.5px " + SANS,
      color: "#806773",
      align: "right",
    });
  }

  function generate(result) {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1440;
    const ctx = canvas.getContext("2d");

    const bg = ctx.createLinearGradient(0, 0, 1080, 1440);
    bg.addColorStop(0, "#21151c");
    bg.addColorStop(0.55, "#2a1722");
    bg.addColorStop(1, "#160f14");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1080, 1440);

    const halo = ctx.createRadialGradient(920, 60, 20, 920, 60, 560);
    halo.addColorStop(0, "rgba(231,138,155,.2)");
    halo.addColorStop(0.45, "rgba(139,111,214,.08)");
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, 1080, 760);

    // top
    ctx.save();
    ctx.beginPath();
    ctx.arc(65, 68, 17, 0, Math.PI * 2);
    ctx.fillStyle = "#f6d9d5";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(76, 68, 12, 0, Math.PI * 2);
    ctx.fillStyle = "#e78a9b";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(74, 66, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#2a1722";
    ctx.fill();
    ctx.restore();
    text(ctx, "绯色星图", 98, 62, { font: "700 24px " + SERIF, color: "#fbf2e7" });
    text(ctx, "VELVET ORBIT / 亲密偏好星图", 99, 82, {
      font: "8px " + MONO,
      color: "#9e808b",
    });

    rr(ctx, 830, 46, 200, 30, 15);
    ctx.strokeStyle = "rgba(246,217,213,.3)";
    ctx.stroke();
    text(ctx, "18+ · 仅供娱乐", 930, 65, {
      font: "9px " + SANS,
      color: "#f6d9d5",
      align: "center",
    });
    text(ctx, result.version === "M" ? "GIRL'S VIEW / " + (result.questionCount || 48) + " Q" : "BOY'S VIEW / " + (result.questionCount || 48) + " Q", 1030, 96, {
      font: "7px " + MONO,
      color: "#9e808b",
      align: "right",
    });

    // title
    text(ctx, "MY PREFERENCE CLOUD · 仅供娱乐", 54, 190, {
      font: "700 10px " + MONO,
      color: "#e78a9b",
    });
    text(ctx, "我的", 52, 276, { font: "700 80px " + SERIF, color: "#fbf2e7" });
    text(ctx, "偏好云图", 212, 276, { font: "700 80px " + SERIF, color: "#e78a9b" });
    text(ctx, "不是主标签，也不是副标签。只是这次回答里，比较亮的一些词。", 54, 312, {
      font: "12px " + SANS,
      color: "#b99ba7",
    });

    drawSpectrum(ctx, result, 54, 370, 972);
    drawCloud(ctx, result, 54, 510, 972, 780);

    // footer
    text(ctx, "仅供娱乐，非诊断，非现实性癖鉴定。", 54, 1340, {
      font: "700 13px " + SANS,
      color: "#fbf2e7",
    });
    const foot =
      "性取向是流动的，测试不能定义你；如有困惑请咨询专业人士。仅限 18+ 成人向娱乐，所有内容非露骨；所有标签默认描述成年人，不涉及现实未成年人。带 * 的为 ACG 虚构审美；虚构偏好≠现实要求，同意与边界优先。";
    const lines = wrap(ctx, foot, 780, "9px " + SANS);
    multiline(ctx, lines, 54, 1360, 13, { font: "9px " + SANS, color: "#806773" });

    text(ctx, "VELVET ORBIT / NODE 02", 1026, 1352, {
      font: "8px " + MONO,
      color: "#9e808b",
      align: "right",
    });
    text(ctx, "NO SERVER · LOCAL ONLY", 1026, 1368, {
      font: "8px " + MONO,
      color: "#9e808b",
      align: "right",
    });
    text(ctx, "MADE BY LUOYE", 1026, 1388, {
      font: "700 9px " + MONO,
      color: "#e78a9b",
      align: "right",
    });

    return canvas.toDataURL("image/png");
  }

  INT.poster = { generate };
})();
