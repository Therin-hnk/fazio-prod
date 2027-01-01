'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download, FileText } from 'lucide-react';
import {
  generateTicketImage,
  generateTicketPdf,
  TicketPdfData,
} from '@/app/lib/generateTicketPdf';

interface QrCodeDisplayProps {
  value: string;
  codeLabel?: string;
  size?: number;
  showDownload?: boolean;
  ticketInfo?: Omit<TicketPdfData, 'code' | 'qrCodeData'>;
}

export default function QrCodeDisplay({
  value,
  codeLabel,
  size = 200,
  showDownload = true,
  ticketInfo,
}: QrCodeDisplayProps) {
  const [dataUrl, setDataUrl] = useState<string>('');
  const [imageLoading, setImageLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);

  const handleDownloadImage = async () => {
    if (!codeLabel && !value) return;
    setImageLoading(true);
    try {
      await generateTicketImage({
        code: codeLabel || value,
        qrCodeData: value,
        ...ticketInfo,
      });
    } finally {
      setImageLoading(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!codeLabel && !value) return;
    setPdfLoading(true);
    try {
      await generateTicketPdf({
        code: codeLabel || value,
        qrCodeData: value,
        ...ticketInfo,
      });
    } finally {
      setPdfLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    QRCode.toDataURL(value, {
      width: size,
      margin: 2,
      color: { dark: '#0A0A0B', light: '#FFFFFF' },
    })
      .then((url) => {
        if (mounted) setDataUrl(url);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [value, size]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className="rounded-xl bg-[#F2F4F7] animate-pulse mx-auto"
      />
    );
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="p-3 bg-white rounded-2xl border border-[#E4E7EC] shadow-sm inline-block">
        <img src={dataUrl} alt={`QR Code ${codeLabel || ''}`} width={size} height={size} />
      </div>
      {codeLabel && (
        <span className="font-mono text-xs font-bold tracking-widest text-[#101828] bg-[#F2F4F7] px-3 py-1 rounded-lg">
          {codeLabel}
        </span>
      )}
      {showDownload && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={handleDownloadImage}
            disabled={imageLoading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E4E7EC] text-xs font-semibold text-[#344054] hover:border-orange-500 hover:text-orange-600 disabled:opacity-60 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{imageLoading ? 'Génération...' : 'Ticket (Image)'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={pdfLoading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A0A0B] text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-60 transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{pdfLoading ? 'Génération...' : 'Ticket (PDF)'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
