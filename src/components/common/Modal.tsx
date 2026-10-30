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
        className={`w-full ${maxWidthStyle} bg-white rounded-[8px] overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-150 border border-[#ECEEF2]`}
        style={{ boxShadow: '0 6px 20px rgba(0, 0, 0, 0.12)' }}
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#ECEEF2] bg-white">
          <div className="flex items-center gap-2">
            <span className="w-[3px] h-[14px] bg-[#4C63FF] rounded-[1px]"></span>
            <h3 className="text-[18px] font-[600] leading-[26px] text-[#262626]">{title}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#8C8C8C] hover:text-[#262626] rounded-[4px] hover:bg-[#F5F6F8] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body: padding 24px */}
        <div className="p-6 overflow-y-auto flex-1 text-[14px] leading-[22px] text-[#262626] space-y-4">
          {children}
        </div>

        {/* Footer: button gap 8px, right-aligned */}
        {footer && (
          <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-[#ECEEF2] bg-[#FAFAFB]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
