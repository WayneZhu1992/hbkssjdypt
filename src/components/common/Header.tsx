import React from 'react';
import { Info, UserCheck } from 'lucide-react';
import { NotificationCenter, NotificationProps } from './NotificationCenter';
import { PlatformLogo } from './PlatformLogo';

export const Header: React.FC<NotificationProps> = (props) => (
  <header className="platform-header flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-6 py-2 z-30 shrink-0">
      {/* Brand & Emblem */}
      <div className="platform-brand order-1 flex items-center gap-3 shrink-0">
        <PlatformLogo/>
        <div className="flex flex-col justify-center">
          <h1 className="platform-brand-title text-[20px] font-semibold leading-[28px] tracking-normal text-white">
            跨省数据调用平台
          </h1>
          <div className="platform-brand-subtitle text-caption leading-[20px] font-normal tracking-normal mt-0.5">
            楚数智联湖北重要功能设施节点
          </div>
        </div>
      </div>

      <p className="platform-header-notice order-3 lg:order-2 w-full lg:w-auto lg:flex-1 lg:max-w-[820px] flex items-start gap-2 text-body leading-[22px]">
        <Info size={16} className="shrink-0 mt-[3px]" aria-hidden="true"/>
        <span>演示说明：本系统所展示的功能及数据仅用于演示，实际功能与服务内容以项目正式开发上线版本为准。</span>
      </p>

      <div className="order-2 lg:order-3 flex items-center gap-3 shrink-0">
        <NotificationCenter {...props}/>
        <div className="platform-account flex items-center gap-2 pl-3">
          <div className="w-12 h-12 rounded-full bg-info-subtle flex items-center justify-center text-brand shrink-0">
            <UserCheck className="w-6 h-6 text-brand" />
          </div>
          <div className="text-left">
            <div className="font-semibold text-body leading-[20px] text-white">李晨阳</div>
            <div className="text-white/90 text-caption leading-[20px]">合规审计主管</div>
          </div>
        </div>
      </div>
  </header>
);
