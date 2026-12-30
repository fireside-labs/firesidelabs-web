import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, CalendarDays, Mail } from 'lucide-react';

type Calendar = ((...args: unknown[]) => void) & { q?: unknown[][]; loaded?: boolean; ns?: object };
declare global {
  interface Window { Cal?: Calendar }
}

function loadCalendar() {
  if (window.Cal) return window.Cal;
  const cal: Calendar = (...args) => cal.q?.push(args);
  cal.q = [];
  cal.ns = {};
  cal.loaded = true;
  window.Cal = cal;
  const script = document.createElement('script');
  script.src = 'https://app.cal.com/embed/embed.js';
  script.async = true;
  document.head.appendChild(script);
  cal('init', { origin: 'https://cal.com' });
  return cal;
}

function CalendarEmbed() {
  const host = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<'waiting' | 'ready' | 'delayed'>('waiting');

  useEffect(() => {
    const container = host.current!;
    const timeout = window.setTimeout(() => setState('delayed'), 12000);
    function ready(event: MessageEvent) {
      if (!['https://app.cal.com', 'https://cal.com'].includes(event.origin) || event.source !== container.querySelector('iframe')?.contentWindow) return;
      if (['linkReady', 'bookerReady', 'UIReady'].includes(event.data?.type)) {
        clearTimeout(timeout);
        setState('ready');
      }
    }
    window.addEventListener('message', ready);
    const cal = loadCalendar();
    if (!container.dataset.mounted) {
      container.dataset.mounted = 'true';
      cal('inline', {
        elementOrSelector: container,
        calLink: 'firesidelabs/15min',
        config: { layout: 'month_view', theme: 'light' },
      });
      cal('ui', { theme: 'light', styles: { branding: { brandColor: '#a93b17' } }, layout: 'month_view' });
    }
    return () => {
      clearTimeout(timeout);
      window.removeEventListener('message', ready);
    };
  }, []);

  return (
    <section aria-label="Book a call" className="calendar">
      <div className="calendar-heading">
        <span><CalendarDays />15-minute introduction</span>
        <a className="link accent" href="https://cal.com/firesidelabs/15min" target="_blank" rel="noopener">Open in Cal.com <ArrowUpRight /></a>
      </div>
      <div className="calendar-bed" data-state={state}>
        {state !== 'ready' && <div className="calendar-status" role="status">
          {state === 'waiting' ? 'Loading available times…' : 'Calendar taking too long?'}
          {state === 'delayed' && <a className="pill" href="https://cal.com/firesidelabs/15min" target="_blank" rel="noopener">See available times <ArrowUpRight /></a>}
        </div>}
        <div ref={host} className="calendar-mount" />
      </div>
    </section>
  );
}

export default function ContactPage() {
  return (
    <div className="shell contact">
      <div className="contact-intro">
        <div>
          <p className="label">Contact Fireside Labs</p>
          <h1>Talk with <em>Jordan<span>.</span></em></h1>
        </div>
        <div className="lede">
          <p>Bring one decision or a task that takes too long. In 15 minutes, we’ll talk through what’s possible. You won’t need to share any private data.</p>
          <a className="link accent" href="mailto:j.nguyen@firesidelabs.ai"><Mail />j.nguyen@firesidelabs.ai</a>
        </div>
      </div>
      <CalendarEmbed />
    </div>
  );
}
