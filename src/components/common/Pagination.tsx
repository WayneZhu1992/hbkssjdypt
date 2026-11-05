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
    <div className="ui-pagination flex items-center justify-between pt-5 bg-white border-t border-separator text-body leading-[22px] text-copy">
      <div className="flex items-center gap-2">
        <span>共 <strong className="font-semibold text-emphasis tabular-nums">{totalItems}</strong> 条记录</span>
        <span className="text-separator">|</span>
        <span>显示第 <span className="font-semibold text-emphasis tabular-nums">{startItem}</span> - <span className="font-semibold text-emphasis tabular-nums">{endItem}</span> 条</span>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="h-[var(--height-pagination)] px-3 inline-flex items-center gap-1 rounded-[4px] border border-outline bg-white text-emphasis hover:border-brand hover:text-brand disabled:bg-surface-muted disabled:border-outline disabled:text-disabled disabled:cursor-not-allowed transition-colors text-body"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>上一页</span>
        </button>

        <span className="min-w-[32px] h-[var(--height-pagination)] px-2.5 inline-flex items-center justify-center font-semibold text-brand border border-brand bg-brand-subtle rounded-[4px] tabular-nums text-body">
          {currentPage}
        </span>

        <span className="text-muted text-body">/ {totalPages} 页</span>

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="h-[var(--height-pagination)] px-3 inline-flex items-center gap-1 rounded-[4px] border border-outline bg-white text-emphasis hover:border-brand hover:text-brand disabled:bg-surface-muted disabled:border-outline disabled:text-disabled disabled:cursor-not-allowed transition-colors text-body"
        >
          <span>下一页</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
