import React from 'react';
import { X, Save, Loader2 } from 'lucide-react';

interface DataFormProps {
  title: string;
  isEdit?: boolean;
  isSubmitting?: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
  children: React.ReactNode;
}

export function DataForm({
  title,
  isEdit = false,
  isSubmitting = false,
  onSubmit,
  onClose,
  children,
}: DataFormProps) {
  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col relative animate-fadeIn text-slate-800 dark:text-slate-100">
        {/* Colorful visual top bar */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-teal-500 to-[#0097A7]" />
        
        {/* Header containing title and dismiss button */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-850 mt-1">
          <h2 className="text-base font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <span>{isEdit ? 'Sửa' : 'Thêm'} {title}</span>
          </h2>
          <button 
            type="button"
            onClick={onClose} 
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form elements with scroll context */}
        <form onSubmit={onSubmit} className="p-6 flex-1 overflow-y-auto space-y-5">
          {children}
          
          {/* Action Row */}
          <div className="flex justify-end gap-3 pt-6 border-t border-slate-100 dark:border-slate-850 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-850 rounded-xl transition-colors uppercase cursor-pointer"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-bold text-white bg-[#0097A7] hover:bg-[#00838F] rounded-xl flex items-center gap-2 uppercase cursor-pointer shadow-md shadow-[#0097A7]/10 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>Đang xử lý...</span>
                </>
              ) : (
                <>
                  <Save size={14} />
                  <span>Lưu thông tin</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
