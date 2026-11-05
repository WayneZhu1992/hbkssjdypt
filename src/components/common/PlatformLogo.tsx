import React from 'react';

/** Connected data nodes around a shared hub; vector artwork stays crisp at any scale. */
export function PlatformLogo() {
  return <svg className="platform-logo" viewBox="0 0 48 48" role="img" aria-label="跨省数据调用平台标志">
    <path d="M24 3 43 14v20L24 45 5 34V14Z" fill="white" fillOpacity=".12" stroke="white" strokeOpacity=".5"/>
    <path d="m14 18 10-6 10 6v12l-10 6-10-6Z" fill="none" stroke="white" strokeWidth="2" strokeLinejoin="round"/>
    <path d="m14 18 10 6 10-6M24 24v12M24 24V12" stroke="white" strokeWidth="1.6" strokeLinejoin="round"/>
    <path d="M5 14 14 18m20 0 9-4M24 36v9M14 30l-9 4m29-4 9 4M24 3v9" stroke="white" strokeOpacity=".65" strokeWidth="1.5"/>
    <circle cx="24" cy="24" r="4" fill="white"/>
    <circle cx="24" cy="12" r="2.5" fill="var(--color-logo-accent)"/>
    <circle cx="14" cy="30" r="2.5" fill="var(--color-logo-accent)"/>
    <circle cx="34" cy="30" r="2.5" fill="var(--color-logo-accent)"/>
  </svg>;
}
