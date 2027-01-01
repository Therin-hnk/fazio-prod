import jsPDF from 'jspdf';
import QRCode from 'qrcode';

export interface TicketPdfData {
  code: string;
  qrCodeData?: string;
  eventName?: string;
  categoryName?: string;
  price?: number;
  buyerName?: string | null;
  buyerEmail?: string | null;
  buyerPhone?: string | null;
  location?: string | null;
  startDate?: string | null;
  status?: string;
}

export async function generateTicketPdf(ticket: TicketPdfData): Promise<void> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a5',
  });

  const pageW = doc.internal.pageSize.getWidth(); // 148mm
  const margin = 12;
  const contentW = pageW - margin * 2;

  // Header band
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, pageW, 34, 'F');

  // Accent stripe
  doc.setFillColor(16, 185, 129); // emerald-500
  doc.rect(0, 34, pageW, 2.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('FAZIO PROD', margin, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(167, 243, 208); // emerald-200
  doc.text('E-TICKET OFFICIEL — BILLET D\'ENTRÉE', margin, 23);

  // Status badge on top-right
  const statusLabel =
    ticket.status === 'used'
      ? 'UTILISÉ'
      : ticket.status === 'cancelled'
      ? 'ANNULÉ'
      : 'VALIDE';
  doc.setFillColor(
    ticket.status === 'used' ? 245 : ticket.status === 'cancelled' ? 239 : 16,
    ticket.status === 'used' ? 158 : ticket.status === 'cancelled' ? 68 : 185,
    ticket.status === 'used' ? 11 : ticket.status === 'cancelled' ? 68 : 129
  );
  doc.roundedRect(pageW - margin - 26, 10, 26, 8, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text(statusLabel, pageW - margin - 13, 15.3, { align: 'center' });

  // Event Name
  let y = 47;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  const eventTitle = ticket.eventName || 'Événement Fazio Prod';
  const titleLines = doc.splitTextToSize(eventTitle, contentW);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 6.5 + 3;

  // Date & Location
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  if (ticket.startDate) {
    const formattedDate = new Date(ticket.startDate).toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    doc.text(`Date : ${formattedDate}`, margin, y);
    y += 5.5;
  }
  if (ticket.location) {
    const locLines = doc.splitTextToSize(`Lieu : ${ticket.location}`, contentW);
    doc.text(locLines, margin, y);
    y += locLines.length * 5 + 2;
  }

  // Divider
  y += 2;
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.4);
  doc.line(margin, y, pageW - margin, y);
  y += 8;

  // Info box: Category, Price, Buyer
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentW, 34, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text('CATÉGORIE', margin + 5, y + 7);
  doc.text('TARIF', pageW / 2 + 4, y + 7);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text(ticket.categoryName || 'Standard', margin + 5, y + 14);
  const priceText =
    typeof ticket.price === 'number'
      ? ticket.price === 0
        ? 'Gratuit'
        : `${ticket.price.toLocaleString('fr-FR')} FCFA`
      : 'Confirmé';
  doc.setTextColor(5, 150, 105);
  doc.text(priceText, pageW / 2 + 4, y + 14);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text('TITULAIRE', margin + 5, y + 23);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  const holder = ticket.buyerName || ticket.buyerEmail || 'Participant';
  doc.text(holder, margin + 5, y + 29.5);

  y += 42;

  // QR Code centered
  const qrPayload = ticket.qrCodeData || ticket.code;
  const qrDataUrl = await QRCode.toDataURL(qrPayload, {
    width: 360,
    margin: 2,
    color: { dark: '#0f172a', light: '#ffffff' },
  });

  const qrSize = 54;
  const qrX = (pageW - qrSize) / 2;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(qrX - 4, y - 3, qrSize + 8, qrSize + 15, 4, 4, 'FD');
  doc.addImage(qrDataUrl, 'PNG', qrX, y, qrSize, qrSize);

  doc.setFont('courier', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(ticket.code, pageW / 2, y + qrSize + 7.5, { align: 'center' });

  // Footer instructions
  const pageH = doc.internal.pageSize.getHeight();
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, pageH - 22, pageW - margin, pageH - 22);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'Présentez ce QR code à l\'entrée (sur smartphone ou imprimé). Billet unique.',
    pageW / 2,
    pageH - 15,
    { align: 'center' }
  );
  doc.text(
    'Vérifiez l\'authenticité de ce ticket sur /tickets/verify',
    pageW / 2,
    pageH - 10,
    { align: 'center' }
  );

  doc.save(`E-Ticket-${ticket.code}.pdf`);
}
