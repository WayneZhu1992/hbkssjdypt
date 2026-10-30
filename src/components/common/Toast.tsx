import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'warning' | 'error' | 'info';

interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed top-6 right-6 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
        {toasts.map((toast) => {
          const config = {
            success: {
              icon: <CheckCircle2 className="w-4 h-4 text-[#13BFA6] shrink-0" />,
              border: 'border-[#13BFA6]/40 bg-[#FFFFFF]',
              textColor: 'text-[#262626]'
            },
            warning: {
              icon: <AlertTriangle className="w-4 h-4 text-[#FAAD14] shrink-0" />,
              border: 'border-[#FAAD14]/40 bg-[#FFFFFF]',
              textColor: 'text-[#262626]'
            },
            error: {
              icon: <AlertCircle className="w-4 h-4 text-[#F05252] shrink-0" />,
              border: 'border-[#F05252]/40 bg-[#FFFFFF]',
              textColor: 'text-[#262626]'
            },
            info: {
              icon: <Info className="w-4 h-4 text-[#1677FF] shrink-0" />,
              border: 'border-[#1677FF]/40 bg-[#FFFFFF]',
              textColor: 'text-[#262626]'
            }
          }[toast.type];

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-[4px] border ${config.border} shadow-[0_6px_20px_rgba(0,0,0,0.08)] transition-all`}
            >
              <div className="flex items-center gap-2.5 text-[14px] leading-[22px] font-medium text-[#262626]">
                {config.icon}
                <span>{toast.message}</span>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="p-1 text-[#8C8C8C] hover:text-[#262626] rounded-[4px]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
};
