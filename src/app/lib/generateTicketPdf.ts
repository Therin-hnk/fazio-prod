import jsPDF from 'jspdf';
import QRCode from 'qrcode';
import driveImageLoader from './driveImageLoader';

export interface TicketPdfData {
  code: string;
  qrCodeData?: string;
  eventName?: string;
  eventImage?: string | null;
  eventType?: string | null;
  categoryName?: string;
  price?: number;
  buyerName?: string | null;
  buyerEmail?: string | null;
  buyerPhone?: string | null;
  location?: string | null;
  startDate?: string | null;
  status?: string;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 2
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines && words.length > 0) {
    let last = lines[maxLines - 1];
    while (ctx.measureText(last + '…').width > maxWidth && last.length > 3) {
      last = last.slice(0, -1);
    }
    if (words.join(' ').length > lines.join(' ').length) {
      lines[maxLines - 1] = `${last}…`;
    }
  }
  return lines;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function loadCoverImageSafe(rawUrl?: string | null): Promise<HTMLImageElement | null> {
  if (!rawUrl?.trim()) return Promise.resolve(null);
  const trimmed = rawUrl.trim();
  const isExternal = trimmed.startsWith('http://') || trimmed.startsWith('https://');
  const src = isExternal
    ? `/api/public/image-proxy?url=${encodeURIComponent(trimmed)}`
    : driveImageLoader({ src: trimmed });

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = setTimeout(() => resolve(null), 6000);
    img.onload = () => {
      clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    img.src = src;
  });
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const sw = img.naturalWidth || img.width;
  const sh = img.naturalHeight || img.height;
  if (!sw || !sh) return;

  const targetRatio = dw / dh;
  const sourceRatio = sw / sh;
  let sx = 0;
  let sy = 0;
  let sWidth = sw;
  let sHeight = sh;

  if (sourceRatio > targetRatio) {
    sWidth = sh * targetRatio;
    sx = (sw - sWidth) / 2;
  } else {
    sHeight = sw / targetRatio;
    sy = (sh - sHeight) / 2;
  }

  ctx.drawImage(img, sx, sy, sWidth, sHeight, dx, dy, dw, dh);
}

export async function renderModernTicketDataUrl(ticket: TicketPdfData): Promise<string> {
  const W = 1000;
  const H = 1580;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D indisponible');

  // 1. Warm editorial stone background
  ctx.fillStyle = '#EFECE6';
  ctx.fillRect(0, 0, W, H);

  const cardX = 44;
  const cardY = 44;
  const cardW = 912;
  const cardH = 1492;
  const radius = 42;
  const heroH = 420;
  const tearY = 890;
  const padX = cardX + 56;
  const contentW = cardW - 112; // 800

  // 2. Soft luxury card shadow + crisp white body
  ctx.save();
  ctx.shadowColor = 'rgba(28, 25, 23, 0.14)';
  ctx.shadowBlur = 44;
  ctx.shadowOffsetY = 18;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, radius);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, radius);
  ctx.strokeStyle = '#E5E2DC';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Clip inside card
  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, radius);
  ctx.clip();

  // 3. Hero Banner: Event/Emission Cover Image or Obsidian Fallback
  const [qrDataUrl, coverImg] = await Promise.all([
    QRCode.toDataURL(ticket.qrCodeData || ticket.code, {
      width: 440,
      margin: 1,
      color: { dark: '#111113', light: '#FFFFFF' },
    }),
    loadCoverImageSafe(ticket.eventImage),
  ]);

  const obsidianGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + heroH);
  obsidianGrad.addColorStop(0, '#09090B');
  obsidianGrad.addColorStop(0.55, '#18181B');
  obsidianGrad.addColorStop(1, '#27272A');
  ctx.fillStyle = obsidianGrad;
  ctx.fillRect(cardX, cardY, cardW, heroH);

  if (coverImg) {
    drawImageCover(ctx, coverImg, cardX, cardY, cardW, heroH);
  }

  // Editorial dark scrim over cover image for crisp legibility
  const scrimGrad = ctx.createLinearGradient(0, cardY, 0, cardY + heroH);
  scrimGrad.addColorStop(0, 'rgba(9, 9, 11, 0.55)');
  scrimGrad.addColorStop(0.45, 'rgba(9, 9, 11, 0.25)');
  scrimGrad.addColorStop(1, 'rgba(9, 9, 11, 0.92)');
  ctx.fillStyle = scrimGrad;
  ctx.fillRect(cardX, cardY, cardW, heroH);

  // Top gold-to-emerald hairline accent
  const goldLine = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY);
  goldLine.addColorStop(0, '#F59E0B');
  goldLine.addColorStop(0.5, '#F97316');
  goldLine.addColorStop(1, '#10B981');
  ctx.fillStyle = goldLine;
  ctx.fillRect(cardX, cardY, cardW, 6);

  // Brand wordmark
  ctx.font = '800 26px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('FAZIO', padX, cardY + 64);
  const fazioW = ctx.measureText('FAZIO').width;
  ctx.fillStyle = '#F97316';
  ctx.fillText('PROD', padX + fazioW + 3, cardY + 64);

  // EventType pill (ÉMISSION / ÉVÉNEMENT)
  const typeLabel = ticket.eventType === 'emission' ? 'ÉMISSION' : 'ÉVÉNEMENT';
  drawRoundedRect(ctx, padX, cardY + 82, 118, 28, 14);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.fill();
  ctx.font = '700 13px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
  ctx.fillStyle = '#FDE68A';
  ctx.textAlign = 'center';
  ctx.fillText(typeLabel, padX + 59, cardY + 101);
  ctx.textAlign = 'left';

  // Status pill top right
  const statusLabel =
    ticket.status === 'used'
      ? 'UTILISÉ'
      : ticket.status === 'cancelled'
      ? 'ANNULÉ'
      : 'VALIDE';
  const statusDot =
    ticket.status === 'used'
      ? '#F59E0B'
      : ticket.status === 'cancelled'
      ? '#EF4444'
      : '#10B981';

  const pillX = cardX + cardW - 56 - 148;
  const pillY = cardY + 42;
  drawRoundedRect(ctx, pillX, pillY, 148, 40, 20);
  ctx.fillStyle = 'rgba(9, 9, 11, 0.68)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = statusDot;
  ctx.beginPath();
  ctx.arc(pillX + 26, pillY + 20, 5.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = '700 15px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.fillText(statusLabel, pillX + 84, pillY + 26);
  ctx.textAlign = 'left';

  // Event Title at bottom of Hero
  ctx.font = '800 42px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  const eventTitle = ticket.eventName || 'Événement Fazio Prod';
  const titleLines = wrapTextLines(ctx, eventTitle, contentW, 2);
  const titleStartY = cardY + heroH - (titleLines.length === 2 ? 96 : 56);
  titleLines.forEach((line, idx) => {
    ctx.fillText(line, padX, titleStartY + idx * 52);
  });

  // 4. Clean Editorial Body
  const metaTop = cardY + heroH + 54;
  ctx.font = '700 14px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
  ctx.fillStyle = '#A8A29E';
  ctx.fillText('DATE & HEURE', padX, metaTop);

  const formattedDate = ticket.startDate
    ? new Date(ticket.startDate).toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Date à confirmer';
  ctx.font = '600 23px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
  ctx.fillStyle = '#1C1917';
  ctx.fillText(formattedDate, padX, metaTop + 34);

  const locationText = ticket.location
    ? wrapTextLines(ctx, ticket.location, contentW, 1)[0] || ticket.location
    : 'Lieu à confirmer';
  ctx.font = '500 21px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
  ctx.fillStyle = '#57534E';
  ctx.fillText(locationText, padX, metaTop + 70);

  // Hairline Divider
  const divider1Y = metaTop + 98;
  ctx.strokeStyle = '#F0EDE8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, divider1Y);
  ctx.lineTo(padX + contentW, divider1Y);
  ctx.stroke();

  // Category & Price
  const detailsTop = divider1Y + 46;
  ctx.font = '700 14px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
  ctx.fillStyle = '#A8A29E';
  ctx.fillText('CATÉGORIE', padX, detailsTop);
  ctx.fillText('TARIF', padX + contentW / 2 + 20, detailsTop);

  ctx.font = '800 30px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
  ctx.fillStyle = '#1C1917';
  const catText = wrapTextLines(ctx, ticket.categoryName || 'Standard', contentW / 2 - 20, 1)[0] || 'Standard';
  ctx.fillText(catText, padX, detailsTop + 42);

  const priceText =
    typeof ticket.price === 'number'
      ? ticket.price === 0
        ? 'Gratuit'
        : `${ticket.price.toLocaleString('fr-FR')} FCFA`
      : 'Confirmé';
  ctx.fillStyle = '#059669';
  ctx.fillText(priceText, padX + contentW / 2 + 20, detailsTop + 42);

  // Holder
  const holderTop = detailsTop + 114;
  ctx.font = '700 14px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
  ctx.fillStyle = '#A8A29E';
  ctx.fillText('TITULAIRE DU PASS', padX, holderTop);

  const holderText =
    wrapTextLines(ctx, ticket.buyerName || ticket.buyerEmail || 'Participant', contentW, 1)[0] ||
    'Participant';
  ctx.font = '700 26px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
  ctx.fillStyle = '#1C1917';
  ctx.fillText(holderText, padX, holderTop + 40);

  // 5. QR Code Pass Section
  const qrImg = await loadImage(qrDataUrl);
  const qrSize = 350;
  const qrX = (W - qrSize) / 2;
  const qrY = tearY + 58;

  drawRoundedRect(ctx, qrX - 24, qrY - 20, qrSize + 48, qrSize + 40, 28);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E7E5E4';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);

  // Monospace Code Pill
  const codePillW = 380;
  const codePillX = (W - codePillW) / 2;
  const codePillY = qrY + qrSize + 42;
  drawRoundedRect(ctx, codePillX, codePillY, codePillW, 52, 26);
  ctx.fillStyle = '#F5F5F4';
  ctx.fill();

  ctx.font = '700 22px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
  ctx.fillStyle = '#1C1917';
  ctx.textAlign = 'center';
  ctx.fillText(ticket.code, W / 2, codePillY + 34);

  // Discreet Premium Footer
  const footerY = cardY + cardH - 52;
  ctx.font = '600 16px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
  ctx.fillStyle = '#78716C';
  ctx.fillText("PASS OFFICIEL • PRÉSENTEZ CE QR CODE À L'ENTRÉE", W / 2, footerY);
  ctx.textAlign = 'left';

  ctx.restore(); // Remove card clip

  // 6. Perforated luxury tear-line + side notches
  ctx.save();
  ctx.setLineDash([10, 10]);
  ctx.strokeStyle = '#D6D3D1';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cardX + 34, tearY);
  ctx.lineTo(cardX + cardW - 34, tearY);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#EFECE6';
  ctx.beginPath();
  ctx.arc(cardX, tearY, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cardX + cardW, tearY, 22, 0, Math.PI * 2);
  ctx.fill();

  return canvas.toDataURL('image/png');
}

export async function generateTicketImage(ticket: TicketPdfData): Promise<void> {
  const dataUrl = await renderModernTicketDataUrl(ticket);
  try {
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = `Ticket-${ticket.code}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
  } catch {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `Ticket-${ticket.code}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

export async function generateTicketPdf(ticket: TicketPdfData): Promise<void> {
  const dataUrl = await renderModernTicketDataUrl(ticket);

  // Page dimensions matching 1000x1580 aspect ratio (148mm x 234mm)
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [148, 234],
  });

  doc.addImage(dataUrl, 'PNG', 0, 0, 148, 234);
  doc.save(`E-Ticket-${ticket.code}.pdf`);
}
