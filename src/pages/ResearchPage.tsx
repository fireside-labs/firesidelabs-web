import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, LockKeyhole, Search, X } from 'lucide-react';
import { PageIntro } from '../components/PageIntro';
import papers from '../data/papers.json';
import models from '../data/benchmarks.json';

type Paper = typeof papers[number];
const topics = ['All papers', ...new Set(papers.map(paper => paper.topic))];

function PaperAccess({ paper, close }: { paper: Paper; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<'ready' | 'sending' | 'error'>('ready');

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get('email');
    const element = dialog.current;
    setStatus('sending');
    try {
      const response = await fetch('https://formspree.io/f/xlgalpdy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email, paper: paper.title, source: 'research_page_gate', _subject: 'New lead: ' + paper.title }),
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) throw new Error('Submission failed');
      if (element?.open) window.location.assign(paper.file);
    } catch {
      setStatus('error');
    }
  }

  return (
    <dialog ref={dialog} className="access" aria-labelledby="paper-title" onCancel={close}>
      <button className="dismiss" aria-label="Close" onClick={close}><X /></button>
      <p className="label">Research access</p>
      <h2 id="paper-title">{paper.title}</h2>
      <p>Share your email with Fireside Labs to open the paper in this tab.</p>
      <form onSubmit={handleSubmit}>
        <label htmlFor="paper-email">Email address</label>
        <input id="paper-email" autoFocus required type="email" name="email" autoComplete="email" placeholder="you@company.com" />
        <button className="pill" disabled={status === 'sending'}>{status === 'sending' ? 'Opening…' : 'Open paper'} <ArrowRight /></button>
        {status === 'error' && <p role="alert">We couldn’t submit your email. Try again or <a href="mailto:j.nguyen@firesidelabs.ai">email Jordan</a> for a copy.</p>}
      </form>
    </dialog>
  );
}

function FeaturedStudy() {
  const [model, setModel] = useState(models.find(m => m.name === 'Gemma 4 E2B Q6_K')!);
  const other = 100 - model.strict - model.questions;
  return (
    <section className="research-lead">
      <div>
        <p className="label">Featured study</p>
        <h2>Should asking a question count as a miss?</h2>
        <p className="lede">We gave local and cloud models 100 tasks. Sometimes a model asked for a missing detail before taking action. See how often that happened.</p>
        <Link to="/benchmarks" className="link accent">Compare all {models.length} models <ArrowRight /></Link>
      </div>
      <figure className="study-chart">
        <figcaption>
          <select aria-label="Choose a model" value={model.name} onChange={event => setModel(models.find(m => m.name === event.target.value)!)}>
            {models.map(m => <option key={m.name}>{m.name}</option>)}
          </select>
          <span>100 tasks</span>
        </figcaption>
        <div className="dots" aria-hidden="true">{Array.from({ length: 100 }, (_, i) => (
          <i key={i} className={i < model.strict ? '' : i < 100 - other ? 'asked' : 'missed'} />
        ))}</div>
        <ul aria-live="polite">
          <li><b>{model.strict}</b><span>Exact matches</span></li>
          <li><b>{model.questions}</b><span>Clarifications</span></li>
          <li><b>{other}</b><span>Other misses</span></li>
        </ul>
        {model.name.endsWith('†') && <small>† The study counted two successful reruns as passes.</small>}
      </figure>
    </section>
  );
}

export default function ResearchPage() {
  const [selected, setSelected] = useState<Paper | null>(null);
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState(topics[0]);
  const results = papers.filter(p => (topic === topics[0] || p.topic === topic) &&
    [p.title, p.tag, p.description, p.topic].join(' ').toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="shell">
      <PageIntro title="Lab" emphasis="research">
        <p>What does a model cost to run? When can you trust its answer? Read the tests behind our advice.</p>
      </PageIntro>
      <FeaturedStudy />
      <section className="library" aria-labelledby="papers-title">
        <div className="library-heading">
          <h2 id="papers-title">Papers <sup aria-live="polite">{results.length}</sup></h2>
          <label className="search-field"><Search /><input type="search" placeholder="Search the library" aria-label="Search the library" value={query} onChange={e => setQuery(e.target.value)} /></label>
        </div>
        <div className="topics" role="group" aria-label="Filter papers">
          {topics.map(name => <button key={name} aria-pressed={topic === name} onClick={() => setTopic(name)}>{name}</button>)}
        </div>
        {results.map(paper => {
          const content = <>
            <span className="paper-meta">{paper.date}<span>{paper.readTime} read</span></span>
            <span className="paper-name">{paper.title}</span>
            <span className="paper-type">{paper.gated ? <><LockKeyhole /> Email access</> : paper.topic}</span>
            <ArrowUpRight aria-hidden="true" />
          </>;
          return paper.gated
            ? <button key={paper.file} className="paper-row" onClick={() => setSelected(paper)}>{content}</button>
            : <a key={paper.file} className="paper-row" target="_blank" rel="noopener" href={paper.file}>{content}</a>;
        })}
        {results.length === 0 && <div className="empty"><p>No papers match those filters.</p><button className="link accent" onClick={() => { setQuery(''); setTopic(topics[0]); }}>Show all papers <ArrowRight /></button></div>}
      </section>
      {selected && <PaperAccess paper={selected} close={() => setSelected(null)} />}
    </div>
  );
}
