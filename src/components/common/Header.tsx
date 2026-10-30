import React, { useState, useRef, useEffect } from 'react';
import { ShieldCheck, RefreshCw, Network, UserCheck, ChevronDown, Check, Radio } from 'lucide-react';
import { useToast } from './Toast';

interface HeaderProps {
  currentNode: string;
  onNodeChange: (node: string) => void;
}

interface NodeOption {
  id: string;
  name: string;
  tag: string;
  isHome?: boolean;
}

const AVAILABLE_NODES: NodeOption[] = [
  {
    id: 'hub-hubei',
    name: '楚数智联湖北省数据基础设施节点',
    tag: '本省核心',
    isHome: true
  },
  {
    id: 'hub-national',
    name: '国家数据基础设施直连中枢',
    tag: '国家中枢'
  },
  {
    id: 'hub-guangdong',
    name: '广东省政务服务数据节点',
    tag: '跨省协同'
  },
  {
    id: 'hub-zhejiang',
    name: '浙江省大数据协同枢纽',
    tag: '跨省协同'
  },
  {
    id: 'hub-jiangsu',
    name: '江苏省公共数据交换中枢',
    tag: '跨省协同'
  },
  {
    id: 'hub-shanghai',
    name: '上海市数据资源直连平台',
    tag: '跨省协同'
  }
];

export const Header: React.FC<HeaderProps> = ({
  currentNode,
  onNodeChange
}) => {
  const { showToast } = useToast();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [isDropdownOpen]);

  const handleRefresh = () => {
    showToast('已同步全网最新跨省调用链路监控指标及审计状态', 'info');
  };

  const handleSelectNode = (node: NodeOption) => {
    onNodeChange(node.name);
    setIsDropdownOpen(false);
    showToast(`已切换接入节点至：${node.name}，专线延时 ≤12ms`, 'success');
  };

  return (
    <header
      className="h-[80px] flex items-center justify-between px-6 border-b border-[#2A42BD] z-30 shrink-0 select-none shadow-xs"
      style={{
        background: 'linear-gradient(100deg, #263CAE 0%, #3550D8 45%, #4362E5 80%, #3851D6 100%)'
      }}
    >
      {/* Brand & Emblem */}
      <div className="flex items-center gap-3.5">
        <div className="w-11 h-11 rounded-[8px] bg-white/15 backdrop-blur-xs border border-white/25 flex items-center justify-center text-white shadow-xs shrink-0">
          <ShieldCheck className="w-6 h-6 text-white" />
        </div>
        <div className="flex flex-col justify-center">
          <h1 className="text-[22px] font-[600] leading-[28px] tracking-normal text-white">
            跨省数据调用平台
          </h1>
          <div className="text-[12px] leading-[18px] text-white/90 font-medium tracking-normal mt-0.5 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#13BFA6]"></span>
            <span>楚数智联湖北重要功能设施节点</span>
          </div>
        </div>
      </div>

      {/* Center Node Switcher & Indicators */}
      <div className="hidden lg:flex items-center gap-6 text-[14px] leading-[22px] text-white">
        {/* Custom Node Switcher Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="h-[36px] px-3 rounded-[4px] bg-white/12 hover:bg-white/20 active:bg-white/25 border border-white/25 flex items-center gap-2 text-white transition-all cursor-pointer focus:outline-hidden"
          >
            <Network className="w-4 h-4 text-white/90 shrink-0" />
            <span className="text-white/75 text-[13px]">接入节点：</span>
            <span className="font-[500] text-white max-w-[210px] truncate">
              {currentNode}
            </span>
            <span className="w-2 h-2 rounded-full bg-[#13BFA6] shrink-0" title="节点在线"></span>
            <ChevronDown
              className={`w-4 h-4 text-white/80 transition-transform duration-200 shrink-0 ${
                isDropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Node Switcher Menu Popover */}
          {isDropdownOpen && (
            <div
              className="absolute left-0 top-[42px] w-[360px] bg-white rounded-[8px] border border-[#D9DDE5] z-50 overflow-hidden text-[#262626]"
              style={{
                boxShadow: '0 6px 20px rgba(0,0,0,0.12)'
              }}
            >
              <div className="px-3.5 py-2.5 bg-[#FAFAFB] border-b border-[#ECEEF2] flex items-center justify-between">
                <span className="text-[12px] font-[500] text-[#595959]">
                  切换跨省数据基础设施接入点
                </span>
                <span className="text-[12px] text-[#13BFA6] font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#13BFA6]"></span>
                  全网专网在联
                </span>
              </div>
              <div className="p-1.5 max-h-[300px] overflow-y-auto space-y-1">
                {AVAILABLE_NODES.map((node) => {
                  const isSelected = currentNode === node.name;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => handleSelectNode(node)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-[4px] text-left transition-colors cursor-pointer text-[14px] leading-[22px] ${
                        isSelected
                          ? 'bg-[#EEF3FF] text-[#4C63FF] font-[500]'
                          : 'hover:bg-[#F7F9FF] text-[#262626]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0 pr-2">
                        {isSelected ? (
                          <Check className="w-4 h-4 text-[#4C63FF] shrink-0" />
                        ) : (
                          <Radio className="w-4 h-4 text-[#BFBFBF] shrink-0 opacity-40" />
                        )}
                        <span className="truncate">{node.name}</span>
                      </div>
                      <span
                        className={`text-[12px] px-2 py-0.5 rounded-[4px] shrink-0 font-medium ${
                          node.isHome
                            ? 'bg-[#E8FAF5] text-[#109E89]'
                            : isSelected
                            ? 'bg-[#EEF3FF] text-[#4C63FF]'
                            : 'bg-[#F5F6F8] text-[#8C8C8C]'
                        }`}
                      >
                        {node.tag}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Global Statistics */}
        <div className="flex items-center gap-5 pl-4 border-l border-white/25">
          <div className="flex items-center gap-1.5">
            <span className="text-white/85">全网联通省份：</span>
            <strong className="text-white font-[600] tabular-nums text-[15px]">31</strong>
            <span className="text-white/85">个</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-white/85">今日调用总量：</span>
            <strong className="text-white font-[600] tabular-nums text-[15px]">486</strong>
            <span className="text-white/85">次</span>
          </div>
        </div>
      </div>

      {/* Right User & Actions */}
      <div className="flex items-center gap-3">
        <button
          onClick={handleRefresh}
          title="刷新监控指标"
          className="flex items-center gap-2 h-[36px] px-3.5 rounded-[4px] bg-white/15 hover:bg-white/25 active:bg-white/30 border border-white/30 text-[14px] font-medium text-white transition-all cursor-pointer"
        >
          <RefreshCw className="w-4 h-4 text-white" />
          <span>全网同步</span>
        </button>

        <div className="flex items-center gap-2.5 pl-3 border-l border-white/25">
          <div className="w-9 h-9 rounded-full bg-white/20 border border-white/30 flex items-center justify-center text-white shrink-0">
            <UserCheck className="w-5 h-5 text-white" />
          </div>
          <div className="text-left">
            <div className="font-[600] text-[14px] leading-[20px] text-white">李晨阳</div>
            <div className="text-white/85 text-[12px] leading-[18px]">合规审计主管</div>
          </div>
        </div>
      </div>
    </header>
  );
};
