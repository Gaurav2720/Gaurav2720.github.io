/**
 * GAURAV BHASKAR — ON-SITE MARKDOWN REPORT VIEWER
 * Fetches local report markdown files, renders GFM HTML, and exports to PDF.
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
  const downloadPdfBtn = document.getElementById("download-pdf-btn");

  const { escHtml, renderMarkdown, REPORT_FILES } = window.MarkdownUtils;

  const dataset = (window.EXPERIMENTS_DATA && Array.isArray(window.EXPERIMENTS_DATA))
    ? window.EXPERIMENTS_DATA
    : [];

  const entry = dataset.find((item) => item.id === docId);

  let pdfMeta = {
    kicker: "Consolidated Report Index",
    title: "Master Report",
    folder: "report.md"
  };

  if (docId === "index") {
    document.title = "Consolidated report.md — Gaurav Bhaskar";
    kickerEl.textContent = "Consolidated Markdown Index";
    titleEl.innerHTML = 'Master Report<span class="accent">.</span>';
    subtitleEl.textContent = "Full consolidated report.md rendered directly on-site.";
    if (downloadPdfBtn) downloadPdfBtn.hidden = false;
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
    if (downloadPdfBtn) downloadPdfBtn.hidden = false;
    pdfMeta = {
      kicker: `${entry.trackLabel} · ${entry.categoryLabel}`,
      title: entry.title,
      folder: entry.subCategory
    };
  }

  if (downloadPdfBtn) {
    downloadPdfBtn.addEventListener("click", async () => {
      const originalHtml = downloadPdfBtn.innerHTML;
      downloadPdfBtn.disabled = true;
      downloadPdfBtn.textContent = "Generating PDF…";
      try {
        const filename = `${docId.replace(/[^a-z0-9-]/gi, "-")}-report.pdf`;
        await window.PDFExporter.downloadSingleReport(pdfMeta, contentEl.innerHTML, filename);
      } catch (err) {
        console.error("PDF generation failed:", err);
        alert("Failed to generate PDF. Please try again.");
      } finally {
        downloadPdfBtn.disabled = false;
        downloadPdfBtn.innerHTML = originalHtml;
      }
    });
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
