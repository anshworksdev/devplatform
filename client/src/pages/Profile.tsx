import { useState } from "react";
import { useAuth } from "../hooks/useAuth";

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
        },
      });

      setIsEditing(false);
    } catch {
      setError("Failed to update profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="border border-gray-700 rounded-xl p-6">
        <div className="flex justify-end mb-4">
          <button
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
                  {field === "skills" ? "Skills (comma-separated)" : field}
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
                    type="text"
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
            {Object.entries(user.socialLinks || {})
              .filter(([, url]) => /^https?:\/\//i.test(url || ""))
              .map(([platform, url]) => (
                <a
                  key={platform}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-400 capitalize hover:underline"
                >
                  {platform}
                </a>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
