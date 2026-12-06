/* 1080 × 1440 分享海报：Canvas 直接绘制，无第三方库。 */
(function () {
  "use strict";
  const ST = (window.ST = window.ST || {});

  const W = 1080;
  const H = 1440;
  const FONT =
    '"Microsoft YaHei","PingFang SC","Hiragino Sans GB","Noto Sans SC",sans-serif';
  const MONO = '"Cascadia Mono","Consolas","SFMono-Regular",monospace';

  const COLORS = {
    paper: "#f6f0e4",
    paper2: "#fffcf4",
    ink: "#15203a",
    muted: "#6d7280",
    muted2: "#8b8e99",
    line: "#ded4c2",
    lineStrong: "#c7bba8",
    coral: "#ff6b55",
    yellow: "#ffc857",
    yellowSoft: "#fff1c9",
    coralSoft: "#ffe5de",
  };

  function roundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function fillRound(ctx, x, y, w, h, r, color) {
    roundRect(ctx, x, y, w, h, r);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function strokeRound(ctx, x, y, w, h, r, color, width = 2, dash = []) {
    roundRect(ctx, x, y, w, h, r);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function wrapText(ctx, text, maxWidth) {
    const lines = [];
    let line = "";
    for (const ch of String(text)) {
      if (ch === "\n") {
        lines.push(line);
        line = "";
        continue;
      }
      const test = line + ch;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = ch;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function drawParagraph(ctx, text, x, y, maxWidth, lineHeight, options = {}) {
    const {
      font = '400 18px ' + FONT,
      color = COLORS.muted,
      maxLines = 10,
      align = "left",
    } = options;
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = "top";
    const lines = wrapText(ctx, text, maxWidth).slice(0, maxLines);
    lines.forEach((line, index) => {
      ctx.fillText(line, x, y + index * lineHeight);
    });
    return y + lines.length * lineHeight;
  }

  function fitFont(ctx, text, maxWidth, startSize, family, weight = 900) {
    let size = startSize;
    do {
      ctx.font = weight + " " + size + "px " + family;
      if (ctx.measureText(text).width <= maxWidth) break;
      size -= 1;
    } while (size > 20);
    return size;
  }

  function drawDotGrid(ctx) {
    ctx.save();
    ctx.fillStyle = "rgba(21,32,58,.13)";
    for (let x = 16; x < W; x += 18) {
      for (let y = 16; y < H; y += 18) {
        ctx.beginPath();
        ctx.arc(x, y, 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawOrbitBackdrop(ctx) {
    const cx = 950;
    const cy = 155;
    const gradient = ctx.createRadialGradient(cx, cy, 10, cx, cy, 430);
    gradient.addColorStop(0, "rgba(255,107,85,.16)");
    gradient.addColorStop(0.5, "rgba(255,200,87,.08)");
    gradient.addColorStop(1, "rgba(255,200,87,0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(cx, cy, 430, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.strokeStyle = "rgba(21,32,58,.13)";
    ctx.lineWidth = 1;
    [220, 165, 110].forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawBrandMark(ctx, x, y) {
    ctx.save();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2;
    ctx.fillStyle = COLORS.paper2;
    ctx.beginPath();
    ctx.arc(x + 20, y + 20, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = COLORS.coral;
    ctx.beginPath();
    ctx.arc(x + 14, y + 22, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = COLORS.yellow;
    ctx.beginPath();
    ctx.arc(x + 28, y + 14, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawCatIcon(ctx, category, cx, cy, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (category === "A") {
      ctx.beginPath();
      ctx.moveTo(cx, cy + 18);
      ctx.bezierCurveTo(cx - 18, cy + 2, cx - 14, cy - 18, cx, cy - 22);
      ctx.bezierCurveTo(cx + 14, cy - 18, cx + 18, cy + 2, cx, cy + 18);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy + 10);
      ctx.lineTo(cx, cy - 10);
      ctx.moveTo(cx, cy - 4);
      ctx.lineTo(cx - 7, cy - 11);
      ctx.moveTo(cx, cy - 4);
      ctx.lineTo(cx + 7, cy - 11);
      ctx.stroke();
    } else if (category === "B") {
      ctx.beginPath();
      ctx.arc(cx, cy, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy, 24, 10, 0.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 22, cy - 9, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (category === "C") {
      ctx.beginPath();
      for (let i = 0; i < 8; i += 1) {
        const r = i % 2 === 0 ? 24 : 9;
        const a = -Math.PI / 2 + (Math.PI / 4) * i;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    } else {
      ctx.strokeRect(cx - 18, cy - 18, 25, 25);
      ctx.strokeRect(cx - 5, cy - 5, 25, 25);
    }
    ctx.restore();
  }

  function drawCategoryBadge(ctx, category, x, y, maxWidth) {
    const c = ST.categories[category];
    ctx.save();
    ctx.font = '700 15px ' + FONT;
    const label = category + " · " + c.name;
    const width = Math.min(ctx.measureText(label).width + 34, maxWidth);
    const height = 32;
    fillRound(ctx, x, y, width, height, 16, c.soft);
    strokeRound(
      ctx,
      x,
      y,
      width,
      height,
      16,
      c.color,
      1.6,
      category === "B" ? [5, 4] : []
    );
    ctx.fillStyle = c.color;
    ctx.beginPath();
    ctx.arc(x + 14, y + 16, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.color;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x + 23, y + 17);
    ctx.restore();
    return width;
  }

  function drawPrimaryCard(ctx, tag, x, y, w, h, rotate) {
    const c = ST.categories[tag.category];
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(rotate);
    ctx.translate(-w / 2, -h / 2);

    fillRound(ctx, 0, 0, w, h, 28, c.soft);
    strokeRound(
      ctx,
      0,
      0,
      w,
      h,
      28,
      COLORS.ink,
      3,
      tag.category === "B" ? [8, 6] : []
    );
    // 顶部色条
    fillRound(ctx, 22, 0, w - 44, 8, 4, c.color);

    drawCategoryBadge(ctx, tag.category, 24, 28, w - 48);

    ctx.save();
    ctx.strokeStyle = c.color;
    ctx.lineWidth = 2.4;
    ctx.fillStyle = "rgba(255,255,255,.55)";
    ctx.beginPath();
    ctx.arc(68, 126, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    drawCatIcon(ctx, tag.category, 68, 126, c.color);

    const nameSize = fitFont(ctx, tag.name, w - 50, 50, FONT, 900);
    ctx.font = "900 " + nameSize + "px " + FONT;
    ctx.fillStyle = COLORS.ink;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(tag.name, 26, 182);

    ctx.font = '400 12px ' + MONO;
    ctx.fillStyle = COLORS.muted;
    ctx.fillText(tag.en, 28, 242);

    drawParagraph(ctx, tag.summary, 28, 268, w - 56, 23, {
      font: '400 18px ' + FONT,
      color: COLORS.muted,
      maxLines: 2,
    });

    ctx.strokeStyle = "rgba(21,32,58,.22)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(28, h - 82);
    ctx.lineTo(w - 28, h - 82);
    ctx.stroke();

    ctx.font = "900 72px " + FONT;
    ctx.fillStyle = COLORS.ink;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(String(tag.score), 26, h - 34);
    const scoreWidth = ctx.measureText(String(tag.score)).width;
    ctx.font = "700 20px " + FONT;
    ctx.fillStyle = COLORS.muted;
    ctx.fillText("%", 30 + scoreWidth, h - 36);

    ctx.font = '400 12px ' + FONT;
    ctx.fillStyle = COLORS.muted2;
    ctx.fillText(
      tag.category === "A"
        ? "现实思想谱系参考 · 非政治身份认定"
        : tag.category === "B"
        ? "虚构/亚文化 · 来源见标签说明"
        : "娱乐原型 · 不构成人格判断",
      28,
      h - 16
    );
    ctx.restore();
  }

  function drawRadar(ctx, dimScores, x, y, w, h) {
    const cx = x + w / 2;
    const cy = y + h / 2 + 8;
    const radius = Math.min(w, h) * 0.3;
    const count = ST.dimensions.length;
    const values = ST.dimensions.map((d) => dimScores[d.id]?.norm ?? 50);

    ctx.save();
    // card
    fillRound(ctx, x, y, w, h, 22, "rgba(255,252,244,.7)");
    strokeRound(ctx, x, y, w, h, 22, COLORS.lineStrong, 1.4);

    ctx.font = '700 12px ' + MONO;
    ctx.fillStyle = COLORS.muted;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText("12 维倾向", x + 22, y + 18);
    ctx.textAlign = "right";
    ctx.fillText("外圈 = 更明显 · 无好坏", x + w - 22, y + 18);

    const point = (r, i) => {
      const a = ((360 / count) * i - 90) * (Math.PI / 180);
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    };

    for (const level of [0.25, 0.5, 0.75, 1]) {
      ctx.beginPath();
      for (let i = 0; i < count; i += 1) {
        const [px, py] = point(radius * level, i);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = level === 1 ? COLORS.lineStrong : COLORS.line;
      ctx.lineWidth = level === 1 ? 1.2 : 0.8;
      ctx.stroke();
    }

    for (let i = 0; i < count; i += 1) {
      const [px, py] = point(radius, i);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(px, py);
      ctx.strokeStyle = COLORS.line;
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    ctx.beginPath();
    values.forEach((value, i) => {
      const [px, py] = point((value / 100) * radius, i);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fillStyle = "rgba(49,85,232,.2)";
    ctx.fill();
    ctx.strokeStyle = "#3155e8";
    ctx.lineWidth = 2;
    ctx.stroke();

    values.forEach((value, i) => {
      const [px, py] = point((value / 100) * radius, i);
      ctx.beginPath();
      ctx.arc(px, py, 2.6, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.coral;
      ctx.fill();
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    const maxValue = Math.max(...values);
    ST.dimensions.forEach((d, i) => {
      const [px, py] = point(radius + 24, i);
      const a = ((360 / count) * i - 90) * (Math.PI / 180);
      const cos = Math.cos(a);
      ctx.font =
        (values[i] === maxValue ? "800 " : "600 ") + "13px " + FONT;
      ctx.fillStyle =
        values[i] === maxValue ? COLORS.ink : COLORS.muted;
      ctx.textAlign = cos > 0.24 ? "left" : cos < -0.24 ? "right" : "center";
      ctx.textBaseline = "middle";
      ctx.fillText(d.short, px, py);
    });
    ctx.restore();
  }

  function badgeText(tag) {
    const prefix = tag.category === "B" ? "B · 虚构 " : tag.category + " · ";
    return prefix + tag.name + " " + tag.score + "%";
  }

  function badgeWidth(ctx, tag, maxWidth) {
    ctx.font = '700 16px ' + FONT;
    return Math.min(ctx.measureText(badgeText(tag)).width + 32, maxWidth);
  }

  function drawBadgeChip(ctx, tag, x, y, maxWidth) {
    const c = ST.categories[tag.category];
    const text = badgeText(tag);
    const width = badgeWidth(ctx, tag, maxWidth);
    fillRound(ctx, x, y, width, 34, 17, c.soft);
    strokeRound(
      ctx,
      x,
      y,
      width,
      34,
      17,
      c.color,
      1.5,
      tag.category === "B" || tag.category === "E" ? [4, 3] : []
    );
    ctx.font = '700 16px ' + FONT;
    ctx.fillStyle = c.color;
    ctx.beginPath();
    ctx.arc(x + 13, y + 17, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.ink;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x + 22, y + 18);
    return width;
  }

  function drawBadgesCard(ctx, secondary, dimScores, x, y, w, h) {
    fillRound(ctx, x, y, w, h, 22, "rgba(255,252,244,.7)");
    strokeRound(ctx, x, y, w, h, 22, COLORS.lineStrong, 1.4);
    ctx.font = '700 12px ' + MONO;
    ctx.fillStyle = COLORS.muted;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText("副标签 / SUPPORTING TAGS", x + 22, y + 18);

    let cx = x + 22;
    let cy = y + 44;
    const maxX = x + w - 22;
    secondary.forEach((tag) => {
      const width = badgeWidth(ctx, tag, maxX - (x + 22));
      if (cx + width > maxX && cx > x + 22) {
        cx = x + 22;
        cy += 42;
      }
      drawBadgeChip(ctx, tag, cx, cy, maxX - cx);
      cx += width + 8;
    });

    const barsTitleY = cy + 54;
    ctx.font = '700 12px ' + MONO;
    ctx.fillStyle = COLORS.muted;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText("最明显的维度", x + 22, barsTitleY);
    drawBars(ctx, dimScores, x + 22, barsTitleY + 32, w - 44);
  }

  function drawBars(ctx, dimScores, x, y, w) {
    const dims = ST.dimensions
      .map((d) => ({ name: d.name, score: Math.round(dimScores[d.id].norm) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
    dims.forEach((dim, index) => {
      const yy = y + index * 34;
      ctx.font = '600 14px ' + FONT;
      ctx.fillStyle = COLORS.muted;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(dim.name, x, yy);
      ctx.fillStyle = "rgba(21,32,58,.1)";
      ctx.fillRect(x + 100, yy - 3, w - 135, 6);
      ctx.fillStyle = COLORS.coral;
      ctx.fillRect(x + 100, yy - 3, ((w - 135) * dim.score) / 100, 6);
      ctx.font = '400 11px ' + MONO;
      ctx.fillStyle = COLORS.muted2;
      ctx.textAlign = "right";
      ctx.fillText(String(dim.score), x + w, yy);
      ctx.textAlign = "left";
    });
  }

  function draw(ctx, result) {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = COLORS.paper;
    ctx.fillRect(0, 0, W, H);
    drawDotGrid(ctx);
    drawOrbitBackdrop(ctx);

    // Header
    drawBrandMark(ctx, 56, 50);
    ctx.font = "900 27px " + FONT;
    ctx.fillStyle = COLORS.ink;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText("光谱双星", 112, 50);
    ctx.font = "700 10px " + MONO;
    ctx.fillStyle = COLORS.muted;
    ctx.fillText("SPECTRUM TWIN / 娱乐思想星图", 113, 84);

    fillRound(ctx, 768, 52, 256, 34, 17, COLORS.ink);
    ctx.font = '800 13px ' + FONT;
    ctx.fillStyle = COLORS.yellow;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("仅供娱乐 · ENTERTAINMENT ONLY", 896, 69);

    ctx.font = '400 9px ' + MONO;
    ctx.fillStyle = COLORS.muted2;
    ctx.textAlign = "right";
    ctx.textBaseline = "top";
    ctx.fillText("RESULT ID: " + result.resultCode, 1024, 96);

    // Title
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = '700 12px ' + MONO;
    ctx.fillStyle = COLORS.muted;
    ctx.fillText("YOUR SPECTRUM TWIN · 12 DIMENSIONS", 56, 135);
    ctx.strokeStyle = COLORS.coral;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(56, 155);
    ctx.lineTo(98, 155);
    ctx.stroke();

    ctx.font = "900 78px " + FONT;
    ctx.fillStyle = COLORS.ink;
    ctx.fillText("我的", 56, 174);
    ctx.fillStyle = COLORS.coral;
    ctx.fillText("思想双星", 218, 174);

    ctx.font = '400 21px ' + FONT;
    ctx.fillStyle = COLORS.muted;
    ctx.fillText("12 个中性维度，48 次直觉，换来两颗挺像我的星。", 58, 274);

    // Cards
    const cardY = 312;
    const cardW = 476;
    const cardH = 410;
    drawPrimaryCard(ctx, result.primary[0], 56, cardY, cardW, cardH, -0.012);
    drawPrimaryCard(ctx, result.primary[1], 558, cardY, 466, cardH, 0.012);

    // Connector
    ctx.save();
    ctx.translate(540, cardY + cardH / 2);
    ctx.rotate(-0.05);
    ctx.fillStyle = COLORS.yellow;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = COLORS.ink;
    ctx.font = "900 30px " + FONT;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("×", 0, -1);
    ctx.restore();

    // Tagline
    const tagY = 738;
    fillRound(ctx, 56, tagY, 968, 58, 14, COLORS.yellowSoft);
    strokeRound(ctx, 56, tagY, 968, 58, 14, COLORS.ink, 2);
    ctx.font = '800 24px ' + FONT;
    ctx.fillStyle = COLORS.ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const tagline = result.tagline;
    ctx.fillText(tagline, 540, tagY + 30);

    // Lower
    const lowerY = 824;
    drawRadar(ctx, result.dimScores, 56, lowerY, 540, 318);
    drawBadgesCard(ctx, result.secondary.slice(0, 3), result.dimScores, 620, lowerY, 404, 318);

    // Why strip
    const whyY = 1156;
    fillRound(ctx, 56, whyY, 968, 88, 14, "rgba(255,252,244,.62)");
    strokeRound(ctx, 56, whyY, 968, 88, 14, COLORS.lineStrong, 1);
    const reasons = result.reasons.slice(0, 3);
    reasons.forEach((reason, index) => {
      const x = 76 + index * 316;
      ctx.font = '700 10px ' + MONO;
      ctx.fillStyle = COLORS.coral;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText("0" + (index + 1) + " / " + reason.dimName, x, whyY + 17);
      ctx.font = '800 18px ' + FONT;
      ctx.fillStyle = COLORS.ink;
      ctx.fillText(reason.pole, x, whyY + 39);
      ctx.font = '400 13px ' + FONT;
      ctx.fillStyle = COLORS.muted;
      ctx.fillText("匹配贡献 " + reason.score, x, whyY + 64);
    });

    // Footer
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(56, 1272);
    ctx.lineTo(1024, 1272);
    ctx.stroke();

    const footerText =
      "结果仅基于你的回答做模式匹配，仅供娱乐，不代表对你的政治身份、人格或心理状态做定论。\n" +
      "现实思想谱系参考，仅供娱乐，非政治身份认定；星座 / MBTI 映射仅娱乐化比喻，不具科学依据。";
    drawParagraph(ctx, footerText, 56, 1296, 760, 21, {
      font: '400 13px ' + FONT,
      color: COLORS.muted,
      maxLines: 5,
    });

    ctx.font = '700 11px ' + MONO;
    ctx.fillStyle = COLORS.muted2;
    ctx.textAlign = "right";
    ctx.textBaseline = "top";
    ctx.fillText("SPECTRUM TWIN", 1024, 1298);
    ctx.fillText("LOCAL ONLY · NO SERVER", 1024, 1320);
    ctx.fillText(
      location.protocol.startsWith("http") ? location.host : "LOCAL FILE",
      1024,
      1342
    );
    ctx.fillStyle = COLORS.coral;
    ctx.font = "700 10px " + MONO;
    ctx.fillText("MADE BY LUOYE", 1024, 1364);
  }

  function generate(result) {
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    draw(ctx, result);
    return canvas.toDataURL("image/png");
  }

  ST.poster = { generate, width: W, height: H };
})();
