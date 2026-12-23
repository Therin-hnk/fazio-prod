'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download } from 'lucide-react';

interface QrCodeDisplayProps {
  value: string;
  codeLabel?: string;
  size?: number;
  showDownload?: boolean;
}

export default function QrCodeDisplay({
  value,
  codeLabel,
  size = 200,
  showDownload = true,
}: QrCodeDisplayProps) {
  const [dataUrl, setDataUrl] = useState<string>('');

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
        <a
          href={dataUrl}
          download={`ticket-${codeLabel || 'qrcode'}.png`}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E4E7EC] text-xs font-semibold text-[#344054] hover:border-orange-500 hover:text-orange-600 transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Télécharger QR</span>
        </a>
      )}
    </div>
  );
}
