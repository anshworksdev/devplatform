import { goals, levels, schedules, type Collaboration } from "../models/User";

export function applyPreferences(current: Collaboration, preferences: unknown): string | undefined {
  if (!preferences || typeof preferences !== "object" || Array.isArray(preferences)) {
    return "Invalid collaboration preferences";
  }

  const {
    goals: selectedGoals,
    available,
    experience,
    technologies,
    dailyAvailability,
    description,
  } = preferences as Record<string, unknown>;

  if (available !== undefined && typeof available !== "boolean") {
    return "Invalid collaboration status";
  }
  if (
    experience !== undefined &&
    (typeof experience !== "string" || !levels.includes(experience))
  ) {
    return "Invalid experience level";
  }
  if (
    dailyAvailability !== undefined &&
    (typeof dailyAvailability !== "string" || !schedules.includes(dailyAvailability))
  ) {
    return "Invalid daily availability";
  }
  if (description !== undefined && (typeof description !== "string" || description.length > 500)) {
    return "Use up to 500 characters for your collaboration description";
  }
  if (selectedGoals !== undefined) {
    if (
      !Array.isArray(selectedGoals) ||
      selectedGoals.length > goals.length ||
      !selectedGoals.every((goal) => goals.includes(goal))
    ) {
      return "Invalid collaboration goals";
    }
  }
  if (technologies !== undefined) {
    if (
      !Array.isArray(technologies) ||
      technologies.length > 20 ||
      !technologies.every((item) => typeof item === "string" && item.trim() && item.length <= 50)
    ) {
      return "Use up to 20 technologies of 1-50 characters each";
    }
    current.technologies = [...new Set<string>(technologies.map((item) => item.trim()))];
  }

  if (selectedGoals !== undefined) current.goals = [...new Set<string>(selectedGoals)];
  if (available !== undefined) current.available = available;
  if (experience !== undefined) current.experience = experience;
  if (dailyAvailability !== undefined) current.dailyAvailability = dailyAvailability;
  if (description !== undefined) current.description = description.trim();
}
