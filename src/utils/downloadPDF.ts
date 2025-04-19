// src/utils/downloadPDF.ts
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Downloads the provided HTML element as a PDF.
 * @param elementId - the id of the element to render as PDF.
 * @param filename - the filename to save as.
 */
export const downloadPDF = async (elementId: string, filename: string = 'withholding.pdf') => {
  const element = document.getElementById(elementId);
  if (!element) return console.error('Element not found:', elementId);

  try {
    const canvas = await html2canvas(element, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');

    const pdf = new jsPDF('p', 'pt', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(filename);
  } catch (error) {
    console.error('Error generating PDF:', error);
  }
};
