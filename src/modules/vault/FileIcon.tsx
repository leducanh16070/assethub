import React from 'react';
import { 
  FileText, 
  FileSpreadsheet, 
  FileDigit, 
  FileImage, 
  File, 
  CheckSquare, 
  DollarSign, 
  TrendingUp, 
  AlertCircle 
} from 'lucide-react';

interface FileIconProps {
  type: 'Hợp đồng' | 'Chứng từ' | 'Báo cáo';
  name: string;
  className?: string;
}

export const FileIcon: React.FC<FileIconProps> = ({ type, name, className = "w-5 h-5" }) => {
  const extension = name.split('.').pop()?.toLowerCase() || '';

  if (extension === 'pdf') {
    return <FileDigit className={`${className} text-rose-500`} id="pdf-icon" />;
  }
  if (extension === 'xlsx' || extension === 'xls' || extension === 'csv') {
    return <FileSpreadsheet className={`${className} text-emerald-500`} id="spreadsheet-icon" />;
  }
  if (extension === 'png' || extension === 'jpeg' || extension === 'jpg' || extension === 'gif') {
    return <FileImage className={`${className} text-amber-500`} id="image-icon" />;
  }

  // Base icon category fallback
  switch (type) {
    case 'Hợp đồng':
      return <FileText className={`${className} text-sky-500`} id="contract-icon" />;
    case 'Chứng từ':
      return <DollarSign className={`${className} text-[#0097A7]`} id="voucher-icon" />;
    case 'Báo cáo':
      return <TrendingUp className={`${className} text-purple-500`} id="report-icon" />;
    default:
      return <File className={`${className} text-slate-400`} id="default-file-icon" />;
  }
};
