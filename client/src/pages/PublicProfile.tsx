import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../lib/api";

interface PublicUser {
  name: string;
  username: string;
  bio?: string;
  location?: string;
  avatar?: string;
  skills?: string[];
  socialLinks?: {
    github?: string;
    linkedin?: string;
    twitter?: string;
    instagram?: string;
  };
}

const PublicProfile = () => {
  const { username } = useParams();

  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      setError("");
      setUser(null);

      try {
        const response = await api.get(`/api/users/${encodeURIComponent(username ?? "")}`);

        setUser(response.data.user);
      } catch {
        setError("Unable to load developer profile");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [username]);

  if (loading) return <p>Loading profile...</p>;
  if (error) return <p>{error}</p>;
  if (!user) return null;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="border rounded-xl p-6">
        <div className="w-20 h-20 rounded-full bg-cyan-600 flex items-center justify-center text-3xl text-white">
          {user.name.charAt(0).toUpperCase()}
        </div>

        <h1 className="text-3xl font-bold mt-4">{user.name}</h1>

        <p>@{user.username}</p>
        <p className="mt-2">{user.location}</p>
        <p className="mt-4">{user.bio}</p>

        <h2 className="text-xl font-semibold mt-6">Skills</h2>

        <div className="flex flex-wrap gap-2 mt-2">
          {user.skills?.map((skill, index) => (
            <span key={index} className="bg-cyan-900 text-cyan-100 px-3 py-1 rounded-full">
              {skill}
            </span>
          ))}
        </div>

        <h2 className="text-xl font-semibold mt-6">Social Links</h2>

        <div className="flex flex-wrap gap-4 mt-2">
          {Object.entries(user.socialLinks ?? {})
            .filter(([, url]) => /^https?:\/\//i.test(url))
            .map(([platform, url]) => (
              <a
                key={platform}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-500 capitalize"
              >
                {platform}
              </a>
            ))}
        </div>
      </div>
    </div>
  );
};

export default PublicProfile;
