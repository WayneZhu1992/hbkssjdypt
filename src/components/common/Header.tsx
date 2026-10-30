import React from 'react';
import { Info, ShieldCheck, UserCheck } from 'lucide-react';
import { NotificationCenter, NotificationProps } from './NotificationCenter';

export const Header: React.FC<NotificationProps> = (props) => (
  <header className="min-h-[80px] flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-6 py-3 border-b border-[#2A42BD] z-30 shrink-0 shadow-xs" style={{background:'linear-gradient(100deg, #263CAE 0%, #3550D8 45%, #4362E5 80%, #3851D6 100%)'}}>
      {/* Brand & Emblem */}
      <div className="order-1 flex items-center gap-3.5 shrink-0">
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

      <p className="order-3 lg:order-2 w-full lg:w-auto lg:flex-1 lg:max-w-[620px] flex items-start gap-2 text-[14px] leading-[22px] text-white/90">
        <Info size={16} className="shrink-0 mt-[3px]" aria-hidden="true"/>
        <span>演示说明：本系统所展示的功能及数据仅用于演示，实际功能与服务内容以项目正式开发上线版本为准。</span>
      </p>

      <div className="order-2 lg:order-3 flex items-center gap-3 shrink-0">
        <NotificationCenter {...props}/>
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
