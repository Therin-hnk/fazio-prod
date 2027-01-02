'use client';

import React, { useState, useRef } from 'react';
import { Upload, Loader2, Image as ImageIcon, Film, CheckCircle2, AlertCircle } from 'lucide-react';
import driveImageLoader from '@/app/lib/driveImageLoader';
import { isVideoMedia } from '@/app/lib/isVideoMedia';

interface R2ImageUploadProps {
  value: string;
  onChange: (value: string) => void;
  folder?: string;
  label?: string;
  placeholder?: string;
  accept?: string;
}

export default function R2ImageUpload({
  value,
  onChange,
  folder = 'media',
  label = 'Image (Cloudflare R2 ou URL / ID existant)',
  placeholder = 'Téléversez une image ou collez une URL / ID Drive',
  accept = 'image/*',
}: R2ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedOk, setUploadedOk] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);
    setUploadedOk(false);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder);

      const userId = typeof window !== 'undefined' ? localStorage.getItem('managerId') : null;
      const headers: Record<string, string> = {};
      if (userId) headers['x-user-id'] = userId;

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers,
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erreur lors de l'envoi");
      }

      onChange(data.url);
      setUploadedOk(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de l'envoi");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const previewSrc = value ? driveImageLoader({ src: value }) : '';
  const isVideo = isVideoMedia(value);

  return (
    <div className="space-y-2.5">
      <label className="block text-sm font-semibold text-gray-700">{label}</label>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => {
            setUploadedOk(false);
            onChange(e.target.value);
          }}
          placeholder={placeholder}
          className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none"
        />

        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          className="hidden"
        />

        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#101828] hover:bg-orange-500 text-white text-xs font-semibold transition-colors disabled:opacity-50 whitespace-nowrap"
        >
          {uploading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Envoi R2...</span>
            </>
          ) : (
            <>
              <Upload className="w-4 h-4" />
              <span>Téléverser (R2)</span>
            </>
          )}
        </button>
      </div>

      {error && (
        <p className="flex items-center gap-1.5 text-xs text-red-600">
          <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
          <span>{error}</span>
        </p>
      )}

      {uploadedOk && (
        <p className="flex items-center gap-1.5 text-xs text-green-600 font-medium">
          <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
          <span>Média envoyé sur Cloudflare R2 avec succès.</span>
        </p>
      )}

      {previewSrc && (
        <div className="mt-2 flex items-center gap-3 p-2.5 rounded-xl bg-gray-50 border border-gray-200">
          {isVideo ? (
            <video
              src={previewSrc}
              muted
              playsInline
              controls
              className="w-24 h-14 rounded-lg object-cover bg-black flex-shrink-0"
            />
          ) : (
            <img
              src={previewSrc}
              alt="Aperçu"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
              className="w-14 h-14 rounded-lg object-cover bg-gray-200 flex-shrink-0"
            />
          )}
          <div className="min-w-0 text-xs text-gray-500 flex items-center gap-1.5">
            {isVideo ? (
              <Film className="w-3.5 h-3.5 flex-shrink-0 text-orange-500" />
            ) : (
              <ImageIcon className="w-3.5 h-3.5 flex-shrink-0" />
            )}
            <span className="truncate">{value}</span>
          </div>
        </div>
      )}
    </div>
  );
}
