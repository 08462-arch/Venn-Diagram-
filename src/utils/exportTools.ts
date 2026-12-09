import { CANVAS_HEIGHT, CANVAS_WIDTH } from '../data/templates';

function safeFileName(raw: string): string {
  return (
    raw
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'vennify-diagram'
  );
}

export async function exportElementToPng(
  element: HTMLElement,
  fileName: string
): Promise<void> {
  const { domToPng } = await import('modern-screenshot');
  const dataUrl = await domToPng(element, {
    scale: 2,
    width: CANVAS_WIDTH,
    height: CANVAS_HEIGHT,
    style: {
      transform: 'none',
      transformOrigin: 'top left',
    },
  });

  const link = document.createElement('a');
  link.download = `${safeFileName(fileName)}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function exportElementsToMultiPagePdf(
  elements: HTMLElement[],
  fileName: string
): Promise<void> {
  if (elements.length === 0) {
    throw new Error('No pages found to export.');
  }

  const [{ jsPDF }, { domToPng }] = await Promise.all([
    import('jspdf'),
    import('modern-screenshot'),
  ]);

  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'px',
    format: [CANVAS_WIDTH, CANVAS_HEIGHT],
    hotfixes: ['px_scaling'],
  });

  for (let i = 0; i < elements.length; i++) {
    const el = elements[i];
    const dataUrl = await domToPng(el, {
      scale: 2,
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      style: {
        transform: 'none',
        transformOrigin: 'top left',
      },
    });

    if (i > 0) {
      pdf.addPage([CANVAS_WIDTH, CANVAS_HEIGHT], 'landscape');
    }
    pdf.addImage(dataUrl, 'PNG', 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT, undefined, 'FAST');
  }

  pdf.save(`${safeFileName(fileName)}.pdf`);
}
