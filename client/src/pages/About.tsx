import { Link } from "react-router-dom";
import { Button } from "../components/ui/button";
import { useAuth } from "../hooks/useAuth";

export default function About() {
  const { user } = useAuth();
  return (
    <main className="directory mx-auto max-w-3xl p-6">
      <article className="profile-sheet space-y-5">
        <h1 className="text-3xl font-bold">About BuildMate</h1>
        <p>BuildMate helps developers find coding partners, project collaborators, study buddies and hackathon teammates.</p>
        <h2 className="text-xl font-bold">Who can see my profile?</h2>
        <p>Explore is a public directory. Enable collaboration in your profile to appear in Discover and share your preferences. Turning it off hides those preferences while keeping your profile and existing matches.</p>
        <h2 className="text-xl font-bold">How do matches work?</h2>
        <p>Pass and Interested both retire a card. A match appears when you both choose Interested. Connect through the links on your profiles. Unmatching removes the match for both people.</p>
        <Button asChild><Link to={user ? "/profile" : "/register"}>{user ? "Edit your profile" : "Create your profile"}</Link></Button>
      </article>
    </main>
  );
}
