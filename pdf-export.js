/**
 * GAURAV BHASKAR — SHARED MARKDOWN & PDF EXPORT MODULE
 * Provides GFM markdown rendering and paginated A4 PDF export (single + combined chronological).
 */

(function () {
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

      if (!line.trim()) {
        i += 1;
        continue;
      }

      if (/^(-{3,}|\*{3,}|_{3,})$/.test(line.trim())) {
        html.push("<hr>");
        i += 1;
        continue;
      }

      const headingMatch = line.match(/^(#{1,6})\s+(.*)$/);
      if (headingMatch) {
        const level = headingMatch[1].length;
        const rawText = headingMatch[2].trim();
        const id = slugify(rawText);
        html.push(`<h${level} id="${id}">${inlineFormat(rawText)}</h${level}>`);
        i += 1;
        continue;
      }

      if (/^>\s?/.test(line)) {
        const quoteLines = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) {
          quoteLines.push(lines[i].replace(/^>\s?/, ""));
          i += 1;
        }
        html.push(`<blockquote><p>${inlineFormat(quoteLines.join(" "))}</p></blockquote>`);
        continue;
      }

      if (line.includes("|") && i + 1 < lines.length && /^\s*\|?[\s:-]+\|/.test(lines[i + 1])) {
        const splitRow = (row) =>
          row
            .trim()
            .replace(/^\|/, "")
            .replace(/\|$/, "")
            .split("|")
            .map((cell) => cell.trim());

        const headers = splitRow(line);
        i += 2;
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

      if (/^\s*[-*+]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*[-*+]\s+/, ""));
          i += 1;
        }
        html.push(`<ul>${items.map((it) => `<li>${inlineFormat(it)}</li>`).join("")}</ul>`);
        continue;
      }

      if (/^\s*\d+\.\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*\d+\.\s+/, ""));
          i += 1;
        }
        html.push(`<ol>${items.map((it) => `<li>${inlineFormat(it)}</li>`).join("")}</ol>`);
        continue;
      }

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
    "theory-1": "reports/theory-1.md",
    "theory-2": "reports/theory-2.md",
    "theory-3": "reports/theory-3.md",
    "theory-4": "reports/theory-4.md",
    "theory-5": "reports/theory-5.md",
    "theory-6": "reports/theory-6.md",
    "theory-7": "reports/theory-7.md",
    "theory-8": "reports/theory-8.md",
    "theory-9": "reports/theory-9.md",
    "theory-10": "reports/theory-10.md",
    "assignment-1": "reports/assignment-1.md",
    "assignment-2": "reports/assignment-2.md",
    "pbl-1": "reports/pbl-1.md"
  };

  function createPdfShell() {
    const shell = document.createElement("div");
    shell.className = "pdf-render-shell";
    shell.setAttribute("aria-hidden", "true");
    document.body.appendChild(shell);
    return shell;
  }

  function buildHeaderHtml(meta) {
    const kicker = meta.kicker ? `<div class="pdf-doc-kicker">${escHtml(meta.kicker)}</div>` : "";
    const folder = meta.folder ? `<div class="pdf-doc-folder">${escHtml(meta.folder)}</div>` : "";
    return `
      <header class="pdf-doc-header">
        ${kicker}
        <h1 class="pdf-doc-title">${escHtml(meta.title || "Report")}</h1>
        ${folder}
      </header>
    `;
  }

  /**
   * Renders an array of DOM nodes into A4 pages inside `pdf` by grouping blocks
   * so no block is split mid-line and canvas height stays bounded.
   */
  async function appendNodesToPdf(pdf, headerHtml, bodyHtml, isFirstPage) {
    const shell = createPdfShell();
    const MAX_PAGE_PX = 1040; // ~A4 printable height at 794px width
    const PAGE_WIDTH_MM = 190;
    const PAGE_MARGIN_MM = 10;

    try {
      const staging = document.createElement("div");
      staging.className = "markdown-body pdf-staging";
      staging.innerHTML = bodyHtml;
      shell.appendChild(staging);

      const children = Array.from(staging.children);
      const pages = [];
      let currentPage = document.createElement("div");
      currentPage.className = "pdf-page-box markdown-body";
      currentPage.innerHTML = headerHtml;
      shell.appendChild(currentPage);

      if (children.length === 0) {
        pages.push(currentPage);
      } else {
        for (const child of children) {
          const clone = child.cloneNode(true);
          currentPage.appendChild(clone);

          if (currentPage.scrollHeight > MAX_PAGE_PX && currentPage.children.length > 1) {
            currentPage.removeChild(clone);
            pages.push(currentPage);

            currentPage = document.createElement("div");
            currentPage.className = "pdf-page-box markdown-body";
            shell.appendChild(currentPage);
            currentPage.appendChild(clone);
          }
        }
        pages.push(currentPage);
      }

      staging.remove();

      let addedFirst = isFirstPage;
      for (const pageEl of pages) {
        const canvas = await window.html2canvas(pageEl, {
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: "#f4efe6",
          width: pageEl.scrollWidth,
          height: pageEl.scrollHeight
        });

        const imgData = canvas.toDataURL("image/jpeg", 0.92);
        const imgHeight = (canvas.height * PAGE_WIDTH_MM) / canvas.width;

        if (!addedFirst) {
          pdf.addPage();
        }
        addedFirst = false;

        // If a single huge block exceeded A4 height, scale or slice safely
        const maxMm = 277;
        if (imgHeight <= maxMm) {
          pdf.addImage(imgData, "JPEG", PAGE_MARGIN_MM, PAGE_MARGIN_MM, PAGE_WIDTH_MM, imgHeight);
        } else {
          let heightLeft = imgHeight;
          let yPos = PAGE_MARGIN_MM;
          pdf.addImage(imgData, "JPEG", PAGE_MARGIN_MM, yPos, PAGE_WIDTH_MM, imgHeight);
          heightLeft -= maxMm;
          while (heightLeft > 0) {
            yPos = heightLeft - imgHeight + PAGE_MARGIN_MM;
            pdf.addPage();
            pdf.addImage(imgData, "JPEG", PAGE_MARGIN_MM, yPos, PAGE_WIDTH_MM, imgHeight);
            heightLeft -= maxMm;
          }
        }
      }
    } finally {
      shell.remove();
    }
  }

  async function resolveReportBodyHtml(entry, articleEl) {
    const mdPath = REPORT_FILES[entry.id];
    if (mdPath) {
      const res = await fetch(mdPath);
      if (res.ok) {
        const md = await res.text();
        return renderMarkdown(md);
      }
    }

    if (articleEl) {
      const bodyClone = articleEl.querySelector(".report-entry__body").cloneNode(true);
      const actions = bodyClone.querySelector(".report-entry__actions");
      if (actions) actions.remove();
      return bodyClone.innerHTML;
    }

    return `<p>${escHtml(entry.description || "")}</p>`;
  }

  async function downloadSingleReport(meta, bodyHtml, filename) {
    if (!window.jspdf || !window.html2canvas) {
      throw new Error("PDF libraries failed to load.");
    }
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
      compress: true
    });

    await appendNodesToPdf(pdf, buildHeaderHtml(meta), bodyHtml, true);
    pdf.save(filename);
  }

  async function downloadAllReports(entries, onProgress) {
    if (!window.jspdf || !window.html2canvas) {
      throw new Error("PDF libraries failed to load.");
    }
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
      compress: true
    });

    // Cover Page
    pdf.setFillColor(244, 239, 230);
    pdf.rect(0, 0, 210, 297, "F");
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(10);
    pdf.setTextColor(200, 67, 31);
    pdf.text("SEMESTER 5 · BACKEND DEVELOPMENT (CSFS3008P)", 18, 36);

    pdf.setFontSize(30);
    pdf.setTextColor(11, 11, 12);
    pdf.text("Lab, Theory, Assignments", 18, 56);
    pdf.text("& PBL Reports", 18, 70);

    pdf.setDrawColor(232, 85, 43);
    pdf.setLineWidth(0.8);
    pdf.line(18, 80, 192, 80);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(11);
    pdf.setTextColor(93, 88, 79);
    const intro = pdf.splitTextToSize(
      "Consolidated chronological compilation of all Laboratory Practicals, Theory Classes (Units 1–5), Theory Assignments, and Project-Based Learning (PBL) reports.",
      172
    );
    pdf.text(intro, 18, 94);

    pdf.setFontSize(10);
    pdf.setTextColor(11, 11, 12);
    pdf.text("Student: Gaurav Bhaskar", 18, 126);
    pdf.text("SAP ID: 590012457", 18, 134);
    pdf.text("Programme: B.Tech CSE, UPES", 18, 142);
    pdf.text(`Total Reports: ${entries.length}`, 18, 150);
    pdf.text(`Generated: ${new Date().toLocaleDateString()}`, 18, 158);

    // Table of Contents
    pdf.addPage();
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(16);
    pdf.setTextColor(11, 11, 12);
    pdf.text("Table of Contents (Chronological Order)", 18, 22);

    let tocY = 34;
    let currentTrack = "";
    entries.forEach((entry, idx) => {
      if (entry.trackLabel !== currentTrack) {
        currentTrack = entry.trackLabel;
        if (tocY > 265) {
          pdf.addPage();
          tocY = 22;
        }
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(10);
        pdf.setTextColor(200, 67, 31);
        pdf.text(currentTrack.toUpperCase(), 18, tocY);
        tocY += 7;
      }

      if (tocY > 275) {
        pdf.addPage();
        tocY = 22;
      }
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9.5);
      pdf.setTextColor(20, 20, 22);
      const num = String(idx + 1).padStart(2, "0");
      pdf.text(`${num}. ${entry.title} (${entry.categoryLabel})`, 22, tocY);
      tocY += 6;
    });

    // Append every report in chronological order
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      if (onProgress) onProgress(i + 1, entries.length, entry.title);

      const articleEl = document.getElementById(entry.id);
      const bodyHtml = await resolveReportBodyHtml(entry, articleEl);
      const headerHtml = buildHeaderHtml({
        kicker: `${String(i + 1).padStart(2, "0")} · ${entry.trackLabel} · ${entry.categoryLabel}`,
        title: entry.title,
        folder: entry.subCategory
      });

      await appendNodesToPdf(pdf, headerHtml, bodyHtml, false);
    }

    pdf.save("Gaurav-Bhaskar-All-Backend-Reports.pdf");
  }

  window.MarkdownUtils = {
    escHtml,
    renderMarkdown,
    REPORT_FILES
  };

  window.PDFExporter = {
    resolveReportBodyHtml,
    downloadSingleReport,
    downloadAllReports
  };
})();
