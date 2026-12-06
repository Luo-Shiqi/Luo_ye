/* 结果页 12 维雷达图（SVG，无外部依赖）。 */
(function () {
  "use strict";
  const ST = (window.ST = window.ST || {});
  const dims = ST.dimensions;

  function el(tag, attrs) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.entries(attrs || {}).forEach(([k, v]) => node.setAttribute(k, String(v)));
    return node;
  }

  function polar(cx, cy, radius, angle) {
    const rad = ((angle - 90) * Math.PI) / 180;
    return [cx + Math.cos(rad) * radius, cy + Math.sin(rad) * radius];
  }

  function polygon(cx, cy, radius, count) {
    return Array.from({ length: count }, (_, i) => {
      const a = (360 / count) * i;
      return polar(cx, cy, radius, a).join(",");
    }).join(" ");
  }

  function draw(svg, dimScores) {
    if (!svg) return;
    const width = 360;
    const height = 342;
    const cx = 180;
    const cy = 165;
    const radius = 113;
    const labelRadius = 142;
    const count = dims.length;
    const values = dims.map((d) => dimScores[d.id]?.norm ?? 50);
    const maxValue = Math.max(...values);

    svg.setAttribute("viewBox", "0 0 " + width + " " + height);
    svg.setAttribute(
      "aria-label",
      "十二维度雷达图，仅供娱乐，展示回答的相对倾向。"
    );
    svg.innerHTML = "";

    const defs = el("defs");
    const grad = el("linearGradient", {
      id: "radarFillResult",
      x1: "0",
      y1: "0",
      x2: "1",
      y2: "1",
    });
    grad.appendChild(
      el("stop", { offset: "0%", "stop-color": "#3155e8", "stop-opacity": "0.34" })
    );
    grad.appendChild(
      el("stop", { offset: "100%", "stop-color": "#ff6b55", "stop-opacity": "0.18" })
    );
    defs.appendChild(grad);
    svg.appendChild(defs);

    [0.25, 0.5, 0.75, 1].forEach((level, index) => {
      svg.appendChild(
        el("polygon", {
          points: polygon(cx, cy, radius * level, count),
          fill: index === 3 ? "rgba(255,252,244,.5)" : "none",
          stroke: index === 3 ? "#c7bba8" : "#ded4c2",
          "stroke-width": index === 3 ? 1.1 : 0.8,
          "stroke-dasharray": index === 1 ? "2 3" : "none",
        })
      );
    });

    for (let i = 0; i < count; i += 1) {
      const [x, y] = polar(cx, cy, radius, (360 / count) * i);
      svg.appendChild(
        el("line", {
          x1: cx,
          y1: cy,
          x2: x,
          y2: y,
          stroke: "#ded4c2",
          "stroke-width": 0.8,
        })
      );
    }

    const points = values
      .map((value, i) => polar(cx, cy, (value / 100) * radius, (360 / count) * i).join(","))
      .join(" ");

    const shape = el("polygon", {
      points,
      fill: "url(#radarFillResult)",
      stroke: "#3155e8",
      "stroke-width": 1.8,
      "stroke-linejoin": "round",
      class: "radar-shape",
    });
    svg.appendChild(shape);

    values.forEach((value, i) => {
      const [x, y] = polar(cx, cy, (value / 100) * radius, (360 / count) * i);
      svg.appendChild(
        el("circle", {
          cx: x,
          cy: y,
          r: 2.6,
          fill: "#ff6b55",
          stroke: "#15203a",
          "stroke-width": 0.9,
        })
      );
    });

    dims.forEach((d, i) => {
      const [x, y] = polar(cx, cy, labelRadius, (360 / count) * i);
      const rad = ((360 / count) * i - 90) * (Math.PI / 180);
      const cos = Math.cos(rad);
      let anchor = "middle";
      if (cos > 0.24) anchor = "start";
      if (cos < -0.24) anchor = "end";
      const strong = values[i] === maxValue;
      const text = el("text", {
        x,
        y,
        "text-anchor": anchor,
        "dominant-baseline": "middle",
        fill: strong ? "#15203a" : "#6d7280",
        "font-family": "'Microsoft YaHei','PingFang SC','Segoe UI',sans-serif",
        "font-size": 9.2,
        "font-weight": strong ? 800 : 600,
        "letter-spacing": "0.02em",
      });
      text.textContent = d.short;
      svg.appendChild(text);
    });

    const center = el("circle", {
      cx,
      cy,
      r: 2.2,
      fill: "#15203a",
      opacity: 0.55,
    });
    svg.appendChild(center);
  }

  ST.radar = { draw };
})();
