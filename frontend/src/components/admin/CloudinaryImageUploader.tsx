'use client';

import { useState, useRef } from 'react';
import { UploadCloud, Image as ImageIcon, CheckCircle2, AlertCircle, Trash2, Loader2 } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

interface CloudinaryUploaderProps {
  onUploadSuccess: (urls: string[]) => void;
  maxFiles?: number;
  label?: string;
  className?: string;
}

export default function CloudinaryImageUploader({
  onUploadSuccess,
  maxFiles = 5,
  label = 'Tải Ảnh Lên Cloudinary (Tối Đa 5 Ảnh)',
  className = '',
}: CloudinaryUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [uploadedUrls, setUploadedUrls] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (!selectedFiles || selectedFiles.length === 0) return;

    // USER REQUIREMENT: Maximum 5 files per upload
    if (selectedFiles.length > maxFiles) {
      setErrorMsg(`Chỉ được phép chọn TỐI ĐA ${maxFiles} ảnh cho mỗi lần tải lên.`);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setErrorMsg('');
    setUploading(true);

    const formData = new FormData();
    Array.from(selectedFiles).forEach((file) => {
      formData.append('images', file);
    });

    try {
      const token = localStorage.getItem('token') || localStorage.getItem('admin_token') || '';
      const res = await fetch(`${API_BASE_URL}/admin/media/upload`, {
        method: 'POST',
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: formData,
      });

      const data = await res.json();
      if (data.success && data.data?.urls) {
        const newUrls = data.data.urls;
        setUploadedUrls((prev) => [...prev, ...newUrls]);
        onUploadSuccess(newUrls);
      } else {
        setErrorMsg(data.message || 'Lỗi khi upload ảnh lên Cloudinary.');
      }
    } catch (_err) {
      setErrorMsg('Lỗi kết nối máy chủ khi upload ảnh.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemoveImage = (indexToRemove: number) => {
    const nextUrls = uploadedUrls.filter((_, idx) => idx !== indexToRemove);
    setUploadedUrls(nextUrls);
  };

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex items-center justify-between">
        <label className="text-xs uppercase tracking-wider font-semibold text-luxury-dark flex items-center gap-1.5">
          <ImageIcon className="w-3.5 h-3.5 text-luxury-wood" />
          <span>{label}</span>
        </label>
        <span className="text-[11px] font-mono text-luxury-wood bg-luxury-wood/10 px-2 py-0.5 rounded border border-luxury-wood/20">
          Cloudinary • Tối đa {maxFiles} ảnh/lần
        </span>
      </div>

      {/* Upload Zone */}
      <div
        onClick={() => !uploading && fileInputRef.current?.click()}
        className={`border-2 border-dashed p-4 rounded text-center cursor-pointer transition-all duration-300 ${
          uploading
            ? 'border-luxury-wood/40 bg-cream-50 cursor-wait'
            : 'border-luxury-border hover:border-luxury-wood bg-white hover:bg-cream-50'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          className="hidden"
          disabled={uploading}
        />

        <div className="flex flex-col items-center justify-center space-y-2">
          {uploading ? (
            <>
              <Loader2 className="w-6 h-6 text-luxury-wood animate-spin" />
              <p className="text-xs text-luxury-dark font-medium">Đang tải ảnh lên Cloudinary...</p>
            </>
          ) : (
            <>
              <UploadCloud className="w-7 h-7 text-luxury-wood" />
              <div>
                <p className="text-xs font-semibold text-luxury-dark">
                  Kéo thả hoặc nhấp vào đây để chọn tối đa {maxFiles} ảnh
                </p>
                <p className="text-[11px] text-luxury-muted mt-0.5">Hỗ trợ JPG, PNG, WEBP, GIF (Tự động lưu Cloudinary CDN)</p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Error Message */}
      {errorMsg && (
        <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 p-2.5 rounded border border-red-200">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Uploaded Images Preview Grid */}
      {uploadedUrls.length > 0 && (
        <div className="space-y-2 pt-1">
          <div className="flex items-center gap-1.5 text-xs text-green-700 font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Đã upload {uploadedUrls.length} ảnh lên Cloudinary CDN:</span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {uploadedUrls.map((url, idx) => (
              <div key={idx} className="relative group aspect-square border border-luxury-border overflow-hidden bg-cream-100 rounded">
                <img src={url} alt={`Upload ${idx + 1}`} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => handleRemoveImage(idx)}
                  className="absolute top-1 right-1 p-1 bg-black/70 text-white rounded hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100"
                  title="Xóa ảnh"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
