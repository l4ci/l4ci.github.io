// rota site: theme toggle, docs nav drawer, heading anchors, on-page toc, copy buttons, mermaid.
(function () {
  "use strict";
  var root = document.documentElement;

  function currentTheme() {
    if (root.dataset.theme) return root.dataset.theme;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  document.addEventListener("DOMContentLoaded", function () {
    var toggle = document.querySelector(".theme-toggle");
    if (toggle) {
      toggle.addEventListener("click", function () {
        var next = currentTheme() === "dark" ? "light" : "dark";
        root.dataset.theme = next;
        try { localStorage.setItem("rota-theme", next); } catch (e) {}
      });
    }

    // Sticky offsets follow the real header and toggle heights, so nothing gaps or overlaps.
    var mast = document.querySelector(".masthead");
    var navBtn = document.querySelector(".nav-toggle");
    function measure() {
      root.style.setProperty("--mast-h", mast.getBoundingClientRect().height + "px");
      root.style.setProperty("--toggle-h", (navBtn ? navBtn.getBoundingClientRect().height : 0) + "px");
    }
    if (mast) {
      measure();
      if ("ResizeObserver" in window) new ResizeObserver(measure).observe(mast);
      window.addEventListener("resize", measure);
    }

    var nav = document.getElementById("docnav");
    function revealCurrentDoc() {
      if (!nav || !nav.clientHeight) return;
      var current = nav.querySelector("[aria-current]");
      if (!current) return;
      var bounds = nav.getBoundingClientRect();
      var item = current.getBoundingClientRect();
      if (item.bottom > bounds.bottom || item.top < bounds.top) {
        nav.scrollTop += item.top - bounds.top - nav.clientHeight / 2 + item.height / 2;
      }
    }
    revealCurrentDoc();
    if (document.fonts) document.fonts.ready.then(revealCurrentDoc);
    if (navBtn && nav) {
      var mobileNav = window.matchMedia("(max-width: 820px)");
      var covered = document.querySelectorAll(".article, .toc, .colophon");
      function setOpen(open) {
        open = open && mobileNav.matches;
        covered.forEach(function (element) { element.inert = open; });
        nav.classList.toggle("open", open);
        navBtn.setAttribute("aria-expanded", String(open));
        if (open) {
          revealCurrentDoc();
        }
      }
      mobileNav.addEventListener("change", function () { setOpen(false); });
      navBtn.addEventListener("click", function () { setOpen(!nav.classList.contains("open")); });
      nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && nav.classList.contains("open")) { setOpen(false); navBtn.focus(); }
      });
    }

    var prose = document.querySelector(".prose");
    if (prose) {
      var heads = prose.querySelectorAll("h2[id], h3[id], h4[id]");
      heads.forEach(function (h) {
        var a = document.createElement("a");
        a.className = "anchor";
        a.href = "#" + h.id;
        a.setAttribute("aria-label", "Link to this section");
        a.textContent = "#";
        h.appendChild(a);
      });

      var toc = document.querySelector(".toc");
      var tocHeads = prose.querySelectorAll("h2[id], h3[id]");
      if (toc && tocHeads.length > 1) {
        var title = document.createElement("h2");
        title.textContent = "On this page";
        var ol = document.createElement("ol");
        var links = [];
        tocHeads.forEach(function (h) {
          var li = document.createElement("li");
          li.className = h.tagName === "H3" ? "l3" : "l2";
          var a = document.createElement("a");
          a.href = "#" + h.id;
          var clone = h.cloneNode(true);
          var anchor = clone.querySelector(".anchor");
          if (anchor) anchor.remove();
          a.innerHTML = clone.innerHTML;
          li.appendChild(a);
          ol.appendChild(li);
          links.push({ a: a, h: h });
        });
        toc.appendChild(title);
        toc.appendChild(ol);

        if ("IntersectionObserver" in window) {
          var visible = new Set();
          var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
              if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target);
            });
            var first = links.find(function (l) { return visible.has(l.h); });
            if (!first) return;
            links.forEach(function (l) {
              if (l === first) l.a.setAttribute("aria-current", "true");
              else l.a.removeAttribute("aria-current");
            });
          }, { rootMargin: "-64px 0px -60% 0px" });
          links.forEach(function (l) { io.observe(l.h); });
        }
      }
    }

    // One copy action per block; a denied clipboard still leaves selectable text.
    var copyStatus;
    function attachCopy(button, source, label) {
      var reset;
      button.addEventListener("click", async function () {
        window.clearTimeout(reset);
        if (!copyStatus) {
          copyStatus = document.createElement("span");
          copyStatus.className = "copy-status";
          copyStatus.setAttribute("role", "status");
          document.body.appendChild(copyStatus);
        }
        copyStatus.textContent = "";
        try {
          await navigator.clipboard.writeText(source.textContent.replace(/\n$/, ""));
          button.textContent = "Copied";
          button.dataset.done = "";
          copyStatus.textContent = "Copied to clipboard.";
        } catch (error) {
          var range = document.createRange();
          range.selectNodeContents(source);
          var selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
          button.textContent = "Copy manually";
          copyStatus.textContent = "Clipboard unavailable. The text is selected; copy it manually.";
        }
        reset = window.setTimeout(function () {
          button.textContent = label;
          delete button.dataset.done;
          copyStatus.textContent = "";
        }, 4000);
      });
    }
    document.querySelectorAll(".prompt-copy").forEach(function (button) {
      var source = document.querySelector(button.dataset.copy);
      if (!source) return;
      button.hidden = false;
      attachCopy(button, source, "Copy");
    });
    document.querySelectorAll("pre").forEach(function (pre) {
      if (pre.closest(".mermaid, .install-prompt, [data-term]")) return;
      var code = pre.querySelector("code");
      if (!code || code.classList.contains("language-mermaid")) return;
      var button = document.createElement("button");
      button.type = "button";
      button.className = "copy";
      button.textContent = "Copy";
      attachCopy(button, code, "Copy");
      pre.classList.add("has-copy");
      pre.appendChild(button);
    });

    var motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    var reduce = motionPreference.matches;
    motionPreference.addEventListener("change", function () {
      reduce = motionPreference.matches;
      if (reduce) document.querySelectorAll("[data-term][data-ready]").forEach(play);
    });

    // Terminal playback: type the command, then print the output a line at a time.
    function prepTerm(term) {
      if (term.hasAttribute("data-ready")) return;
      term.dataset.ready = "";
      term.querySelectorAll(".t-you").forEach(function (el) { el.dataset.text = el.textContent; });
      term.querySelectorAll(".t-agent").forEach(function (pre) {
        var lines = pre.textContent.replace(/\n$/, "").split("\n");
        pre.textContent = "";
        lines.forEach(function (l) {
          var span = document.createElement("span");
          span.className = "t-line";
          span.textContent = l + "\n";
          pre.appendChild(span);
        });
      });
      var replay = term.querySelector(".term-replay");
      if (replay) {
        replay.hidden = false;
        replay.addEventListener("click", function () { play(term); });
      }
    }

    function play(term) {
      prepTerm(term);
      var token = (term._token = {});
      var parts = term.querySelectorAll(".t-you, .t-line");
      if (reduce) {
        parts.forEach(function (p) { if (p.dataset.text) p.textContent = p.dataset.text; p.classList.add("on"); });
        return;
      }
      parts.forEach(function (p) { p.classList.remove("on"); if (p.dataset.text) p.textContent = ""; });
      var i = 0;
      (function next() {
        if (term._token !== token || i >= parts.length) return;
        var p = parts[i++];
        p.classList.add("on");
        if (p.dataset.text) {
          var text = p.dataset.text, n = 0;
          (function type() {
            if (term._token !== token) return;
            p.textContent = text.slice(0, ++n);
            if (n < text.length) setTimeout(type, 22);
            else setTimeout(next, 380);
          })();
        } else {
          setTimeout(next, 90);
        }
      })();
    }

    // Static terminals on skill pages play once when scrolled into view.
    var pageTerms = document.querySelectorAll(".prose [data-term], .examples [data-term]");
    if (pageTerms.length && "IntersectionObserver" in window) {
      var tio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { tio.unobserve(e.target); play(e.target); }
        });
      }, { threshold: 0.4 });
      pageTerms.forEach(function (t) { prepTerm(t); tio.observe(t); });
    }

    var diagrams = document.querySelectorAll("code.language-mermaid");
    if (diagrams.length) {
      diagrams.forEach(function (code) {
        var wrap = code.closest("div.highlighter-rouge") || code.closest("pre");
        var div = document.createElement("div");
        div.className = "mermaid";
        div.textContent = code.textContent;
        wrap.replaceWith(div);
      });
      import("https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.esm.min.mjs").then(function (m) {
        var colors = getComputedStyle(root);
        function color(name) { return colors.getPropertyValue(name).trim(); }
        m.default.initialize({
          startOnLoad: false,
          theme: "base",
          fontFamily: "Martian Mono, ui-monospace, monospace",
          themeVariables: {
            background: color("--paper"), primaryColor: color("--paper-2"),
            primaryTextColor: color("--ink"), primaryBorderColor: color("--muted"),
            secondaryColor: color("--paper-2"), tertiaryColor: color("--paper-2"),
            lineColor: color("--muted"), fontSize: "13px"
          }
        });
        return m.default.run({ querySelector: ".mermaid" });
      }).catch(function () {
        // Keep the text readable even when the external renderer is unavailable.
        document.querySelectorAll(".mermaid").forEach(function (diagram) {
          diagram.style.whiteSpace = "pre-wrap";
        });
      });
    }
  });
})();
