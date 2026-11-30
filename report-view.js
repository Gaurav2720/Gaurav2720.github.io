/**
 * GAURAV BHASKAR — ON-SITE MARKDOWN REPORT VIEWER
 * Fetches local report markdown files and renders GFM-compatible HTML on-site.
 */

document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const docId = params.get("id") || "index";

  const titleEl = document.getElementById("doc-title");
  const subtitleEl = document.getElementById("doc-subtitle");
  const kickerEl = document.getElementById("doc-kicker");
  const codeLinkEl = document.getElementById("code-folder-link");
  const backLinkEl = document.getElementById("back-to-reports");
  const contentEl = document.getElementById("markdown-content");

  const dataset = (window.EXPERIMENTS_DATA && Array.isArray(window.EXPERIMENTS_DATA))
    ? window.EXPERIMENTS_DATA
    : [];

  const entry = dataset.find((item) => item.id === docId);

  const REPORT_FILES = {
    "index": "report.md",
    "lab-1": "reports/lab-1.md",
    "lab-2": "reports/lab-2.md",
    "lab-3": "reports/lab-3.md",
    "lab-4": "reports/lab-4.md",
    "lab-5": "reports/lab-5.md",
    "lab-6": "reports/lab-6.md",
    "lab-7": "reports/lab-7.md",
    "lab-8": "reports/lab-8.md",
    "lab-9": "reports/lab-9.md",
    "theory-7": "reports/theory-8.md",
    "theory-10": "reports/theory-10.md",
    "pbl-1": "reports/pbl-1.md"
  };

  if (docId === "index") {
    document.title = "Consolidated report.md — Gaurav Bhaskar";
    kickerEl.textContent = "Consolidated Markdown Index";
    titleEl.innerHTML = 'Master Report<span class="accent">.</span>';
    subtitleEl.textContent = "Full consolidated report.md rendered directly on-site.";
  } else if (entry) {
    document.title = `${entry.title} — Report`;
    kickerEl.textContent = `${entry.trackLabel} · ${entry.categoryLabel}`;
    titleEl.innerHTML = `${escHtml(entry.title)}<span class="accent">.</span>`;
    subtitleEl.textContent = entry.subCategory
      ? `Source folder: ${entry.subCategory}`
      : entry.description;
    if (backLinkEl) backLinkEl.href = `report.html#${encodeURIComponent(entry.id)}`;
    if (codeLinkEl && entry.link) {
      codeLinkEl.href = entry.link;
      codeLinkEl.hidden = false;
    }
  }

  function escHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function inlineFormat(text) {
    const codeSpans = [];
    let out = text.replace(/`([^`]+)`/g, (_, code) => {
      const idx = codeSpans.length;
      codeSpans.push(`<code>${escHtml(code)}</code>`);
      return `@@CODE_${idx}@@`;
    });

    out = escHtml(out);
    out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
      const safeUrl = url.trim();
      const isExternal = /^https?:\/\//i.test(safeUrl);
      const attrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : "";
      return `<a href="${escHtml(safeUrl)}"${attrs}>${label}</a>`;
    });
    out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    out = out.replace(/\*([^*]+)\*/g, "<em>$1</em>");

    out = out.replace(/@@CODE_(\d+)@@/g, (_, i) => codeSpans[Number(i)]);
    return out;
  }

  function slugify(text) {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");
  }

  function renderMarkdown(md) {
    const lines = md.replace(/\r\n/g, "\n").split("\n");
    const html = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      // Fenced code block
      if (/^```/.test(line)) {
        const lang = line.slice(3).trim();
        const codeLines = [];
        i += 1;
        while (i < lines.length && !/^```/.test(lines[i])) {
          codeLines.push(lines[i]);
          i += 1;
        }
        i += 1;
        html.push(
          `<pre><code class="language-${escHtml(lang || "text")}">${escHtml(codeLines.join("\n"))}</code></pre>`
        );
        continue;
      }

      // Blank line
      if (!line.trim()) {
        i += 1;
        continue;
      }

      // Horizontal rule
      if (/^(-{3,}|\*{3,}|_{3,})$/.test(line.trim())) {
        html.push("<hr>");
        i += 1;
        continue;
      }

      // Headings
      const headingMatch = line.match(/^(#{1,6})\s+(.*)$/);
      if (headingMatch) {
        const level = headingMatch[1].length;
        const rawText = headingMatch[2].trim();
        const id = slugify(rawText);
        html.push(`<h${level} id="${id}">${inlineFormat(rawText)}</h${level}>`);
        i += 1;
        continue;
      }

      // Blockquote
      if (/^>\s?/.test(line)) {
        const quoteLines = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) {
          quoteLines.push(lines[i].replace(/^>\s?/, ""));
          i += 1;
        }
        html.push(`<blockquote><p>${inlineFormat(quoteLines.join(" "))}</p></blockquote>`);
        continue;
      }

      // Table
      if (line.includes("|") && i + 1 < lines.length && /^\s*\|?[\s:-]+\|/.test(lines[i + 1])) {
        const splitRow = (row) =>
          row
            .trim()
            .replace(/^\|/, "")
            .replace(/\|$/, "")
            .split("|")
            .map((cell) => cell.trim());

        const headers = splitRow(line);
        i += 2; // skip header and separator
        const rows = [];
        while (i < lines.length && lines[i].includes("|") && lines[i].trim() !== "") {
          rows.push(splitRow(lines[i]));
          i += 1;
        }
        const thead = `<thead><tr>${headers.map((h) => `<th>${inlineFormat(h)}</th>`).join("")}</tr></thead>`;
        const tbody = rows.length
          ? `<tbody>${rows
              .map((r) => `<tr>${r.map((c) => `<td>${inlineFormat(c)}</td>`).join("")}</tr>`)
              .join("")}</tbody>`
          : "";
        html.push(`<div class="md-table-wrap"><table>${thead}${tbody}</table></div>`);
        continue;
      }

      // Unordered list
      if (/^\s*[-*+]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*[-*+]\s+/, ""));
          i += 1;
        }
        html.push(`<ul>${items.map((it) => `<li>${inlineFormat(it)}</li>`).join("")}</ul>`);
        continue;
      }

      // Ordered list
      if (/^\s*\d+\.\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*\d+\.\s+/, ""));
          i += 1;
        }
        html.push(`<ol>${items.map((it) => `<li>${inlineFormat(it)}</li>`).join("")}</ol>`);
        continue;
      }

      // Paragraph
      const paraLines = [];
      while (
        i < lines.length &&
        lines[i].trim() !== "" &&
        !/^(#{1,6}\s|```|>|\s*[-*+]\s|\s*\d+\.\s|-{3,}$|\*{3,}$)/.test(lines[i])
      ) {
        paraLines.push(lines[i].trim());
        i += 1;
      }
      if (paraLines.length) {
        html.push(`<p>${inlineFormat(paraLines.join(" "))}</p>`);
      } else {
        i += 1;
      }
    }

    return html.join("\n");
  }

  const filePath = REPORT_FILES[docId];
  if (!filePath) {
    contentEl.innerHTML = `<p>Report not found for <code>${escHtml(docId)}</code>. <a href="report.html">Return to Reports</a>.</p>`;
    return;
  }

  fetch(filePath)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.text();
    })
    .then((md) => {
      contentEl.innerHTML = renderMarkdown(md);
    })
    .catch((err) => {
      contentEl.innerHTML = `<p>Unable to load report (${escHtml(err.message)}). <a href="report.html">Return to Reports</a>.</p>`;
    });
});
