import { ArrowRight, CodeXml, GraduationCap, Trophy, GitPullRequest, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "../components/ui/button";
import { useAuth } from "../hooks/useAuth";

export default function Home() {
  const { user, loading } = useAuth();
  return (
    <main className="landing">
      <section className="hero">
        <div>
          <p className="eyebrow"><Sparkles size={16} /> Developer matchmaking</p>
          <h1>Find your next <em>coding partner.</em></h1>
          <p>Meet developers who share your goals, tools and schedule. Pair up for a weekend hackathon or make learning together a habit.</p>
          <div className="hero-actions">
            {!loading && <Button asChild>
              <Link to={user ? "/discover" : "/register"}>
                {user ? "Discover developers" : "Join BuildMate"} <ArrowRight />
              </Link>
            </Button>}
            <Button asChild variant="outline"><Link to="/explore">Explore profiles</Link></Button>
          </div>
        </div>
        <div className="sample-stack" aria-label="Example developer profile">
          <article>
            <div className="sample-top"><CodeXml /> Sample profile</div>
            <h2>Mira Sharma</h2>
            <p>Frontend developer &middot; 1-2 hours a day</p>
            <div className="match-tags"><span>React</span><span>TypeScript</span><span>Figma</span></div>
            <p>I'm building a campus event finder. Looking for a teammate who enjoys working on APIs.</p>
            <strong><Trophy size={18} /> Hackathon teammate</strong>
          </article>
        </div>
      </section>
      <section className="steps" aria-label="How it works">
        <div><CodeXml /><h2>Set your goals</h2><p>Share your stack and when you can collaborate.</p></div>
        <div><GitPullRequest /><h2>Find a teammate</h2><p>Filter developers by skill, experience and goal.</p></div>
        <div><GraduationCap /><h2>Build together</h2><p>Once interest is mutual, use social links to connect.</p></div>
      </section>
    </main>
  );
}
