import React from 'react';

interface TableScrollProps { children: React.ReactNode; columns: number; }

export function TableScroll({ children, columns }: TableScrollProps) {
  const isList = columns >= 5;
  return <div className="ui-table-frame"><div
    className={`ui-table-scroll ${isList ? 'ui-list-table-scroll' : 'ui-form-table-scroll'}`}
    style={{ '--table-min-width': `${isList ? columns * 180 : 720}px` } as React.CSSProperties}
    role="region" aria-label="表格，可左右滚动查看全部字段" tabIndex={0}
  >{children}</div></div>;
}
