import React from 'react';

interface TableScrollProps { children: React.ReactNode; columns: number; }
type ContentProps = { children?: React.ReactNode; text?: string; colSpan?: number; title?: string; style?: React.CSSProperties };

function textContent(node: React.ReactNode): string {
  return React.Children.toArray(node).map(child => {
    if (typeof child === 'string' || typeof child === 'number') return String(child);
    if (!React.isValidElement<ContentProps>(child)) return '';
    return child.props.text ?? textContent(child.props.children);
  }).join(' ').replace(/\s+/g, ' ').trim();
}

function hasControl(node: React.ReactNode): boolean {
  return React.Children.toArray(node).some(child => React.isValidElement<ContentProps>(child) &&
    (['button', 'input', 'select', 'textarea', 'a'].includes(String(child.type)) || hasControl(child.props.children)));
}

function columnWidth(label: string): number {
  // Minimum readable widths; remaining space is distributed by the table.
  if (/^序号$/.test(label) || !label) return 48;
  if (/^操作$/.test(label)) return 168; // Four two-character links, gaps and cell padding.
  if (label === '约束条件') return 280;
  if (/^(异常分级|处置措施)$/.test(label)) return 164;
  if (/时间|日期|时间戳|期限/.test(label)) return 164;
  if (/编号|标识|流水|TraceID/.test(label)) return 158;
  if (/名称|主体|机构|产品$|业务节点|上报节点|平台$|关联策略|匹配定价策略/.test(label)) return 176;
  if (/说明|内容|依据|建议|原因|特征|规则|清单|字段|要求|摘要/.test(label)) return 186;
  if (/地域|省份|周期|风险类型|操作人/.test(label)) return 130;
  return Math.max(96, label.length * 14 + 28);
}

// Keep interactive cells intact; only read-only values receive ellipsis and a tooltip.
function formatTable(table: React.ReactElement<ContentProps>): React.ReactElement {
  const widths: number[] = [];
  function visit(node: React.ReactNode): React.ReactNode {
    return React.Children.map(node, child => {
      if (!React.isValidElement<ContentProps>(child)) return child;
      if (child.type === 'th') {
        const label = textContent(child.props.children);
        const width = Math.max(columnWidth(label), label.length * 14 + 24);
        widths.push(width);
        return React.cloneElement(child, { style: { ...child.props.style, width, minWidth: width } });
      }
      if (child.type === 'td') {
        if ((child.props.colSpan ?? 1) > 1 || hasControl(child.props.children)) return child;
        const title = child.props.title || textContent(child.props.children);
        return React.cloneElement(child, { title }, <div className="ui-cell-ellipsis" title={title}>{child.props.children}</div>);
      }
      if (!child.props.children) return child;
      return React.cloneElement(child, {}, visit(child.props.children));
    });
  }
  const content = visit(table.props.children);
  return React.cloneElement(table, { style: { ...table.props.style, tableLayout: 'fixed', minWidth: widths.reduce((a, b) => a + b, 0) } }, content);
}

export function TableScroll({ children, columns }: TableScrollProps) {
  const isList = columns >= 5;
  const content = React.Children.map(children, child => isList && React.isValidElement<ContentProps>(child) && child.type === 'table' ? formatTable(child) : child);
  return <div className="ui-table-frame"><div
    className={`ui-table-scroll ${isList ? 'ui-list-table-scroll' : 'ui-form-table-scroll'}`}
    style={{ '--table-min-width': `${isList ? columns * 150 : 720}px` } as React.CSSProperties}
    role="region" aria-label="表格，可左右滚动查看全部字段" tabIndex={0}
  >{content}</div></div>;
}
