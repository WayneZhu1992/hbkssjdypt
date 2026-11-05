import React, { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, RotateCcw, Search } from 'lucide-react';

/** Keep form edits separate from the conditions used by lists and exports. */
export function useSearchFilters<T extends Record<string, string>>(draft: T) {
  const initial = useRef({ ...draft });
  const [applied, setApplied] = useState<T>({ ...draft });
  return {
    applied,
    search: () => setApplied({ ...draft }),
    reset: () => setApplied({ ...initial.current }),
  };
}

export function SearchField({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="ui-search-field"><span className="ui-search-label" title={label}>{label}</span><div className="ui-search-control">{children}</div></label>;
}

export function SearchPanel({ children, onSearch, onReset, label = '列表筛选', visibleCount = 3 }: {
  children: React.ReactNode;
  onSearch: () => void;
  onReset: () => void;
  label?: string;
  visibleCount?: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const ref = useRef<HTMLFormElement>(null);
  const [columns, setColumns] = useState(visibleCount);
  const id = useId();
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setColumns(Math.min(visibleCount, entry.contentRect.width >= 1080 ? 3 : entry.contentRect.width >= 800 ? 2 : 1));
    });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [visibleCount]);
  const fields = React.Children.toArray(children);
  const collapsible = fields.length > columns;
  return <form ref={ref} aria-label={label} className="ui-search-panel" style={{ '--search-columns': columns } as React.CSSProperties} onSubmit={event => { event.preventDefault(); onSearch(); }}>
    <div id={id} className="ui-search-fields">
      {fields.map((field, index) => <div key={index} className="ui-search-item" hidden={collapsible && !expanded && index >= columns}>{field}</div>)}
    </div>
    <div className="ui-search-actions">
      <button type="submit" className="btn-primary"><Search size={16}/>查询</button>
      <button type="button" className="btn-secondary" onClick={onReset}><RotateCcw size={16}/>重置</button>
      {collapsible && <button type="button" className="btn-text" aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(!expanded)}>{expanded ? '收起' : '展开'}<ChevronDown size={16} className={expanded ? 'rotate-180' : ''}/></button>}
    </div>
  </form>;
}
