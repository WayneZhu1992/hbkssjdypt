import React, { useEffect, useRef, useState } from 'react';

interface TableScrollProps {
  children: React.ReactNode;
  columns: number;
}

/** Keep columns readable; constrain overflow to the table rather than the page. */
export function TableScroll({ children, columns }: TableScrollProps) {
  const isList = columns >= 5;
  const viewport = useRef<HTMLDivElement>(null);
  const [maximum, setMaximum] = useState(0);
  const [position, setPosition] = useState(0);
  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const measure = () => {
      setMaximum(Math.max(0, element.scrollWidth - element.clientWidth));
      setPosition(element.scrollLeft);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    measure();
    return () => observer.disconnect();
  }, []);
  return (
    <div className="ui-table-frame">
    <div
      ref={viewport}
      className={`ui-table-scroll ${isList ? 'ui-list-table-scroll' : 'ui-form-table-scroll'}`}
      style={{ '--table-min-width': `${isList ? columns * 180 : 720}px` } as React.CSSProperties}
      role="region"
      aria-label="表格，可左右滚动查看全部字段"
      tabIndex={0}
      onScroll={(event) => setPosition(event.currentTarget.scrollLeft)}
    >
      {children}
    </div>
    {maximum > 0 && (
      <div className="ui-table-scrollbar">
        <span aria-hidden="true">◀</span>
        <input
          type="range"
          min={0}
          max={maximum}
          value={position}
          aria-label="横向滚动列表，查看全部字段"
          onChange={(event) => {
            const next = Number(event.target.value);
            if (viewport.current) viewport.current.scrollLeft = next;
            setPosition(next);
          }}
        />
        <span aria-hidden="true">▶</span>
      </div>
    )}
    </div>
  );
}
