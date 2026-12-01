/**
 * GAURAV BHASKAR — REPORT INDEX PAGE CONTROLLER
 * Adds per-report PDF download buttons on all 22 entries and handles combined chronological PDF export.
 */

document.addEventListener("DOMContentLoaded", () => {
  const dataset = (window.EXPERIMENTS_DATA && Array.isArray(window.EXPERIMENTS_DATA))
    ? window.EXPERIMENTS_DATA
    : [];

  const downloadAllPdfBtn = document.getElementById("download-all-pdf-btn");
  const pdfStatusEl = document.getElementById("pdf-download-status");

  // Add an individual "Download PDF" button to every report entry on report.html
  dataset.forEach((entry) => {
    const article = document.getElementById(entry.id);
    if (!article) return;

    const actions = article.querySelector(".report-entry__actions");
    if (!actions) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn--ghost";
    btn.innerHTML = 'Download PDF <span aria-hidden="true">&#8595;</span>';

    btn.addEventListener("click", async () => {
      const originalHtml = btn.innerHTML;
      btn.disabled = true;
      btn.textContent = "Generating PDF…";

      try {
        const bodyHtml = await window.PDFExporter.resolveReportBodyHtml(entry, article);
        const filename = `${entry.id}-report.pdf`;
        await window.PDFExporter.downloadSingleReport(
          {
            kicker: `${entry.trackLabel} · ${entry.categoryLabel}`,
            title: entry.title,
            folder: entry.subCategory
          },
          bodyHtml,
          filename
        );
      } catch (err) {
        console.error(`Failed to export ${entry.id}:`, err);
        alert("Failed to generate PDF. Please try again.");
      } finally {
        btn.disabled = false;
        btn.innerHTML = originalHtml;
      }
    });

    actions.appendChild(btn);
  });

  // Download all 22 reports combined in chronological order
  if (downloadAllPdfBtn) {
    downloadAllPdfBtn.addEventListener("click", async () => {
      const originalHtml = downloadAllPdfBtn.innerHTML;
      downloadAllPdfBtn.disabled = true;
      downloadAllPdfBtn.textContent = "Preparing PDF…";

      if (pdfStatusEl) {
        pdfStatusEl.hidden = false;
        pdfStatusEl.innerHTML = "<p>Starting combined PDF generation…</p>";
      }

      try {
        await window.PDFExporter.downloadAllReports(dataset, (current, total, title) => {
          if (pdfStatusEl) {
            pdfStatusEl.innerHTML = `<p>Rendering report ${current}/${total}: ${window.MarkdownUtils.escHtml(title)}…</p>`;
          }
        });

        if (pdfStatusEl) {
          pdfStatusEl.innerHTML = "<p>✓ Combined chronological PDF downloaded successfully!</p>";
          setTimeout(() => {
            pdfStatusEl.hidden = true;
          }, 4000);
        }
      } catch (err) {
        console.error("Combined PDF generation failed:", err);
        if (pdfStatusEl) {
          pdfStatusEl.innerHTML = "<p>✗ Failed to generate combined PDF. Please try again.</p>";
          setTimeout(() => {
            pdfStatusEl.hidden = true;
          }, 5000);
        }
      } finally {
        downloadAllPdfBtn.disabled = false;
        downloadAllPdfBtn.innerHTML = originalHtml;
      }
    });
  }
});
