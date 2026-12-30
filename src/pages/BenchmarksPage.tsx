import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageIntro } from '../components/PageIntro';
import models from '../data/benchmarks.json';

const providers = ['All providers', ...new Set(models.map(model => model.provider))];

export default function BenchmarksPage() {
  const [credit, setCredit] = useState(true);
  const [provider, setProvider] = useState(providers[0]);
  const [sort, setSort] = useState('score');
  const score = (m: typeof models[number]) => m.strict + (credit ? m.questions : 0);
  const rows = models.filter(m => provider === providers[0] || m.provider === provider)
    .sort((a, b) => sort === 'time' ? a.latency - b.latency : score(b) - score(a) || b.strict - a.strict);

  return (
    <div className="shell">
      <PageIntro title="Model" emphasis="benchmarks">
        <p>We tested {models.length} local and cloud models on 100 tasks that require choosing a tool and supplying the right inputs.</p>
      </PageIntro>
      <section className="benchmark" aria-labelledby="score-title">
        <div className="bench-top">
          <div>
            <h2 id="score-title">Tool calling</h2>
            <p>{credit ? 'Models also earn credit for asking a clarifying question when a tool call was expected.' : 'Only calls with the expected tool and inputs earn credit.'}</p>
          </div>
          <div className="switch" role="group" aria-label="Scoring method">
            <button aria-pressed={!credit} onClick={() => setCredit(false)}>Exact only</button>
            <button aria-pressed={credit} onClick={() => setCredit(true)}>Include clarifications</button>
          </div>
        </div>
        <div className="bench-controls">
          <div className="legend"><span>Exact match</span>{credit && <span>Clarification</span>}</div>
          <select aria-label="Provider" value={provider} onChange={e => setProvider(e.target.value)}>
            {providers.map(name => <option key={name}>{name}</option>)}
          </select>
          <select aria-label="Sort models" value={sort} onChange={e => setSort(e.target.value)}>
            <option value="score">Highest score</option><option value="time">Fastest response</option>
          </select>
        </div>
        <table>
          <caption className="visually-hidden" aria-live="polite">{rows.length} models ranked by {sort === 'score' ? 'score' : 'response time'}</caption>
          <thead><tr><th>Model</th><th className="bars">Results across 100 tasks</th><th>Score</th><th>Median</th></tr></thead>
          <tbody>{rows.map(model => (
            <tr key={model.name}>
              <th scope="row">{model.name}<small>{model.provider}</small></th>
              <td className="bars">
                <div className="bar" role="img" aria-label={model.strict + ' exact, ' + model.questions + ' clarifications'}>
                  <i style={{ width: model.strict + '%' }} /><i style={{ width: (credit ? model.questions : 0) + '%' }} />
                </div>
              </td>
              <td>{score(model)}%</td>
              <td>{(model.latency / 1000).toFixed(2)} s</td>
            </tr>
          ))}</tbody>
        </table>
      </section>
      <section className="method">
        <div><p className="label">Method</p><h2>Reading the <em>results.</em></h2></div>
        <div className="prose">
          <p>Each task is worth one point. A small gap between models may reflect sampling variation. The paper includes 99% confidence intervals and the classification rules.</p>
          <p>Cloud response times include the network round trip. Local times measure inference on one RTX 5090. The GPT-5.5-pro median uses 29 tasks. The Qwen3.6-35B-A3B setup wasn’t optimized for speed.</p>
          <p>† Gemini 3.5 Flash produced two empty responses. The study counted both as passes after successful reruns. Its original scores were 87 exact and 89 with clarifications.</p>
          <div className="inline-links">
            <a className="link accent" href="/papers/Local_vs_Cloud_Tool_Calling.html" target="_blank" rel="noopener">Read the study <ArrowUpRight /></a>
            <Link to="/research" className="link">All research <ArrowUpRight /></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
