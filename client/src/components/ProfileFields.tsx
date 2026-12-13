import type { User } from "../context/AuthContext";
import { goals, levels } from "../lib/collaboration";
import { linkFields } from "../lib/profile";

const schedules = ["", "Under 1 hour", "1-2 hours", "2-4 hours", "4+ hours", "Flexible"];

export default function ProfileFields({ user, saving }: { user: User; saving: boolean }) {
  const preferences = user.collaboration;
  const fieldStyle = "w-full border rounded-lg p-3 bg-transparent";
  return (
    <>
      <label className="block">
        Name
        <input className={fieldStyle} name="name" defaultValue={user.name} required />
      </label>
      <label className="block">
        Bio
        <textarea
          className={fieldStyle}
          name="bio"
          defaultValue={user.bio}
          maxLength={500}
          rows={4}
        />
      </label>
      <label className="block">
        Location
        <input className={fieldStyle} name="location" defaultValue={user.location} />
      </label>
      <label className="block">
        Skills (comma-separated)
        <input className={fieldStyle} name="skills" defaultValue={user.skills?.join(", ")} />
      </label>
      {linkFields.map((key) => (
        <label className="block capitalize" key={key}>
          {key === "resume" ? "Resume URL (public link)" : key}
          <input
            className={fieldStyle}
            type="url"
            name={key}
            defaultValue={user.socialLinks?.[key]}
            placeholder="https://..."
          />
        </label>
      ))}
      <fieldset disabled={saving} className="min-w-0 space-y-4 rounded-lg border p-4">
        <legend className="px-2 text-lg font-semibold">Collaboration preferences</legend>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="available" defaultChecked={preferences?.available} />
          Available for collaboration
        </label>
        <p className="text-sm">These details appear on your public profile only while available.</p>
        <fieldset>
          <legend className="mb-2 font-medium">Goals</legend>
          <div className="flex flex-wrap gap-4">
            {goals.map((goal) => (
              <label key={goal} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="goals"
                  value={goal}
                  defaultChecked={preferences?.goals.includes(goal)}
                />
                {goal}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-4 sm:grid-cols-2">
          {(["experience", "dailyAvailability"] as const).map((field) => (
            <label key={field}>
              {field === "experience" ? "Experience level" : "Daily availability"}
              <select
                className="mt-1 w-full rounded-lg border bg-transparent p-3"
                name={field}
                defaultValue={preferences?.[field]}
              >
                {(field === "experience" ? levels : schedules).map((value) => (
                  <option className="bg-white text-black" key={value} value={value}>
                    {value || "Unspecified"}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <label className="block">
          Preferred technologies (comma-separated)
          <input
            className="mt-1 w-full rounded-lg border p-3"
            placeholder="React, Python"
            name="technologies"
            defaultValue={preferences?.technologies.join(", ")}
          />
        </label>
        <label className="block">
          What would you like to build or learn together?
          <textarea
            className="mt-1 w-full rounded-lg border p-3"
            rows={3}
            maxLength={500}
            name="description"
            defaultValue={preferences?.description}
          />
        </label>
      </fieldset>
    </>
  );
}
