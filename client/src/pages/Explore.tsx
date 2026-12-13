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
  openToWork?: boolean;
  opportunities?: string[];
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

interface TrendingSkill {
  skill: string;
  count: number;
}

const Explore = () => {
  const [developers, setDevelopers] = useState<Developer[]>([]);
  const [trendingSkills, setTrendingSkills] = useState<TrendingSkill[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedSkill, setSelectedSkill] = useState("");
  const [openToWork, setOpenToWork] = useState(false);
  const [opportunity, setOpportunity] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const fetchTrendingSkills = async () => {
      try {
        const response = await api.get("/api/users/trending-skills", { signal: controller.signal });

        setTrendingSkills(response.data.skills);
      } catch {
        // Developer discovery can work without trending skills.
      }
    };

    fetchTrendingSkills();

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");

    const timer = setTimeout(async () => {
      try {
        const response = await api.get("/api/users", {
          params: {
            search: search.trim(),
            skill: selectedSkill,
            openToWork,
            opportunity,
            page,
          },
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        setDevelopers(response.data.developers);
        setTotal(response.data.total);
        setTotalPages(response.data.totalPages);

        if (response.data.page !== page) {
          setPage(response.data.page);
        }
      } catch {
        if (!controller.signal.aborted) {
          setError("Failed to fetch developers");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, selectedSkill, openToWork, opportunity, page]);

  const clearFilters = () => {
    setSearch("");
    setSelectedSkill("");
    setOpenToWork(false);
    setOpportunity("");
    setPage(1);
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Explore Developers</h1>

      <input
        type="text"
        placeholder="Search developers by name, skills or location..."
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        className="w-full border rounded-lg px-4 py-3 mb-6"
      />

      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-3">Trending Skills</h2>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              setSelectedSkill("");
              setPage(1);
            }}
            className={`px-4 py-2 rounded-full border ${
              !selectedSkill ? "bg-cyan-600 text-white" : ""
            }`}
          >
            All
          </button>

          {trendingSkills.map(({ skill, count }) => (
            <button
              key={skill}
              onClick={() => {
                setSelectedSkill(selectedSkill === skill ? "" : skill);
                setPage(1);
              }}
              className={`px-4 py-2 rounded-full border ${
                selectedSkill === skill ? "bg-cyan-600 text-white" : ""
              }`}
            >
              {skill} ({count})
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 mb-6">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={openToWork}
            onChange={(e) => {
              setOpenToWork(e.target.checked);

              if (!e.target.checked) {
                setOpportunity("");
              }

              setPage(1);
            }}
          />
          Open to work
        </label>

        <select
          value={opportunity}
          onChange={(e) => {
            setOpportunity(e.target.value);

            if (e.target.value) {
              setOpenToWork(true);
            }

            setPage(1);
          }}
          className="border rounded-lg px-3 py-2"
        >
          <option value="">All opportunities</option>
          <option value="Full-time">Full-time</option>
          <option value="Internship">Internship</option>
          <option value="Freelance">Freelance</option>
          <option value="Collaboration">Collaboration</option>
        </select>

        {(search || selectedSkill || openToWork || opportunity) && (
          <button onClick={clearFilters} className="text-cyan-600">
            Clear filters
          </button>
        )}
      </div>

      {loading ? (
        <p>Loading developers...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : (
        <>
          <p className="text-gray-500 mb-4">{total} developers found</p>

          {developers.length === 0 && <p>No developers found.</p>}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {developers.map((developer) => (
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

                {developer.openToWork && (
                  <div>
                    <span className="bg-green-500/10 text-green-600 px-3 py-1 rounded-full text-sm">
                      Open to work
                    </span>

                    <p className="text-sm mt-2">{developer.opportunities?.join(" · ")}</p>
                  </div>
                )}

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
                    .filter(([, url]) => /^https?:\/\//i.test(url || ""))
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

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 mt-8">
              <button
                disabled={page === 1}
                onClick={() => setPage((previous) => previous - 1)}
                className="border rounded-lg px-4 py-2 disabled:opacity-40"
              >
                Previous
              </button>

              <span>
                Page {page} of {totalPages}
              </span>

              <button
                disabled={page >= totalPages}
                onClick={() => setPage((previous) => previous + 1)}
                className="border rounded-lg px-4 py-2 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Explore;
