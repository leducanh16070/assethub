import React, { useState, useEffect } from 'react';
import { X, Save, AlertCircle } from 'lucide-react';

export interface FormField {
  key: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'textarea';
  required?: boolean;
  options?: { value: string; label: string }[];
  placeholder?: string;
}

interface DataFormProps {
  title: string;
  fields: FormField[];
  initialData?: any;
  onSubmit: (data: any) => void;
  onCancel: () => void;
  darkMode?: boolean;
}

export const DataForm: React.FC<DataFormProps> = ({
  title,
  fields,
  initialData = {},
  onSubmit,
  onCancel,
  darkMode = false
}) => {
  const [formData, setFormData] = useState<any>({});
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    const defaultData: any = {};
    fields.forEach(f => {
      defaultData[f.key] = initialData[f.key] !== undefined ? initialData[f.key] : '';
    });
    setFormData(defaultData);
    setErrors({});
  }, [fields, initialData]);

  const handleChange = (key: string, value: string | number) => {
    setFormData((prev: any) => ({
      ...prev,
      [key]: value
    }));
    if (errors[key]) {
      setErrors(prev => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};
    fields.forEach(f => {
      if (f.required && (formData[f.key] === undefined || formData[f.key] === null || formData[f.key] === '')) {
        newErrors[f.key] = `${f.label} không được để trống`;
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Process numerical values
    const processedData = { ...formData };
    fields.forEach(f => {
      if (f.type === 'number') {
        processedData[f.key] = parseFloat(processedData[f.key]) || 0;
      }
    });

    onSubmit(processedData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn overflow-y-auto">
      <div className="w-full max-w-lg bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-2xl p-6 relative overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header decoration */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-teal-500 to-[#0097A7]" />
        
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
            {title}
          </h2>
          <button 
            type="button"
            onClick={onCancel}
            className="p-1 px-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-700 transition-colors uppercase text-[10px] tracking-wide font-bold flex items-center gap-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" /> Đóng
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto flex-1 pr-1">
          {fields.map(field => {
            const hasError = errors[field.key];
            return (
              <div key={field.key} className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center justify-between">
                  <span>
                    {field.label} {field.required && <span className="text-rose-500">*</span>}
                  </span>
                  {hasError && (
                    <span className="text-[10px] text-rose-500 flex items-center gap-0.5">
                      <AlertCircle className="w-3 h-3" /> {hasError}
                    </span>
                  )}
                </label>

                {field.type === 'select' ? (
                  <select
                    value={formData[field.key] || ''}
                    onChange={e => handleChange(field.key, e.target.value)}
                    className={`w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 text-slate-800 dark:text-slate-100 rounded-xl border ${
                      hasError 
                        ? 'border-rose-400 dark:border-rose-900/50 focus:ring-rose-500' 
                        : 'border-slate-200 dark:border-slate-800/80 focus:ring-teal-500 focus:border-teal-500'
                    } focus:outline-none focus:ring-2 focus:ring-opacity-20 transition-all cursor-pointer`}
                  >
                    <option value="">{field.placeholder || `-- Chọn ${field.label} --`}</option>
                    {field.options?.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                ) : field.type === 'textarea' ? (
                  <textarea
                    value={formData[field.key] || ''}
                    onChange={e => handleChange(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    rows={3}
                    className={`w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 text-slate-800 dark:text-slate-100 rounded-xl border ${
                      hasError 
                        ? 'border-rose-400 dark:border-rose-900/50 focus:ring-rose-500' 
                        : 'border-slate-200 dark:border-slate-800/80 focus:ring-teal-500 focus:border-teal-500'
                    } focus:outline-none focus:ring-2 focus:ring-opacity-20 transition-all resize-none`}
                  />
                ) : (
                  <input
                    type={field.type}
                    value={formData[field.key] !== undefined ? formData[field.key] : ''}
                    onChange={e => handleChange(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    className={`w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 text-slate-800 dark:text-slate-100 rounded-xl border ${
                      hasError 
                        ? 'border-rose-400 dark:border-rose-900/50 focus:ring-rose-500' 
                        : 'border-slate-200 dark:border-slate-800/80 focus:ring-teal-500 focus:border-teal-500'
                    } focus:outline-none focus:ring-2 focus:ring-opacity-20 transition-all`}
                  />
                )}
              </div>
            );
          })}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 transition-colors uppercase tracking-wide cursor-pointer"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-bold text-white bg-[#0097A7] hover:bg-[#00838F] rounded-xl shadow-md shadow-[#0097A7]/10 flex items-center gap-1.5 transition-all uppercase tracking-wide cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" /> Lưu dữ liệu
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
