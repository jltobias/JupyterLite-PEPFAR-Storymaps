(() => {
  "use strict";

  const list = document.getElementById("news-list");
  const status = document.getElementById("news-status");
  let loaded = false;

  function addLink(parent, label, url) {
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = label;
    parent.appendChild(link);
  }

  function render(markdown) {
    let section;
    let count = 0;
    for (const line of markdown.split(/\r?\n/)) {
      const heading = line.match(/^## (\d{4})$/);
      if (heading) {
        section = document.createElement("section");
        section.className = "news-year";
        const title = document.createElement("h2");
        title.textContent = heading[1];
        section.appendChild(title);
        list.appendChild(section);
        continue;
      }
      const item = line.match(/^- \*\*(.+?) · (.+?)\*\* — \[([^\]]+)\]\((https:\/\/[^)]+)\)\.\s*(.*)$/);
      if (!item || !section) continue;
      const [, date, outlet, title, url, description] = item;
      const article = document.createElement("article");
      article.className = "news-card";
      const meta = document.createElement("p");
      meta.className = "news-meta";
      meta.textContent = date + " · " + outlet;
      const headline = document.createElement("h3");
      addLink(headline, title + " ↗", url);
      const summary = document.createElement("p");
      // NEWS.md contains one optional additional publisher-supported link.
      const extra = description.match(/^(.*?)\[([^\]]+)\]\((https:\/\/[^)]+)\)(.*)$/);
      if (extra) {
        summary.append(document.createTextNode(extra[1]));
        addLink(summary, extra[2], extra[3]);
        summary.append(document.createTextNode(extra[4]));
      } else summary.textContent = description;
      article.append(meta, headline, summary);
      section.appendChild(article);
      count++;
    }
    if (!count) throw new Error("No news links found");
    status.textContent = count + " selected articles · newest first";
  }

  async function load() {
    if (loaded) return;
    loaded = true;
    try {
      const response = await fetch("./NEWS.md");
      if (!response.ok) throw new Error("HTTP " + response.status);
      render(await response.text());
    } catch (error) {
      status.textContent = "The news links could not load here. Open the full NEWS.md archive using the link above.";
      console.warn("News archive unavailable:", error);
      loaded = false;
    }
  }

  window.addEventListener("news:shown", load);
  if (!document.getElementById("news-view").hidden) load();
})();
