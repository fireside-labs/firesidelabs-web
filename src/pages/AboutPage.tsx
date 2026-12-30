import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import study from '../assets/studio.webp';

export default function AboutPage() {
  return (
    <div className="shell">
      <article className="about-intro">
        <div>
          <p className="label">About Fireside Labs</p>
          <h1>A conversation <em>by the fire<span>.</span></em></h1>
          <div className="prose">
            <p>I’m Jordan Nguyen. I lead Fireside Labs, an applied AI and data science consultancy for mid-sized businesses.</p>
            <p>For a decade, I’ve used statistics and machine learning inside businesses where a model had to earn its keep. The questions that stuck with me were often the ones people asked at the end of a long day.</p>
            <p>“Who was supposed to call that lead back?”<br />“How many people do we need on Saturday?”</p>
            <p>That’s where the name comes from. Give someone time to walk you through their day and you’ll hear where the work gets stuck.</p>
          </div>
          <Link className="link accent" to="/contact">Talk with Jordan <ArrowRight /></Link>
        </div>
        <img src={study} alt="An illustrated fireside desk with a pencil, a notebook of hand-drawn curves and coffee." width="1254" height="1254" />
      </article>
      <section className="method">
        <div><p className="label">Our approach</p><h2>Start with <em>one decision.</em></h2></div>
        <div className="prose">
          <p>Take a missed callback. Two people saw the same conversation in the CRM. Each thought the other would call. By the time anyone checked, the promised date had passed.</p>
          <p>We fine-tuned an open-source model to compare those promises with the sales history. Now the team can see which callbacks are overdue and act while the conversation is still fresh.</p>
          <p>For a staffing decision, a demand forecast might be enough. The test is always the same. Can the person doing the work make a better decision in time?</p>
          <div className="inline-links"><Link className="link accent" to="/work?project=follow">See the follow-up project <ArrowRight /></Link><Link className="link" to="/research">Read our research <ArrowRight /></Link></div>
        </div>
      </section>
    </div>
  );
}
