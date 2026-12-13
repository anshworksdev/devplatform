import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../hooks/useAuth";
import CollaborationSummary from "../components/CollaborationSummary";
import ProfileLinks from "../components/ProfileLinks";
import ProfileFields from "../components/ProfileFields";
import { readProfile } from "../lib/profile";

const Profile = () => {
  const { user, updateProfile } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  if (!user) return null;

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await updateProfile(readProfile(new FormData(event.currentTarget)));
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

  return (
    <div className="directory max-w-4xl mx-auto p-6">
      <div className="profile-sheet">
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
              setError("");
              setIsEditing(!isEditing);
            }}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg"
          >
            {isEditing ? "Cancel" : "Edit Profile"}
          </button>
        </div>

        {isEditing && (
          <form className="space-y-4 mb-8" onSubmit={handleSave}>
            <ProfileFields user={user} saving={saving} />
            {error && <p className="text-red-500">{error}</p>}

            <button
              type="submit"
              disabled={saving}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        )}

        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-full bg-indigo-600 flex items-center justify-center text-3xl font-bold text-white">
            {user.name.charAt(0).toUpperCase()}
          </div>

          <div>
            <h1 className="text-3xl font-bold">{user.name}</h1>
            <p className="text-gray-400">@{user.username}</p>
            <p>{user.location || "Location not added"}</p>
          </div>
        </div>

        <CollaborationSummary value={user.collaboration} />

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
                  className="bg-indigo-500/10 text-indigo-600 px-3 py-1 rounded-full text-sm"
                >
                  {skill}
                </span>
              ))
            ) : (
              <p>No skills added yet.</p>
            )}
          </div>
        </div>

        <ProfileLinks links={user.socialLinks} showEmpty />
      </div>
    </div>
  );
};
export default Profile;
