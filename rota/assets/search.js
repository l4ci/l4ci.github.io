// Load the generated title and section index only when someone opens search.
(function () {
  "use strict";
  const open = document.querySelector(".search-open");
  const dialog = document.querySelector(".search-dialog");
  if (!dialog || !dialog.showModal) return;
  const input = dialog.querySelector("input");
  const count = dialog.querySelector(".search-count");
  const list = dialog.querySelector("ul");
  const popular = ["getting-started/", "install/", "usage/parallel-rounds/", "reference/cli-helpers/", "troubleshooting/"];
  const entities = document.createElement("textarea");
  function decode(text) {
    // Decode typographic entities emitted by Kramdown. Only use text nodes in the results.
    entities.innerHTML = text.replace(/</g, "&lt;");
    return entities.value;
  }
  function normalize(value) {
    return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  }
  let index;
  let loading = false;
  function search() {
    if (!index) return;
    const query = normalize(input.value);
    const words = query.split(" ");
    let hits = [];
    if (!query) {
      hits = popular.map(path => index.find(row => row.url === "/rota/docs/" + path)).filter(Boolean);
    } else {
      for (const row of index) {
        if (!words.every(word => row.text.includes(word))) continue;
        const score = row.name === query ? 100 : row.name.startsWith(query) ? 80 :
          row.name.includes(query) ? 60 : words.every(word => row.name.includes(word)) ? 40 : 10;
        hits.push({ ...row, score: score + (row.section ? 0 : 5) });
      }
      hits.sort((a, b) => b.score - a.score || a.title.length - b.title.length);
    }
    const shown = hits.slice(0, 25);
    list.replaceChildren();
    count.textContent = !query ? "Quick links" : !hits.length ? "No matches. Try a command or a shorter phrase." :
      (hits.length > shown.length ? "Top 25 of " : "") + hits.length + (hits.length === 1 ? " result" : " results");
    for (const hit of shown) {
      const row = document.createElement("li");
      const link = document.createElement("a");
      const description = document.createElement("small");
      link.href = hit.url;
      link.textContent = hit.title;
      description.textContent = hit.summary;
      link.append(description);
      row.append(link);
      list.append(row);
    }
    list.scrollTop = 0;
  }
  async function show() {
    if (dialog.open) return;
    dialog.showModal();
    document.querySelector(".nav-toggle[aria-expanded=true]")?.click();
    input.select();
    if (index) return search();
    if (loading) return;
    loading = true;
    count.textContent = "Loading documentation…";
    try {
      const response = await fetch("/rota/search.json");
      if (!response.ok) throw new Error("Index unavailable");
      const guides = await response.json();
      index = guides.flatMap(guide => {
        const name = normalize(guide.title);
        const page = { title: guide.title, url: guide.url, summary: guide.summary, name, text: normalize(guide.title + " " + guide.summary + " " + guide.url) };
        return [page, ...guide.sections.map(([id, label]) => {
          const title = decode(label);
          return { title, name: normalize(title), section: true, url: guide.url + "#" + id,
            text: normalize(title + " " + guide.title), summary: guide.title };
        })];
      });
      search();
    } catch (error) {
      count.textContent = "Search is unavailable. Close this window and try again, or browse the docs.";
    } finally { loading = false; }
  }
  open.hidden = false;
  open.addEventListener("click", show);
  dialog.querySelector("button").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", e => {
    if (e.target.closest("a") || e.target === dialog) dialog.close();
  });
  input.addEventListener("input", search);
  document.addEventListener("keydown", e => {
    if (!dialog.open) {
      if (e.target.closest("input,textarea,select,[contenteditable]") || e.altKey) return;
      if ((e.key === "/" && !e.metaKey && !e.ctrlKey) || ((e.metaKey || e.ctrlKey) && e.key === "k")) {
        e.preventDefault();
        show();
      }
      return;
    }
    if (e.key === "Enter" && e.target === input && list.firstChild) {
      e.preventDefault();
      list.querySelector("a").click();
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const links = [input, ...list.querySelectorAll("a")];
      const next = links.indexOf(document.activeElement) + (e.key === "ArrowDown" ? 1 : -1);
      links[(next + links.length) % links.length].focus();
    }
  });
}());
