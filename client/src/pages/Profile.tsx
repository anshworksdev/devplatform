import { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../hooks/useAuth";

const linkFields = ["github", "linkedin", "twitter", "instagram", "website", "portfolio", "resume"];

const opportunityTypes = ["Full-time", "Internship", "Freelance", "Collaboration"];

const Profile = () => {
  const { user, updateProfile } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [openToWork, setOpenToWork] = useState(false);
  const [opportunities, setOpportunities] = useState<string[]>([]);

  const [formData, setFormData] = useState({
    name: "",
    bio: "",
    location: "",
    skills: "",
    github: "",
    linkedin: "",
    twitter: "",
    instagram: "",
    website: "",
    portfolio: "",
    resume: "",
  });

  if (!user) return null;

  const handleEdit = () => {
    setFormData({
      name: user.name,
      bio: user.bio || "",
      location: user.location || "",
      skills: user.skills?.join(", ") || "",
      github: user.socialLinks?.github || "",
      linkedin: user.socialLinks?.linkedin || "",
      twitter: user.socialLinks?.twitter || "",
      instagram: user.socialLinks?.instagram || "",
      website: user.socialLinks?.website || "",
      portfolio: user.socialLinks?.portfolio || "",
      resume: user.socialLinks?.resume || "",
    });

    setOpenToWork(user.openToWork ?? false);
    setOpportunities(user.opportunities ?? []);
    setError("");
    setIsEditing(true);
  };

  const toggleOpportunity = (opportunity: string) => {
    setOpportunities((previous) =>
      previous.includes(opportunity)
        ? previous.filter((item) => item !== opportunity)
        : [...previous, opportunity],
    );
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");

    try {
      await updateProfile({
        name: formData.name.trim(),
        bio: formData.bio.trim(),
        location: formData.location.trim(),

        skills: formData.skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),

        openToWork,
        opportunities,

        socialLinks: {
          github: formData.github.trim(),
          linkedin: formData.linkedin.trim(),
          twitter: formData.twitter.trim(),
          instagram: formData.instagram.trim(),
          website: formData.website.trim(),
          portfolio: formData.portfolio.trim(),
          resume: formData.resume.trim(),
        },
      });

      setIsEditing(false);
    } catch (error) {
      setError(
        axios.isAxiosError(error)
          ? error.response?.data?.message || "Failed to update profile"
          : "Failed to update profile",
      );
    } finally {
      setSaving(false);
    }
  };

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
    <div className="max-w-4xl mx-auto p-6">
      <div className="border border-gray-700 rounded-xl p-6">
        <div className="flex flex-wrap justify-end gap-3 mb-4">
          <Link
            to={`/profile/${encodeURIComponent(user.username)}`}
            className="border rounded-lg px-4 py-2"
          >
            View Public Profile
          </Link>

          <button
            disabled={saving}
            onClick={() => {
              if (isEditing) {
                setIsEditing(false);
                setError("");
              } else {
                handleEdit();
              }
            }}
            className="bg-cyan-600 text-white px-4 py-2 rounded-lg"
          >
            {isEditing ? "Cancel" : "Edit Profile"}
          </button>
        </div>

        {isEditing && (
          <form
            className="space-y-4 mb-8"
            onSubmit={(e) => {
              e.preventDefault();
              handleSave();
            }}
          >
            {Object.entries(formData).map(([field, value]) => (
              <div key={field}>
                <label htmlFor={field} className="block mb-1 capitalize font-medium">
                  {field === "skills"
                    ? "Skills (comma-separated)"
                    : field === "resume"
                      ? "Resume URL (public link)"
                      : field}
                </label>

                {field === "bio" ? (
                  <textarea
                    id={field}
                    value={value}
                    maxLength={500}
                    rows={4}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        [field]: e.target.value,
                      })
                    }
                    className="w-full border rounded-lg p-3 bg-transparent"
                  />
                ) : (
                  <input
                    id={field}
                    type={linkFields.includes(field) ? "url" : "text"}
                    placeholder={linkFields.includes(field) ? "https://..." : undefined}
                    value={value}
                    required={field === "name"}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        [field]: e.target.value,
                      })
                    }
                    className="w-full border rounded-lg p-3 bg-transparent"
                  />
                )}
              </div>
            ))}

            <div className="border rounded-lg p-4">
              <h2 className="text-lg font-semibold mb-3">Availability</h2>

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={openToWork}
                  onChange={(e) => setOpenToWork(e.target.checked)}
                />
                Open to opportunities
              </label>

              {openToWork && (
                <div className="flex flex-wrap gap-4 mt-4">
                  {opportunityTypes.map((opportunity) => (
                    <label key={opportunity} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={opportunities.includes(opportunity)}
                        onChange={() => toggleOpportunity(opportunity)}
                      />
                      {opportunity}
                    </label>
                  ))}
                </div>
              )}
            </div>

            {error && <p className="text-red-500">{error}</p>}

            <button
              type="submit"
              disabled={saving}
              className="bg-cyan-600 text-white px-4 py-2 rounded-lg disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        )}

        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-full bg-cyan-600 flex items-center justify-center text-3xl font-bold text-white">
            {user.name.charAt(0).toUpperCase()}
          </div>

          <div>
            <h1 className="text-3xl font-bold">{user.name}</h1>
            <p className="text-gray-400">@{user.username}</p>
            <p>{user.location || "Location not added"}</p>

            {user.openToWork && (
              <span className="inline-block mt-2 bg-green-500/10 text-green-600 px-3 py-1 rounded-full text-sm">
                Open to work
              </span>
            )}
          </div>
        </div>

        {user.openToWork && (
          <div className="mt-6">
            <h2 className="text-xl font-semibold">Open to opportunities</h2>

            <div className="flex flex-wrap gap-2 mt-3">
              {user.opportunities?.map((item) => (
                <span key={item} className="border rounded-full px-3 py-1 text-sm">
                  {item}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6">
          <h2 className="text-xl font-semibold">About</h2>
          <p className="mt-2">{user.bio || "No bio added yet."}</p>
        </div>

        <div className="mt-6">
          <h2 className="text-xl font-semibold">Skills</h2>

          <div className="flex flex-wrap gap-2 mt-3">
            {user.skills?.length ? (
              user.skills.map((skill, index) => (
                <span
                  key={index}
                  className="bg-cyan-500/10 text-cyan-600 px-3 py-1 rounded-full text-sm"
                >
                  {skill}
                </span>
              ))
            ) : (
              <p>No skills added yet.</p>
            )}
          </div>
        </div>

        <div className="mt-6">
          <h2 className="text-xl font-semibold">Social Links</h2>

          <div className="flex flex-wrap gap-4 mt-3">
            {socialLinks.length ? (
              socialLinks.map(([platform, url]) => (
                <a
                  key={platform}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-600 capitalize hover:underline"
                >
                  {platform}
                </a>
              ))
            ) : (
              <p>No social links added.</p>
            )}
          </div>
        </div>

        <div className="mt-6">
          <h2 className="text-xl font-semibold">Professional Links</h2>

          <div className="flex flex-wrap gap-3 mt-3">
            {professionalLinks.length ? (
              professionalLinks.map(([platform, url]) => (
                <a
                  key={platform}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border border-cyan-600 text-cyan-600 px-4 py-2 rounded-lg capitalize"
                >
                  {platform === "resume" ? "View Resume" : platform}
                </a>
              ))
            ) : (
              <p>No professional links added.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
