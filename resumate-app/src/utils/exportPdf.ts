import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Exports a DOM paper element to an A4 PDF cleanly without blank trailing pages.
 * - When `forceSinglePage` is true (Cover Letters), always fits onto 1 A4 page.
 * - For Resumes, if content height fits within ~1.09x A4 height, scales to 1 exact A4 page.
 */
export async function exportElementToPdf(
  elementId: string,
  filename: string,
  forceSinglePage = false
): Promise<void> {
  const element = document.getElementById(elementId);
  if (!element) return;

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#ffffff',
    logging: false,
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageWidth = 210;
  const pageHeight = 297;

  const naturalHeightAtFullWidth = (canvas.height * pageWidth) / canvas.width;

  // Single-page mode: Cover Letters always, or Resumes that fit on 1 page
  if (forceSinglePage || naturalHeightAtFullWidth <= 325) {
    let renderW = pageWidth;
    let renderH = naturalHeightAtFullWidth;

    if (renderH > pageHeight) {
      const ratio = pageHeight / renderH;
      renderH = pageHeight;
      renderW = pageWidth * ratio;
    }

    const offsetX = (pageWidth - renderW) / 2;
    pdf.addImage(imgData, 'PNG', offsetX, 0, renderW, renderH);
    pdf.save(filename);
    return;
  }

  // Multi-page Resume mode (only when genuinely > 1 page, never adds trailing blank page)
  let heightLeft = naturalHeightAtFullWidth;
  let position = 0;

  pdf.addImage(imgData, 'PNG', 0, position, pageWidth, naturalHeightAtFullWidth);
  heightLeft -= pageHeight;

  while (heightLeft > 8) {
    position -= pageHeight;
    pdf.addPage();
    pdf.addImage(imgData, 'PNG', 0, position, pageWidth, naturalHeightAtFullWidth);
    heightLeft -= pageHeight;
  }

  pdf.save(filename);
}
