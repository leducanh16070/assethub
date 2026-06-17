import React, { useState, useEffect } from 'react';
import { FileText, Download, File, Image as ImageIcon, Eye, Loader2, AlertCircle } from 'lucide-react';
import api from '../services/api';

export interface Attachment {
  id: string;
  messageId?: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
  fileType: 'image' | 'document' | 'other';
  thumbnailUrl?: string;
  createdAt: string;
}

interface FileAttachmentProps {
  attachment: Attachment;
  onPreviewImage: (url: string) => void;
}

export const FileAttachment: React.FC<FileAttachmentProps> = ({ attachment, onPreviewImage }) => {
  const isImage = attachment.fileType === 'image';
  
  // States for programmatically fetched blob URLs
  const [thumbBlobUrl, setThumbBlobUrl] = useState<string | null>(null);
  const [isImageLoading, setIsImageLoading] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Format file size
  const formatSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const getFileIcon = (mime: string) => {
    if (mime.includes('pdf')) return <FileText size={18} className="text-rose-500" />;
    if (mime.includes('spreadsheet') || mime.includes('excel') || mime.includes('sheet') || mime.includes('csv')) {
      return <FileText size={18} className="text-emerald-500" />;
    }
    if (mime.includes('word') || mime.includes('document')) {
      return <FileText size={18} className="text-blue-500" />;
    }
    if (mime.includes('zip') || mime.includes('compressed') || mime.includes('rar')) {
      return <File size={18} className="text-amber-500" />;
    }
    return <File size={18} className="text-slate-400" />;
  };

  // Convert raw relative file URLs to active server streams or thumbnails
  useEffect(() => {
    if (!isImage) return;

    let active = true;
    const loadSecureThumbnail = async () => {
      try {
        setIsImageLoading(true);
        // Extract exact filename from DB record pathways
        const filename = attachment.thumbnailUrl 
          ? attachment.thumbnailUrl.split('/').pop() 
          : attachment.fileUrl.split('/').pop();

        if (!filename) throw new Error('Invalid file URL format');

        // Fetch using authenticated axios instance so headers are present
        const response = await api.get(`/chat/files/${filename}`, {
          responseType: 'blob'
        });

        if (active) {
          const blobUrl = URL.createObjectURL(response.data);
          setThumbBlobUrl(blobUrl);
        }
      } catch (err) {
        console.error('Error loading secure thumbnail preview:', err);
      } finally {
        if (active) {
          setIsImageLoading(false);
        }
      }
    };

    loadSecureThumbnail();

    return () => {
      active = false;
      if (thumbBlobUrl) {
        URL.revokeObjectURL(thumbBlobUrl);
      }
    };
  }, [attachment.id, isImage]);

  // Handle programmatic download with token validation to bypass proxy gate
  const handleDownload = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (isDownloading) return;

    try {
      setIsDownloading(true);
      setErrorMsg('');

      const response = await api.get(`/chat/download/${attachment.id}`, {
        responseType: 'blob'
      });

      // Map to correct mime type and create in-memory anchor trigger
      const blob = new Blob([response.data], { type: attachment.mimeType || 'application/octet-stream' });
      const blobUrl = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = attachment.fileName;
      document.body.appendChild(link);
      link.click();
      
      // Cleanup to protect sandbox memory resources
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 150);
    } catch (err: any) {
      console.error('Download trigger failed:', err);
      setErrorMsg('Không thể tải file. Thử lại sau.');
      // Attempt generic fallback path as absolute last resort
      const fileApiBase = api.defaults.baseURL || '/api';
      window.open(`${fileApiBase}/chat/download/${attachment.id}`, '_blank');
    } finally {
      setIsDownloading(false);
    }
  };

  // Pre-load fullsize image as dynamic blob before launching preview modal
  const handlePreviewFullsize = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (isPreviewLoading) return;

    try {
      setIsPreviewLoading(true);
      setErrorMsg('');

      const filename = attachment.fileUrl.split('/').pop();
      if (!filename) throw new Error('Filename resolution error');

      const response = await api.get(`/chat/files/${filename}`, {
        responseType: 'blob'
      });

      const fullsizeBlobUrl = URL.createObjectURL(response.data);
      onPreviewImage(fullsizeBlobUrl);
    } catch (err) {
      console.error('Failed to load fullsize preview:', err);
      setErrorMsg('Không xem được ảnh lớn.');
    } finally {
      setIsPreviewLoading(false);
    }
  };

  if (isImage) {
    return (
      <div id={`attachment-img-${attachment.id}`} className="relative group rounded-xl overflow-hidden border border-slate-200/60 dark:border-slate-800/80 bg-slate-100 dark:bg-slate-900 shadow-sm w-[120px] h-[120px] flex items-center justify-center">
        {isImageLoading ? (
          <div className="flex flex-col items-center justify-center gap-1 text-slate-400 dark:text-slate-500">
            <Loader2 size={16} className="animate-spin text-[#0097A7]" />
            <span className="text-[10px] font-mono">Loading...</span>
          </div>
        ) : thumbBlobUrl ? (
          <img 
            src={thumbBlobUrl} 
            alt={attachment.fileName}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-slate-300 dark:text-slate-700">
            <ImageIcon size={24} />
            <span className="text-[9px] mt-1 text-center truncate max-w-[100px]">{attachment.fileName}</span>
          </div>
        )}

        {/* Action button triggers on hover */}
        {!isImageLoading && (
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center gap-1.5 p-1 text-center">
            <div className="flex items-center justify-center gap-1.5">
              <button 
                type="button"
                onClick={handlePreviewFullsize}
                disabled={isPreviewLoading}
                className="p-1.5 bg-white/20 hover:bg-white/30 disabled:opacity-50 text-white rounded-lg backdrop-blur-sm transition-colors cursor-pointer"
                title="Xem ảnh fullsize"
              >
                {isPreviewLoading ? <Loader2 size={14} className="animate-spin" /> : <Eye size={14} />}
              </button>
              <button 
                type="button"
                onClick={handleDownload}
                disabled={isDownloading}
                className="p-1.5 bg-white/20 hover:bg-white/30 disabled:opacity-50 text-white rounded-lg backdrop-blur-sm transition-colors cursor-pointer"
                title="Tải ảnh về máy"
              >
                {isDownloading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
              </button>
            </div>
            {errorMsg && (
              <span className="text-[8px] bg-red-500/90 text-white px-1 py-0.5 rounded leading-none truncate max-w-full">
                {errorMsg}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  // Document/Other file bubble component style with click handlers
  return (
    <div id={`attachment-doc-${attachment.id}`} className="flex flex-col gap-1 max-w-[220px]">
      <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-slate-200/70 dark:border-slate-800/80 bg-white dark:bg-slate-900 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg shrink-0">
            {getFileIcon(attachment.mimeType)}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate leading-tight" title={attachment.fileName}>
              {attachment.fileName}
            </p>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
              {formatSize(attachment.fileSize)}
            </span>
          </div>
        </div>
        <button 
          type="button"
          onClick={handleDownload}
          disabled={isDownloading}
          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-[#0097A7] dark:text-teal-400 rounded-lg shrink-0 transition-colors cursor-pointer"
          title="Tải xuống tệp tin"
        >
          {isDownloading ? (
            <Loader2 size={14} className="text-[#0097A7] dark:text-teal-400 animate-spin" />
          ) : (
            <Download size={14} />
          )}
        </button>
      </div>
      {errorMsg && (
        <span className="text-[9px] text-rose-500 font-medium pl-1 flex items-center gap-1">
          <AlertCircle size={10} />
          {errorMsg}
        </span>
      )}
    </div>
  );
};
