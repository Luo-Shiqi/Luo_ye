/* 通用 UI 小工具：弹窗、toast、类别徽章、图标。 */
(function () {
  "use strict";
  const ST = (window.ST = window.ST || {});

  const icons = {
    A: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 21c4-3.1 6.5-6.4 6.5-10a6.5 6.5 0 0 0-13 0c0 3.6 2.5 6.9 6.5 10Z" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round"/><path d="M12 18.2V10m0 0-3-2.8M12 10l3-2.8" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    B: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="3.2" stroke="currentColor" stroke-width="1.5"/><path d="M4.2 9.2 9 12l-4.8 2.8M19.8 9.2 15 12l4.8 2.8M9.2 4.2 12 9l2.8-4.8M9.2 19.8 12 15l2.8 4.8" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    C: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3 14.2 9.8 21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3Z" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round"/><path d="M18.2 4.2v3.6M16.4 6h3.6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
    D: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="4" width="10" height="10" rx="2" stroke="currentColor" stroke-width="1.5"/><rect x="10" y="10" width="10" height="10" rx="2" stroke="currentColor" stroke-width="1.5"/></svg>',
    E: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 17a8 8 0 0 1 16 0" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="m12 17 4-6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="12" cy="17" r="1.3" fill="currentColor"/></svg>',
  };

  function escapeHTML(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function cat(key) {
    return ST.categories[key] || ST.categories.E;
  }

  function catIcon(key) {
    return icons[key] || icons.C;
  }

  function catBadge(key, extraClass = "") {
    const c = cat(key);
    return (
      '<span class="cat-badge cat-' +
      key.toLowerCase() +
      " " +
      extraClass +
      '"><span class="badge-dot"></span>' +
      c.key +
      " · " +
      c.name +
      "</span>"
    );
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add("is-open");
    el.setAttribute("aria-hidden", "false");
    document.documentElement.classList.add("modal-open");
    const focusable = el.querySelector(
      "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])"
    );
    if (focusable) setTimeout(() => focusable.focus(), 30);
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove("is-open");
    el.setAttribute("aria-hidden", "true");
    if (!document.querySelector(".modal-backdrop.is-open")) {
      document.documentElement.classList.remove("modal-open");
    }
  }

  let toastTimer = null;
  function toast(message, duration = 2400) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove("is-visible");
    }, duration);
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
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      area.remove();
      return ok;
    }
  }

  function reducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function bindModals() {
    document.addEventListener("click", (event) => {
      const close = event.target.closest("[data-close]");
      if (close) {
        closeModal(close.getAttribute("data-close"));
        return;
      }
      if (event.target.classList?.contains("modal-backdrop")) {
        closeModal(event.target.id);
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      const open = document.querySelector(".modal-backdrop.is-open");
      if (open) closeModal(open.id);
    });
  }

  ST.ui = {
    escapeHTML,
    cat,
    catIcon,
    catBadge,
    openModal,
    closeModal,
    toast,
    copyText,
    reducedMotion,
    bindModals,
  };
})();
