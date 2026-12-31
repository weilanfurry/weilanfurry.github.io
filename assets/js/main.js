(() => {
  "use strict";

  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 主题 ---------- */

  const themeMeta = (() => {
    let el = document.querySelector('meta[name="theme-color"]');
    if (!el) {
      el = document.createElement("meta");
      el.name = "theme-color";
      document.head.appendChild(el);
    }
    return el;
  })();

  const syncThemeMeta = () => {
    themeMeta.content = root.dataset.theme === "light" ? "#fbfbfd" : "#07090d";
  };

  syncThemeMeta();

  let themeTimer = 0;
  const applyTheme = (next) => {
    // 切换瞬间统一过渡，避免亮度突变；结束后立刻卸载，避免拖慢交互。
    root.classList.add("theming");
    root.dataset.theme = next;
    syncThemeMeta();
    try {
      localStorage.setItem("pulltogether-theme", next);
    } catch (e) {
      /* 忽略隐私模式下的写入失败 */
    }
    window.clearTimeout(themeTimer);
    themeTimer = window.setTimeout(() => root.classList.remove("theming"), 320);
  };

  const themeToggle = document.querySelector(".theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      applyTheme(root.dataset.theme === "light" ? "dark" : "light");
    });
  }

  /* ---------- 移动端导航 ---------- */

  const navToggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".main-nav");

  if (navToggle && nav) {
    const setNav = (open) => {
      nav.classList.toggle("open", open);
      navToggle.setAttribute("aria-expanded", String(open));
    };

    navToggle.addEventListener("click", () => {
      setNav(!nav.classList.contains("open"));
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setNav(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("open")) {
        setNav(false);
        navToggle.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (!nav.classList.contains("open")) return;
      if (nav.contains(event.target) || navToggle.contains(event.target)) return;
      setNav(false);
    });

    window.matchMedia("(min-width: 861px)").addEventListener("change", (event) => {
      if (event.matches) setNav(false);
    });
  }

  /* ---------- 滚动入场 ---------- */

  const reveals = Array.from(document.querySelectorAll(".reveal"));

  if (!reveals.length) {
    /* 无入场元素 */
  } else if (!("IntersectionObserver" in window) || reduceMotion) {
    reveals.forEach((el) => el.classList.add("in"));
  } else {
    // 同一容器内的元素依次入场，30–70ms 的短间隔，避免整屏同时出现。
    const order = new Map();
    reveals.forEach((el) => {
      const parent = el.parentElement;
      if (!parent) return;
      const group = Array.from(parent.children).filter((child) =>
        child.classList.contains("reveal")
      );
      order.set(el, Math.min(group.indexOf(el), 5));
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const step = order.get(el) || 0;
          el.style.setProperty("--reveal-delay", `${step * 60}ms`);
          el.classList.add("in");
          io.unobserve(el);
        });
      },
      { threshold: 0, rootMargin: "0px 0px -48px 0px" }
    );

    reveals.forEach((el) => io.observe(el));

    // 兜底：观察器未触发时不要让内容一直隐藏。
    window.setTimeout(() => {
      reveals.forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight) {
          el.classList.add("in");
        }
      });
    }, 1600);
  }

  /* ---------- 页脚年份 ---------- */

  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- 复制文本（群号等） ---------- */

  const legacyCopy = (text) => {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  };

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const text = btn.getAttribute("data-copy") || "";
      const original = btn.textContent;
      const done = (ok) => {
        btn.textContent = ok ? "已复制 ✓" : "复制失败";
        btn.classList.toggle("is-done", ok);
        window.setTimeout(() => {
          btn.textContent = original;
          btn.classList.remove("is-done");
        }, 1800);
      };

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(
          () => done(true),
          () => done(legacyCopy(text))
        );
      } else {
        done(legacyCopy(text));
      }
    });
  });

  /* ---------- 邮件表单 ---------- */

  document.querySelectorAll("form[data-mailto]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const to = form.getAttribute("data-mailto");
      const subject = encodeURIComponent(form.subject.value || "");
      const body = encodeURIComponent(form.body.value || "");
      window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
    });
  });

  /* ---------- 代码高亮 ---------- */

  const escapeHtml = (s) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  document.querySelectorAll("pre code[data-lang]").forEach((block) => {
    const lang = (block.dataset.lang || "text").toLowerCase();
    const text = escapeHtml(block.textContent);
    let html = text;

    if (lang === "json") {
      html = text.replace(
        /("(?:[^"\\]|\\.)*")(\s*:)|("(?:[^"\\]|\\.)*")|\b(true|false|null)\b|\b(\d+(?:\.\d+)?)\b/g,
        (match, key, colon, str, keyword, num) => {
          if (key) return `<span class="k">${key}</span>${colon}`;
          if (str) return `<span class="s">${str}</span>`;
          if (keyword || num) return `<span class="n">${keyword || num}</span>`;
          return match;
        }
      );
    } else if (lang === "python") {
      html = text.replace(
        /(#[^\n]*)|(f?"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(@\w+)|\b(def|class|return|import|from|pass|if|elif|else|for|while|in|not|and|or|None|True|False|self|async|await)\b/g,
        (match, comment, str, decorator, keyword) => {
          if (comment) return `<span class="dim">${comment}</span>`;
          if (str) return `<span class="s">${str}</span>`;
          if (decorator) return `<span class="n">${decorator}</span>`;
          if (keyword) return `<span class="k">${keyword}</span>`;
          return match;
        }
      );
    }

    block.innerHTML = html;
  });

  /* ---------- 项目详情弹层 ---------- */

  const projects = window.TRACTLAB_PROJECTS || {};
  const overlay = document.getElementById("project-modal");

  if (overlay) {
    const modal = overlay.querySelector(".modal");
    const closeBtn = overlay.querySelector(".modal-close");
    const modalId = overlay.querySelector("#modal-id");
    const modalTitle = overlay.querySelector("#modal-title");
    const modalSub = overlay.querySelector("#modal-sub");
    const modalTags = overlay.querySelector("#modal-tags");
    const modalSpecs = overlay.querySelector("#modal-specs");
    const modalLinks = overlay.querySelector("#modal-links");
    const modalDesc = overlay.querySelector("#modal-desc");
    let lastFocused = null;

    const closeModal = () => {
      if (!overlay.classList.contains("open")) return;
      overlay.classList.remove("open");
      document.body.classList.remove("modal-open");
      if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
    };

    const openModal = (key) => {
      const data = projects[key];
      if (!data) return;

      lastFocused = document.activeElement;
      modalId.textContent = data.id || "";
      modalTitle.textContent = data.title || "";
      modalSub.textContent = data.sub || "";
      modalTags.innerHTML = (data.tags || []).map((tag) => `<span class="chip">${tag}</span>`).join("");

      modalSpecs.innerHTML = (data.specs || [])
        .map((pair) => `<li><span>${pair[0]}</span><span class="val">${pair[1]}</span></li>`)
        .join("");

      modalLinks.querySelectorAll("[data-kind]").forEach((link) => {
        const href = (data.links || {})[link.dataset.kind];
        if (href) {
          link.href = href;
          link.hidden = false;
          if (link.dataset.kind === "docs") {
            link.removeAttribute("target");
          } else {
            link.setAttribute("target", "_blank");
            link.setAttribute("rel", "noopener");
          }
        } else {
          link.removeAttribute("href");
          link.hidden = true;
        }
      });

      // 没有任何外链时（例如只透露方向的早期项目），整条按钮栏也一并隐藏
      const visibleLinks = Array.from(modalLinks.querySelectorAll("[data-kind]")).filter(
        (link) => !link.hidden
      ).length;
      modalLinks.hidden = visibleLinks === 0;

      modalDesc.innerHTML = (data.desc || []).map((p) => `<p>${p}</p>`).join("");

      overlay.classList.add("open");
      document.body.classList.add("modal-open");
      modal.scrollTop = 0;
      closeBtn.focus();
    };

    closeBtn.addEventListener("click", closeModal);
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) closeModal();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && overlay.classList.contains("open")) closeModal();
    });

    document.querySelectorAll("[data-project]").forEach((card) => {
      const show = () => openModal(card.dataset.project);
      card.addEventListener("click", show);
      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          show();
        }
      });
    });
  }

  /* ---------- 下载提取码弹层 ---------- */

  const dlOverlay = document.getElementById("download-modal");

  if (dlOverlay) {
    const dlModal = dlOverlay.querySelector(".modal");
    const dlClose = dlOverlay.querySelector(".modal-close");
    const dlId = document.getElementById("dl-id");
    const dlTitle = document.getElementById("dl-title");
    const dlSub = document.getElementById("dl-sub");
    const dlTags = document.getElementById("dl-tags");
    const dlPwd = document.getElementById("dl-pwd");
    const dlCopy = document.getElementById("dl-copy");
    const dlGo = document.getElementById("dl-go");
    const dlDesc = document.getElementById("dl-desc");
    const downloads = window.TRACTLAB_DOWNLOADS || {};
    let dlLastFocused = null;
    let copyTimer = 0;

    const fallbackCopy = (text) => {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "0";
      ta.style.left = "0";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (e) {
        ok = false;
      }
      document.body.removeChild(ta);
      return ok;
    };

    const closeDownload = () => {
      if (!dlOverlay.classList.contains("open")) return;
      dlOverlay.classList.remove("open");
      document.body.classList.remove("modal-open");
      if (dlLastFocused && typeof dlLastFocused.focus === "function") dlLastFocused.focus();
    };

    const openDownload = (key) => {
      const data = downloads[key];
      if (!data) return;

      dlLastFocused = document.activeElement;
      dlId.textContent = data.id || "";
      dlTitle.textContent = data.title || "";
      dlSub.textContent = data.sub || "";
      dlTags.innerHTML = (data.tags || []).map((tag) => `<span class="chip">${tag}</span>`).join("");
      dlPwd.textContent = data.password || "";
      dlCopy.textContent = "复制提取码";
      if (data.url) dlGo.href = data.url;
      dlDesc.innerHTML = (data.desc || []).map((p) => `<p>${p}</p>`).join("");

      dlOverlay.classList.add("open");
      document.body.classList.add("modal-open");
      dlModal.scrollTop = 0;
      dlClose.focus();
    };

    const copyPassword = () => {
      const text = dlPwd.textContent.trim();
      const done = (ok) => {
        dlCopy.textContent = ok ? "已复制 ✓" : "复制失败，请手动选择";
        window.clearTimeout(copyTimer);
        copyTimer = window.setTimeout(() => {
          dlCopy.textContent = "复制提取码";
        }, 1800);
      };

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(
          () => done(true),
          () => done(fallbackCopy(text))
        );
        return;
      }
      done(fallbackCopy(text));
    };

    dlClose.addEventListener("click", closeDownload);
    dlOverlay.addEventListener("click", (event) => {
      if (event.target === dlOverlay) closeDownload();
    });
    dlOverlay.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", closeDownload);
    });
    dlCopy.addEventListener("click", copyPassword);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && dlOverlay.classList.contains("open")) closeDownload();
    });

    document.querySelectorAll("[data-download]").forEach((item) => {
      item.addEventListener("click", (event) => {
        event.preventDefault();
        openDownload(item.dataset.download);
      });
    });
  }
})();
