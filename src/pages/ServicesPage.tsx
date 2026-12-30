import { useSearchParams, Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { PageIntro } from '../components/PageIntro';

const services = [
  {
    id: 'modeling', name: 'Statistical modeling', question: 'Where should the next ad dollar go?',
    text: 'Marketing mix modeling estimates how each channel contributes to sales. We account for seasonality, promotions and the effects of earlier campaigns, then compare ways to spend the same budget.',
    delivery: 'A budget tool your team can adjust, a range of expected outcomes and a plan to test the change.',
    examples: [['Try the marketing mix model', '/#demo/models/marketing-mix'], ['Predict no-shows', '/#demo/models/no-shows'], ['Forecast demand', '/#demo/models/forecasting']],
  },
  {
    id: 'build', name: 'Custom AI systems', question: 'Which calls need a manager’s ear?',
    text: 'We work with managers to define what a good call sounds like, then test whether a model spots the moments they would flag. We can run the review on your hardware so recordings stay on site.',
    delivery: 'A review queue in your workflow, with each flag linked to the exchange that triggered it.',
    examples: [['See call review', '/work?project=calls'], ['Explore CRM follow-up', '/work?project=follow'], ['Search by image', '/work?project=search']],
  },
  {
    id: 'evaluation', name: 'Model evaluation & tuning', question: 'Is the model making the right call?',
    text: 'We collect examples your system gets wrong and compare them with cases it handles well. Then we test changes to the instructions, model or training data on a separate set of examples.',
    delivery: 'A repeatable test suite and a comparison of quality, response time and cost against your current system.',
    examples: [['Compare 23 models', '/benchmarks'], ['See a fine-tuned model', '/work?project=follow']],
  },
  {
    id: 'leadership', name: 'Embedded technical leadership', question: 'What should your engineers build first?',
    text: 'Jordan works alongside your engineers to review the architecture, decide what to build or buy and identify the riskiest assumption. Together you test it before committing the whole team.',
    delivery: 'A technical plan, a working first implementation and a release checklist your engineers can use independently.',
    examples: [['Meet Jordan', '/about'], ['Read the build or buy guide', '/papers/Build_vs_Buy_Enterprise_AI.html']],
  },
];

function ServiceFigure({ id }: { id: string }) {
  const curves = [18, 58].map((scale, i) => Array.from({ length: 101 }, (_, x) =>
    [36 + x * 4.8, 190 - (i ? 190 : 158) * (1 - Math.exp(-x / scale))].join(',')).join(' '));
  return (
    <div className="service-figure" aria-hidden="true">
      <svg viewBox="0 0 550 226" className="technical" key={id}>
        <defs>
          <pattern id="grid" x="36" y="10" width="40" height="30" patternUnits="userSpaceOnUse">
            <path d="M0 30V0H40" stroke="#a3b4a64d" strokeWidth="1" />
          </pattern>
        </defs>
        <rect x="36" y="10" width="480" height="181" fill="url(#grid)" stroke="#a3b4a62e" />
        {id === 'modeling' && <>
          {curves.map((points, i) => <polyline key={i} points={points} className="trace" pathLength="1" stroke={i ? '#8be6c4' : '#ff9c60'} />)}
          <path strokeDasharray="4 5" d="M300 40V190M252 87V190" stroke="#e7e7cf88" />
          <circle cx="300" cy="39.5" r="6" fill="#ff9c60" /><circle cx="252" cy="87.5" r="6" fill="#8be6c4" />
          <text x="420" y="26" fill="#ffb47b">Search</text><text x="430" y="64" fill="#8be6c4">Social</text>
          <text x="36" y="216">Channel spend</text><text x="516" y="216" textAnchor="end">Estimated orders</text>
        </>}
        {id === 'build' && <>
          {Array.from({ length: 92 }, (_, i) => {
            const h = 5 + 55 * Math.abs(Math.sin(i / 8) * Math.sin(i * 7.83));
            return <path key={i} d={'M' + (45 + i * 5) + ' ' + (100 - h) + 'v' + h * 2} strokeWidth="3" stroke={i > 54 && i < 70 ? '#ff9c60' : '#8be6c4'} />;
          })}
          <rect x="314" y="22" width="84" height="156" stroke="#ff9c60" fill="#ff9c6017" rx="5" />
          <text x="36" y="216">Transcript</text><text x="356" y="216" textAnchor="middle" fill="#ffb47b">Review this exchange</text>
        </>}
        {id === 'evaluation' && <>
          {Array.from({ length: 100 }, (_, i) => <rect key={i} x={45 + (i % 20) * 23.45} y={20 + Math.floor(i / 20) * 35.5} width="16" height="16" rx="3" fill={i < 87 ? '#8be6c4' : i < 97 ? '#ff9c60' : '#c5ccc0'} />)}
          <text x="36" y="216">87 exact</text><text x="226" y="216" fill="#ffb47b">10 questions</text><text x="516" y="216" textAnchor="end">3 misses</text>
        </>}
        {id === 'leadership' && <>
          <path className="trace" pathLength="1" d="M54 97H496M195 97C240 97 209 39 259 39H324C366 39 339 97 387 97" stroke="#8be6c4" />
          {[54,195,387,496].map((x, i) => <g key={x}>
            <circle cx={x} cy="97" r="8" fill="#1c2621" stroke={i === 2 ? '#ff9c60' : '#8be6c4'} strokeWidth="4" />
            <text x={x} y="145" textAnchor="middle">{['Plan', 'Build', 'Review', 'Ship'][i]}</text>
          </g>)}
          <text x="290" y="29" textAnchor="middle" fill="#ffb47b">Test</text>
        </>}
      </svg>
    </div>
  );
}

export default function ServicesPage() {
  const [params, setParams] = useSearchParams();
  const selected = services.find(s => s.id === params.get('service')) || services[0];
  return (
    <div className="shell">
      <PageIntro title="Our" emphasis="services">
        <p>We build statistical models and AI systems, improve the ones you use and work alongside your engineers.</p>
      </PageIntro>
      <div className="services-layout">
        <div className="service-pick" role="group" aria-label="Select a service">
          {services.map((s, index) => (
            <button key={s.id} aria-pressed={s === selected} onClick={() => setParams({ service: s.id }, { preventScrollReset: true })}>
              <span className="micro">0{index + 1}</span>{s.name}<ArrowRight />
            </button>
          ))}
        </div>
        <article className="service-detail" aria-live="polite">
          <h2>{selected.question}</h2>
          <p className="lede">{selected.text}</p>
          <figure className="instrument">
            <ServiceFigure id={selected.id} />
            <figcaption className="micro">{selected.id === 'evaluation' ? 'Gemma 4 E2B Q6_K  /  100 tool-calling tasks' : 'Illustration  /  ' + selected.name}</figcaption>
          </figure>
          <p className="label">What you get</p>
          <p className="lede">{selected.delivery}</p>
          <div className="inline-links">
            {selected.examples.map(([label, href]) => href.startsWith('/#') || href.startsWith('/papers/')
              ? <a className="link accent" key={href} href={href}>{label}<ArrowUpRight /></a>
              : <Link className="link accent" key={href} to={href}>{label}<ArrowRight /></Link>)}
          </div>
        </article>
      </div>
    </div>
  );
}
