import React from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';
  footer?: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = '2xl',
  footer
}) => {
  if (!isOpen) return null;

  // Max-width mapping according to standard modal specifications:
  // sm -> 440px (Small confirm modal)
  // md / lg / 2xl -> 640px (Standard form modal)
  // 3xl / 4xl -> 800px (Large modal)
  const maxWidthStyle = {
    sm: 'max-w-[440px]',
    md: 'max-w-[540px]',
    lg: 'max-w-[640px]',
    xl: 'max-w-[640px]',
    '2xl': 'max-w-[640px]',
    '3xl': 'max-w-[800px]',
    '4xl': 'max-w-[800px]'
  }[maxWidth];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-6"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.40)' }}
    >
      <div
        className={`ui-modal w-full ${maxWidthStyle} bg-white rounded-lg overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-150 border border-separator`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-separator bg-white">
          <div className="flex items-center gap-2">
            <span className="w-[3px] h-[14px] bg-brand rounded-[1px]"></span>
            <h3 className="text-section font-semibold leading-[26px] text-emphasis">{title}</h3>
          </div>
          <button
            onClick={onClose}
            aria-label="关闭对话框"
            className="p-1.5 text-muted hover:text-emphasis rounded-[4px] hover:bg-surface-muted transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body: padding 24px */}
        <div className="p-6 overflow-y-auto flex-1 text-body leading-[22px] text-emphasis space-y-4">
          {children}
        </div>

        {/* Footer: button gap 8px, right-aligned */}
        {footer && (
          <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-separator bg-surface-subtle">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
