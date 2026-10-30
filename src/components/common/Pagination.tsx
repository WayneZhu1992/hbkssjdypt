import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  totalItems: number;
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  totalItems,
  currentPage,
  pageSize,
  onPageChange
}) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(totalItems, currentPage * pageSize);

  return (
    <div className="flex items-center justify-between pt-5 bg-white border-t border-[#ECEEF2] text-[14px] leading-[22px] text-[#595959]">
      <div className="flex items-center gap-2">
        <span>共 <strong className="font-[600] text-[#262626] tabular-nums">{totalItems}</strong> 条记录</span>
        <span className="text-[#ECEEF2]">|</span>
        <span>显示第 <span className="font-[500] text-[#262626] tabular-nums">{startItem}</span> - <span className="font-[500] text-[#262626] tabular-nums">{endItem}</span> 条</span>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="h-[32px] px-3 inline-flex items-center gap-1 rounded-[4px] border border-[#D9DDE5] bg-white text-[#262626] hover:border-[#4C63FF] hover:text-[#4C63FF] disabled:bg-[#F5F5F5] disabled:border-[#D9DDE5] disabled:text-[#BFBFBF] disabled:cursor-not-allowed transition-colors text-[14px]"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>上一页</span>
        </button>

        <span className="min-w-[32px] h-[32px] px-2.5 inline-flex items-center justify-center font-[600] text-[#4C63FF] border border-[#4C63FF] bg-[#EEF3FF] rounded-[4px] tabular-nums text-[14px]">
          {currentPage}
        </span>

        <span className="text-[#8C8C8C] text-[14px]">/ {totalPages} 页</span>

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="h-[32px] px-3 inline-flex items-center gap-1 rounded-[4px] border border-[#D9DDE5] bg-white text-[#262626] hover:border-[#4C63FF] hover:text-[#4C63FF] disabled:bg-[#F5F5F5] disabled:border-[#D9DDE5] disabled:text-[#BFBFBF] disabled:cursor-not-allowed transition-colors text-[14px]"
        >
          <span>下一页</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
