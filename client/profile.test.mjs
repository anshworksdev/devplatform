import assert from "node:assert/strict";
import test from "node:test";
import { readProfile } from "./src/lib/profile.ts";

test("profile edits preserve multiple goals and trim lists and links", () => {
  const form = new FormData();
  form.set("name", "  Sam ");
  form.set("available", "on");
  form.append("goals", "Study buddy");
  form.append("goals", "Hackathon teammate");
  form.set("skills", "React, , Node.js,");
  form.set("technologies", "  TypeScript, React ");
  form.set("github", " https://github.com/example ");
  const profile = readProfile(form);

  assert.equal(profile.name, "Sam");
  assert.deepEqual(profile.skills, ["React", "Node.js"]);
  assert.equal(profile.socialLinks.github, "https://github.com/example");
  assert.equal(profile.collaboration.available, true);
  assert.deepEqual(profile.collaboration.goals, ["Study buddy", "Hackathon teammate"]);
  assert.deepEqual(profile.collaboration.technologies, ["TypeScript", "React"]);
});

test("empty inputs explicitly clear saved preferences and social links", () => {
  const profile = readProfile(new FormData());
  assert.deepEqual(profile.collaboration, {
    available: false,
    goals: [],
    experience: "",
    dailyAvailability: "",
    technologies: [],
    description: "",
  });
  assert.deepEqual(profile.skills, []);
  assert.equal(profile.socialLinks.resume, "");
  assert.equal(profile.socialLinks.github, "");
});
