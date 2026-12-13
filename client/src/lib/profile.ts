import type { ProfileUpdate } from "../context/AuthContext";

export const socialFields = ["github", "linkedin", "twitter", "instagram"] as const;
export const professionalFields = ["website", "portfolio", "resume"] as const;
export const linkFields = [...socialFields, ...professionalFields];

export function readProfile(form: FormData): ProfileUpdate {
  const text = (key: string) => String(form.get(key) ?? "").trim();
  const list = (key: string) =>
    text(key)
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

  return {
    name: text("name"),
    bio: text("bio"),
    location: text("location"),
    skills: list("skills"),
    socialLinks: Object.fromEntries(linkFields.map((key) => [key, text(key)])),
    collaboration: {
      available: form.has("available"),
      goals: form.getAll("goals").map(String),
      experience: text("experience"),
      dailyAvailability: text("dailyAvailability"),
      technologies: list("technologies"),
      description: text("description"),
    },
  };
}
