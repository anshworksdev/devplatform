import { useState } from "react";
import axios from "axios";
import { useAuth } from "../hooks/useAuth";

const linkFields = ["github", "linkedin", "twitter", "instagram", "website", "portfolio", "resume"];

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);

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

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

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

    setError("");
    setIsEditing(true);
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
          ? error.response?.data?.message || "Failed to update profile."
          : "Failed to update profile.",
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
        <div className="flex justify-end mb-4">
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
            className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg"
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
                    className="w-full border border-gray-700 rounded-lg p-3 bg-transparent"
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
                    className="w-full border border-gray-700 rounded-lg p-3 bg-transparent"
                  />
                )}
              </div>
            ))}

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <button
              type="submit"
              disabled={saving}
              className="bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg"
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

            <p className="text-gray-400">{user.location || "Location not added"}</p>
          </div>
        </div>

        <div className="mt-6">
          <h2 className="text-xl font-semibold">About</h2>

          <p className="text-gray-400 mt-2">{user.bio || "No bio added yet."}</p>
        </div>

        <div className="mt-6">
          <h2 className="text-xl font-semibold">Skills</h2>

          <div className="flex flex-wrap gap-2 mt-3">
            {user.skills?.length ? (
              user.skills.map((skill, index) => (
                <span
                  key={index}
                  className="bg-cyan-500/10 text-cyan-400 px-3 py-1 rounded-full text-sm"
                >
                  {skill}
                </span>
              ))
            ) : (
              <p className="text-gray-400">No skills added yet.</p>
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
                  className="text-cyan-400 capitalize hover:underline"
                >
                  {platform}
                </a>
              ))
            ) : (
              <p className="text-gray-400">No social links added.</p>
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
                  className="border border-cyan-600 text-cyan-500 px-4 py-2 rounded-lg capitalize hover:bg-cyan-500/10"
                >
                  {platform === "resume" ? "View Resume" : platform}
                </a>
              ))
            ) : (
              <p className="text-gray-400">No professional links added.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
