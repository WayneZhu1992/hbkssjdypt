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
      className={`bg-[#F7F8FA] border-r border-[#ECEEF2] flex flex-col shrink-0 select-none transition-all duration-200 ${
        collapsed ? 'w-[64px]' : 'w-[208px]'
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
                      ? 'bg-[#EEF3FF] text-[#4C63FF]'
                      : 'text-[#595959] hover:bg-[#EEF2F8] hover:text-[#262626]'
                  }`}
                >
                  <GroupIcon className="w-[20px] h-[20px]" />
                  {hasActiveChild && (
                    <span className="absolute left-0 top-[10px] bottom-[10px] w-[3px] bg-[#4C63FF] rounded-r-xs" />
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
                className={`w-full h-[44px] flex items-center justify-between pl-[20px] pr-[16px] text-[14px] leading-[22px] transition-colors text-left cursor-pointer ${
                  hasActiveChild
                    ? 'font-[600] text-[#262626]'
                    : 'font-[400] text-[#595959] hover:bg-[#EEF2F8] hover:text-[#262626]'
                }`}
              >
                <div className="flex items-center gap-[12px] truncate">
                  <GroupIcon
                    className={`w-[20px] h-[20px] shrink-0 ${
                      hasActiveChild ? 'text-[#4C63FF]' : 'text-[#595959]'
                    }`}
                  />
                  <span className="truncate">{group.title}</span>
                </div>
                {isOpen ? (
                  <ChevronDown className="w-[14px] h-[14px] text-[#8C8C8C] shrink-0" />
                ) : (
                  <ChevronRight className="w-[14px] h-[14px] text-[#8C8C8C] shrink-0" />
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
                        className={`w-full h-[42px] flex items-center pl-[48px] pr-[16px] text-[14px] leading-[22px] transition-all text-left relative cursor-pointer ${
                          isActive
                            ? 'bg-[#EEF3FF] text-[#4C63FF] font-[600]'
                            : 'text-[#595959] hover:bg-[#EEF2F8] hover:text-[#262626]'
                        }`}
                      >
                        {isActive && (
                          <span className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#4C63FF]" />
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
      <div className="h-[48px] border-t border-[#ECEEF2] flex items-center px-3 shrink-0 bg-[#F7F8FA]">
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          className={`h-[36px] flex items-center gap-2 rounded-[4px] text-[#595959] hover:text-[#4C63FF] hover:bg-[#EEF2F8] transition-colors cursor-pointer ${
            collapsed ? 'w-full justify-center px-0' : 'w-full px-2'
          }`}
          title={collapsed ? '展开侧边栏' : '折叠侧边栏'}
        >
          {collapsed ? (
            <PanelLeftOpen className="w-[18px] h-[18px] shrink-0" />
          ) : (
            <>
              <PanelLeftClose className="w-[18px] h-[18px] shrink-0" />
              <span className="text-[13px] text-[#595959] font-[500]">折叠侧边栏</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
};
