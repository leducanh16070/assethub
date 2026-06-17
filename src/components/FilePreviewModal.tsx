import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Download } from 'lucide-react';

interface FilePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string | null;
}

export const FilePreviewModal: React.FC<FilePreviewModalProps> = ({ isOpen, onClose, imageUrl }) => {
  if (!isOpen || !imageUrl) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4 cursor-zoom-out"
      >
        {/* Modal content box */}
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 350 }}
          onClick={(e) => e.stopPropagation()}
          className="relative max-w-4xl max-h-[85vh] overflow-hidden rounded-2xl bg-slate-900 border border-white/10 shadow-2xl flex flex-col cursor-default"
        >
          {/* Header Action bar */}
          <div className="absolute top-3 right-3 flex items-center gap-2 z-10">
            <a 
              href={imageUrl}
              download
              className="p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors cursor-pointer backdrop-blur-sm shadow"
              title="Tải ảnh gốc về máy"
            >
              <Download size={16} />
            </a>
            <button 
              type="button"
              onClick={onClose}
              className="p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors cursor-pointer backdrop-blur-sm shadow"
              title="Đóng bản xem trước"
            >
              <X size={16} />
            </button>
          </div>

          <div className="flex-1 bg-black/40 flex items-center justify-center p-2 overflow-auto">
            <img 
              src={imageUrl} 
              alt="Bản xem trước" 
              referrerPolicy="no-referrer"
              className="max-w-full max-h-[75vh] object-contain rounded-lg shadow-inner select-none pointer-events-auto"
            />
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
