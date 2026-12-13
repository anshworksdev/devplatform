import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../lib/api";

interface Developer {
  _id: string;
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

const Explore = () => {
  const [developers, setDevelopers] = useState<Developer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedSkill, setSelectedSkill] = useState("");

  useEffect(() => {
    const fetchDevelopers = async () => {
      try {
        const response = await api.get("/api/users");
        setDevelopers(response.data.developers);
      } catch {
        setError("Failed to fetch developers");
      } finally {
        setLoading(false);
      }
    };

    fetchDevelopers();
  }, []);

  const skillCounts = new Map<string, number>();

  developers.forEach((developer) => {
    const uniqueSkills = new Set(
      (developer.skills ?? []).map((skill) => skill.trim().toLowerCase()).filter(Boolean),
    );

    uniqueSkills.forEach((skill) => {
      skillCounts.set(skill, (skillCounts.get(skill) ?? 0) + 1);
    });
  });

  const trendingSkills = [...skillCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);

  const query = search.trim().toLowerCase();

  const filteredDevelopers = developers.filter((developer) => {
    const matchesSearch = [
      developer.name,
      developer.username,
      developer.bio,
      developer.location,
      ...(developer.skills ?? []),
    ].some((value) => value?.toLowerCase().includes(query));

    const matchesSkill =
      !selectedSkill ||
      developer.skills?.some((skill) => skill.trim().toLowerCase() === selectedSkill);

    return matchesSearch && matchesSkill;
  });

  if (loading) return <p>Loading developers...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Explore Developers</h1>

      <input
        type="text"
        placeholder="Search developers by name, skills or location..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full border rounded-lg px-4 py-3 mb-6"
      />

      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-3">Trending Skills</h2>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedSkill("")}
            className={`px-4 py-2 rounded-full border ${
              !selectedSkill ? "bg-cyan-600 text-white" : ""
            }`}
          >
            All
          </button>

          {trendingSkills.map(([skill, count]) => (
            <button
              key={skill}
              onClick={() => setSelectedSkill(selectedSkill === skill ? "" : skill)}
              className={`px-4 py-2 rounded-full border ${
                selectedSkill === skill ? "bg-cyan-600 text-white" : ""
              }`}
            >
              {skill} ({count})
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <p className="text-gray-500">{filteredDevelopers.length} developers found</p>

        {(search || selectedSkill) && (
          <button
            onClick={() => {
              setSearch("");
              setSelectedSkill("");
            }}
            className="text-cyan-600"
          >
            Clear filters
          </button>
        )}
      </div>

      {filteredDevelopers.length === 0 && <p>No developers found.</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDevelopers.map((developer) => (
          <div key={developer._id} className="border rounded-xl p-5 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-cyan-600 text-white flex items-center justify-center text-xl">
                {developer.name.charAt(0).toUpperCase()}
              </div>

              <div>
                <h2 className="text-xl font-bold">{developer.name}</h2>
                <p>@{developer.username}</p>
              </div>
            </div>

            <p>{developer.location}</p>
            <p>{developer.bio || "No bio added yet."}</p>

            <div className="flex flex-wrap gap-2">
              {developer.skills?.map((skill, index) => (
                <span
                  key={index}
                  className="bg-cyan-900 text-cyan-100 px-3 py-1 rounded-full text-sm"
                >
                  {skill}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              {Object.entries(developer.socialLinks ?? {})
                .filter(([, url]) => /^https?:\/\//i.test(url))
                .map(([platform, url]) => (
                  <a
                    key={platform}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyan-600 capitalize"
                  >
                    {platform}
                  </a>
                ))}
            </div>

            <Link
              to={`/profile/${encodeURIComponent(developer.username)}`}
              className="mt-auto bg-cyan-600 text-white text-center rounded-lg py-2"
            >
              View Profile
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Explore;
