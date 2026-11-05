import React, { useState } from 'react';
import {
  ShieldAlert,
  FileText,
  BadgePercent,
  History,
  ChevronDown,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react';
import { PrimaryMenuKey, SubMenuKey } from '../../types';

interface SidebarProps {
  activeSubMenu: SubMenuKey;
  onSelectSubMenu: (key: SubMenuKey) => void;
  pendingCounts?: {
    demandAuditCount: number;
    exceptionHandleCount: number;
    deliveryBreachCount: number;
    feedbackAuditCount: number;
  };
}

interface MenuItem {
  key: SubMenuKey;
  label: string;
}

interface MenuGroup {
  key: PrimaryMenuKey;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  items: MenuItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSubMenu,
  onSelectSubMenu
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<PrimaryMenuKey, boolean>>({
    compliance: true,
    demand: true,
    pricing: true,
    audit: true
  });

  const toggleGroup = (groupKey: PrimaryMenuKey) => {
    setOpenGroups((prev) => ({
      ...prev,
      [groupKey]: !prev[groupKey]
    }));
  };

  const menuGroups: MenuGroup[] = [
    {
      key: 'compliance',
      title: '数据合规验证管理',
      icon: ShieldAlert,
      items: [
        {
          key: 'scope-boundary',
          label: '数据范围边界管控'
        },
        {
          key: 'purpose-review',
          label: '数据用途合规审查'
        },
        {
          key: 'verification-exception',
          label: '数据核验异常处置'
        }
      ]
    },
    {
      key: 'demand',
      title: '数据需求管理',
      icon: FileText,
      items: [
        {
          key: 'demand-authenticity',
          label: '数据需求真实性核查'
        },
        {
          key: 'demand-audit',
          label: '数据需求合规审核'
        }
      ]
    },
    {
      key: 'pricing',
      title: '产品定价与交付管理',
      icon: BadgePercent,
      items: [
        {
          key: 'pricing-supervision',
          label: '定价机制合规监管'
        },
        {
          key: 'delivery-compliance',
          label: '交付履约管控'
        },
        {
          key: 'delivery-feedback',
          label: '交付结果反馈'
        }
      ]
    },
    {
      key: 'audit',
      title: '全链路审计管理',
      icon: History,
      items: [
        {
          key: 'log-audit',
          label: '日志管理'
        },
        {
          key: 'call-behavior',
          label: '调用行为审查管理'
        }
      ]
    }
  ];

  return (
    <aside
      className={`platform-sidebar bg-navigation border-r border-separator flex flex-col shrink-0 select-none transition-all duration-200 ${
        collapsed ? 'w-[64px]' : 'w-[var(--width-sidebar)]'
      }`}
    >
      {/* Nav Menu */}
      <nav className="py-3 flex-1 overflow-y-auto">
        {menuGroups.map((group) => {
          const isOpen = openGroups[group.key];
          const hasActiveChild = group.items.some((item) => item.key === activeSubMenu);
          const GroupIcon = group.icon;

          if (collapsed) {
            return (
              <div key={group.key} className="py-1">
                <button
                  type="button"
                  onClick={() => {
                    // Activate first child when collapsed
                    onSelectSubMenu(group.items[0].key);
                  }}
                  title={group.title}
                  className={`w-[44px] h-[44px] mx-auto flex items-center justify-center rounded-[4px] transition-colors relative cursor-pointer ${
                    hasActiveChild
                      ? 'bg-brand-subtle text-brand'
                      : 'text-copy hover:bg-surface-muted hover:text-emphasis'
                  }`}
                >
                  <GroupIcon className="w-[20px] h-[20px]" />
                  {hasActiveChild && (
                    <span className="absolute left-0 top-[10px] bottom-[10px] w-[3px] bg-brand rounded-r-xs" />
                  )}
                </button>
              </div>
            );
          }

          return (
            <div key={group.key} className="mb-1">
              {/* Level 1 Item: 44px height, pl-[20px] pr-[16px], icon 20px, gap 12px */}
              <button
                type="button"
                onClick={() => toggleGroup(group.key)}
                className={`w-full h-[44px] flex items-center justify-between pl-[20px] pr-[16px] text-body leading-[22px] transition-colors text-left cursor-pointer ${
                  hasActiveChild
                    ? 'font-semibold text-emphasis'
                    : 'font-normal text-copy hover:bg-surface-muted hover:text-emphasis'
                }`}
              >
                <div className="flex items-center gap-[12px] truncate">
                  <GroupIcon
                    className={`w-[20px] h-[20px] shrink-0 ${
                      hasActiveChild ? 'text-brand' : 'text-copy'
                    }`}
                  />
                  <span className="truncate">{group.title}</span>
                </div>
                {isOpen ? (
                  <ChevronDown className="w-[14px] h-[14px] text-muted shrink-0" />
                ) : (
                  <ChevronRight className="w-[14px] h-[14px] text-muted shrink-0" />
                )}
              </button>

              {/* Submenu: 42px height, 14px font, active left 3px indicator, pl-[48px], no icon, no red badge */}
              {isOpen && (
                <div className="space-y-[2px]">
                  {group.items.map((item) => {
                    const isActive = item.key === activeSubMenu;

                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => onSelectSubMenu(item.key)}
                        className={`w-full h-[42px] flex items-center pl-[48px] pr-[16px] text-body leading-[22px] transition-all text-left relative cursor-pointer ${
                          isActive
                            ? 'bg-brand-subtle text-brand font-semibold'
                            : 'text-copy hover:bg-surface-muted hover:text-emphasis'
                        }`}
                      >
                        {isActive && (
                          <span className="absolute left-0 top-0 bottom-0 w-[3px] bg-brand" />
                        )}
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Sidebar Bottom Collapse Toggle */}
      <div className="h-[48px] border-t border-separator flex items-center px-3 shrink-0 bg-navigation">
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          className={`h-[36px] flex items-center gap-2 rounded-[4px] text-copy hover:text-brand hover:bg-surface-muted transition-colors cursor-pointer ${
            collapsed ? 'w-full justify-center px-0' : 'w-full px-2'
          }`}
          title={collapsed ? '展开侧边栏' : '折叠侧边栏'}
        >
          {collapsed ? (
            <PanelLeftOpen className="w-[18px] h-[18px] shrink-0" />
          ) : (
            <>
              <PanelLeftClose className="w-[18px] h-[18px] shrink-0" />
              <span className="text-body text-copy font-semibold">折叠侧边栏</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
};
