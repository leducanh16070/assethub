// src/components/common/ExportButton.tsx
import React, { useState } from 'react';
import { FileDown, FileSpreadsheet, FileText, Loader2 } from 'lucide-react';
import api from '../../services/api';

interface ExportButtonProps {
  reportType: 'clients' | 'assets' | 'transactions' | 'staff' | 'pnl';
  filters: any;
  columns?: string[];
  className?: string;
}

export const ExportButton: React.FC<ExportButtonProps> = ({
  reportType,
  filters,
  columns,
  className = '',
}) => {
  const [exportingExcel, setExportingExcel] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleExport = async (format: 'pdf' | 'excel') => {
    const isPdf = format === 'pdf';
    if (isPdf) {
      setExportingPdf(true);
    } else {
      setExportingExcel(true);
    }
    setErrorMessage(null);

    try {
      const response = await api.post(
        '/reports/export',
        {
          reportType,
          format,
          filters,
          columns,
        },
        {
          responseType: 'blob', // Treat response body as raw binary stream
        }
      );

      // Create browser download link for binary blob
      const blob = new Blob([response.data], {
        type: isPdf 
          ? 'application/pdf' 
          : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      const fileExt = format === 'excel' ? 'xlsx' : 'pdf';
      link.download = `baocao-${reportType}-${Date.now()}.${fileExt}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err: any) {
      console.error('Error exporting file from server:', err);
      setErrorMessage('Không thể kết xuất tài liệu từ hệ thống. Vui lòng thử lại.');
    } finally {
      if (isPdf) {
        setExportingPdf(false);
      } else {
        setExportingExcel(false);
      }
    }
  };

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <div className="flex items-center gap-2 flex-wrap">
        {/* Excel Button */}
        <button
          type="button"
          onClick={() => handleExport('excel')}
          disabled={exportingExcel || exportingPdf}
          id="btn-export-excel"
          className="inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:hover:bg-emerald-950/50 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60 rounded-md text-xs font-medium cursor-pointer transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {exportingExcel ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          )}
          <span>Xuất Excel</span>
        </button>

        {/* PDF Button */}
        <button
          type="button"
          onClick={() => handleExport('pdf')}
          disabled={exportingExcel || exportingPdf}
          id="btn-export-pdf"
          className="inline-flex items-center gap-2 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 dark:bg-rose-950/30 dark:hover:bg-rose-950/50 dark:text-rose-400 border border-rose-200 dark:border-rose-800/60 rounded-md text-xs font-medium cursor-pointer transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {exportingPdf ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <FileText className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
          )}
          <span>Xuất PDF</span>
        </button>
      </div>

      {errorMessage && (
        <span className="text-[10px] text-rose-500 font-medium pl-1">
          {errorMessage}
        </span>
      )}
    </div>
  );
};
