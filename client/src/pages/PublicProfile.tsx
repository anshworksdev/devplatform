import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import api from "../lib/api";

import CollaborationSummary from "../components/CollaborationSummary";
import type { Collaboration } from "../context/AuthContext";

interface PublicUser {
  collaboration?: Collaboration;
  name: string;
  username: string;
  bio?: string;
  location?: string;
  avatar?: string;
  skills?: string[];
  profileViews: number;
  socialLinks?: {
    github?: string;
    linkedin?: string;
    twitter?: string;
    instagram?: string;
    website?: string;
    portfolio?: string;
    resume?: string;
  };
}

const PublicProfile = () => {
  const { username } = useParams();

  const { user: currentUser, loading: authLoading } = useAuth();

  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const viewerUsername = currentUser?.username;

  useEffect(() => {
    if (authLoading) return;

    let active = true;

    const fetchProfile = async () => {
      setLoading(true);
      setError("");
      setUser(null);

      try {
        const profilePath = `/api/users/${encodeURIComponent(username ?? "")}`;

        const response = await api.get(profilePath);

        const profile: PublicUser = response.data.user;

        if (viewerUsername && viewerUsername !== profile.username) {
          try {
            const viewResponse = await api.post(`${profilePath}/view`);

            profile.profileViews = viewResponse.data.profileViews;
          } catch {
            // The profile should still load if view tracking fails.
          }
        }

        if (active) setUser(profile);
      } catch {
        if (active) {
          setError("Unable to load developer profile");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProfile();

    return () => {
      active = false;
    };
  }, [username, viewerUsername, authLoading]);

  if (loading || authLoading) {
    return <p className="p-6">Loading profile...</p>;
  }

  if (error) return <p className="p-6">{error}</p>;
  if (!user) return null;

  const socialLinks = Object.entries(user.socialLinks ?? {}).filter(
    ([platform, url]) =>
      ["github", "linkedin", "twitter", "instagram"].includes(platform) &&
      /^https?:\/\//i.test(url || ""),
  );

  const professionalLinks = Object.entries(user.socialLinks ?? {}).filter(
    ([platform, url]) =>
      ["website", "portfolio", "resume"].includes(platform) && /^https?:\/\//i.test(url || ""),
  );

  return (
    <div className="directory max-w-3xl mx-auto p-6">
      <div className="profile-sheet">
        <div className="flex justify-between items-start">
          <div className="w-20 h-20 rounded-full bg-indigo-600 flex items-center justify-center text-3xl text-white">
            {user.name.charAt(0).toUpperCase()}
          </div>

          <p className="text-sm text-gray-500">{user.profileViews} unique profile views</p>
        </div>

        <h1 className="text-3xl font-bold mt-4">{user.name}</h1>

        <p>@{user.username}</p>
        <p className="mt-2">{user.location}</p>

        <CollaborationSummary value={user.collaboration} />

        <h2 className="text-xl font-semibold mt-6">About</h2>
        <p className="mt-2">{user.bio || "No bio added yet."}</p>

        <h2 className="text-xl font-semibold mt-6">Skills</h2>

        <div className="flex flex-wrap gap-2 mt-2">
          {user.skills?.map((skill, index) => (
            <span key={index} className="bg-indigo-900 text-indigo-100 px-3 py-1 rounded-full">
              {skill}
            </span>
          ))}
        </div>

        {socialLinks.length > 0 && (
          <>
            <h2 className="text-xl font-semibold mt-6">Social Links</h2>

            <div className="flex flex-wrap gap-4 mt-2">
              {socialLinks.map(([platform, url]) => (
                <a
                  key={platform}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 capitalize"
                >
                  {platform}
                </a>
              ))}
            </div>
          </>
        )}

        {professionalLinks.length > 0 && (
          <>
            <h2 className="text-xl font-semibold mt-6">Professional Links</h2>

            <div className="flex flex-wrap gap-3 mt-3">
              {professionalLinks.map(([platform, url]) => (
                <a
                  key={platform}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border border-indigo-600 text-indigo-600 px-4 py-2 rounded-lg capitalize"
                >
                  {platform === "resume" ? "View Resume" : platform}
                </a>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PublicProfile;
