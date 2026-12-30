import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <section className="shell route-state">
      <p className="label">404</p>
      <h1>Page <em>not found<span>.</span></em></h1>
      <p className="lede">This link may be out of date.</p>
      <div className="inline-links">
        <a className="pill" href="/">Fireside Labs <ArrowRight /></a>
        <Link to="/work" className="link">Explore our work <ArrowRight /></Link>
      </div>
    </section>
  );
}
