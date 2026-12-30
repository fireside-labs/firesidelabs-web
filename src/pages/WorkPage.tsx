import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import { PageIntro } from '../components/PageIntro';
import createDisplay from '../home/display.js';
import projects from '../data/projects.json';

const cases = projects.filter(project => project.id !== 'models');
type Project = typeof cases[number] & { display?: string };

function Demonstration({ project }: { project: Project }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const display = useRef<ReturnType<typeof createDisplay> | null>(null);
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [example, setExample] = useState(0);
  const scenario = project.examples?.[example];

  useEffect(() => {
    const screen = createDisplay(canvas.current!);
    display.current = screen;
    screen.show(project.display || project.id, project.examples || [], setExample);
    return () => screen.destroy();
  }, [project]);

  return (
    <figure className="instrument demonstration">
      <figcaption>
        <span>{scenario?.action || project.action}</span>
        <button className="transport" aria-label={paused ? 'Play animation' : 'Pause animation'} onClick={() => {
          display.current?.pause(!paused);
          setPaused(!paused);
        }}>{paused ? <Play /> : <Pause />}</button>
      </figcaption>
      <div className="display-area">
        <canvas ref={canvas} role="img" aria-label={scenario?.alt || project.alt} />
      </div>
      <div className="demo-bottom">
        <span className="micro">{scenario ? 'Illustration' : 'Sample data'}</span>
        {project.examples?.map((item, index) => (
          <button key={item.label} aria-pressed={example === index} onClick={() => display.current?.choose(index)}>
            {item.label}
          </button>
        ))}
      </div>
    </figure>
  );
}

export default function WorkPage() {
  const [params, setParams] = useSearchParams();
  const project = cases.find(item => item.id === params.get('project')) || cases[0];
  return (
    <div className="shell">
      <PageIntro title="Client" emphasis="work">
        <p>See how teams review calls, catch missed follow-ups and work with millions of photos.</p>
      </PageIntro>
      <div className="project-pick" role="group" aria-label="Client projects">
        {cases.map((item, i) => (
          <button key={item.id} aria-pressed={item === project} onClick={() => setParams({ project: item.id }, { preventScrollReset: true })}>
            <span className="micro">{String(i + 1).padStart(2, '0')}</span>{item.key}
          </button>
        ))}
      </div>
      <article className="project-story">
        <div className="project-title" aria-live="polite">
          <p className="label">{project.name}</p>
          <h2>{project.result}</h2>
        </div>
        <Demonstration key={project.id} project={project} />
        <div className="project-copy prose">
          <p>{project.problem}</p><p>{project.method}</p><p>{project.detail}</p>
          {project.note && <small>{project.note}</small>}
          <Link to="/contact" className="link accent">Discuss a similar project <ArrowUpRight /></Link>
        </div>
      </article>
      <section className="models-aside">
        <div><p className="label">Statistical modeling</p><h2>Try a <em>sample decision.</em></h2></div>
        <div className="model-options">
          {projects.find(p => p.id === 'models')?.examples?.map(item => (
            <a key={item.label} href={'/#demo/models/' + item.label.toLowerCase().replaceAll(' ', '-')}>
              <span>{item.label}</span>{item.action}<ArrowRight />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
