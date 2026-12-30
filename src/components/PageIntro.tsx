import type { ReactNode } from 'react';

export function PageIntro({ title, emphasis, children }: { title: string; emphasis: string; children: ReactNode }) {
  return (
    <div className="page-intro">
      <h1>{title} <em>{emphasis}<span>.</span></em></h1>
      <div className="lede">{children}</div>
    </div>
  );
}
