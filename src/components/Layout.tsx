import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUp, ArrowUpRight } from 'lucide-react';

const pages = {
  Work: 'Explore client projects in call review, sales follow-up, image search, photo matching and video production.',
  Services: 'Statistical modeling, custom AI systems, model evaluation and technical leadership for mid-sized businesses.',
  Research: 'Read Fireside Labs studies on AI deployment, model architecture, cost, reliability and evaluation.',
  Benchmarks: 'Compare local and cloud models on 100 tool-calling tasks, with exact and adjusted scores and median response times.',
  About: 'Meet Jordan Nguyen and learn how Fireside Labs approaches applied AI and data science consulting.',
  Contact: 'Book a 15-minute conversation with Jordan Nguyen or email Fireside Labs about a project.',
};
const links = Object.keys(pages) as (keyof typeof pages)[];

function Brand() {
  return <a className="brand" href="/"><img alt="" src="/favicon.svg" />Fireside Labs</a>;
}

export function BookCall({ compact = false }: { compact?: boolean }) {
  return (
    <a className={compact ? 'pill book' : 'pill'} href="https://cal.com/firesidelabs/15min" target="_blank" rel="noopener">
      <span>Book a <b>15-minute </b>call</span> <ArrowUpRight aria-hidden="true" />
    </a>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    nav.current?.querySelector('a')?.focus({ preventScroll: true });
    function dismiss(event: Event) {
      if (event.target instanceof Element && !event.target.closest('#nav, #menu')) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        menu.current?.focus({ preventScroll: true });
      }
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <header className="shell top">
      <Brand />
      <nav aria-label="Main" id="nav" ref={nav} className={open ? 'open' : ''}>
        {links.filter(name => name !== 'Benchmarks').map(name => (
          <NavLink key={name} to={'/' + name.toLowerCase()} onClick={() => setOpen(false)}>{name}</NavLink>
        ))}
      </nav>
      <BookCall compact />
      <button id="menu" ref={menu} aria-label="Menu" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>
        <i /><i />
      </button>
    </header>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const page = links.find(name => '/' + name.toLowerCase() === pathname.toLowerCase().replace(/\/$/, ''));

  useEffect(() => {
    document.title = (page || 'Page not found') + ' | Fireside Labs';
    const description = page ? pages[page] : 'Find client work, research and services from Fireside Labs.';
    const url = 'https://www.firesidelabs.ai' + pathname;
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', url);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
    document.querySelectorAll('meta[name="description"],meta[property="og:description"]').forEach(el => el.setAttribute('content', description));
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [pathname, page]);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}>
        {children}
        {page && page !== 'Contact' && (
          <section className="closing">
            <img src="/favicon.svg" className="mark" alt="" />
            <h2>What would you <em>change?</em></h2>
            <p>Bring a decision you’re weighing or a task that takes too long. In 15 minutes, we’ll talk through what a model or custom software could do for your team.</p>
            <BookCall />
          </section>
        )}
      </main>
      <footer className="shell">
        <Brand />
        <div className="footer-links">
          {links.map(name => <Link key={name} to={'/' + name.toLowerCase()}>{name}</Link>)}
        </div>
        <a href="#root" className="link">Back to top <ArrowUp aria-hidden="true" /></a>
      </footer>
    </>
  );
}
