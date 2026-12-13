const test = require("node:test");
const assert = require("node:assert/strict");
const User = require("./dist/models/User").default;
const ProfileView = require("./dist/models/ProfileView").default;
const { updateProfile, getPublicProfile } = require("./dist/controllers/userController");

test("collaboration preferences require opt-in and survive pausing", async t => {
  const user = User.hydrate({ name: "Dev", username: "dev", password: "test-fixture" });
  assert.equal(user.collaboration.available, false);
  t.mock.method(User, "findById", () => ({ select: async () => user }));
  t.mock.method(User, "findOne", () => ({ select: async () => user }));
  t.mock.method(ProfileView, "countDocuments", async () => 0);
  const save = t.mock.method(user, "save", async () => user.validate());
  const res = {
    status(code) { this.code = code; return this; },
    json(data) { return JSON.parse(JSON.stringify(data)); },
  };
  const patch = collaboration => updateProfile({ body: { collaboration } }, res);
  const profile = () => getPublicProfile({ params: { username: "dev" } }, res);

  for (const invalid of [
    { available: "true" }, { goals: ["Unknown"] }, { experience: "Expert" },
    { dailyAvailability: 3 }, { technologies: [null] }, { description: "x".repeat(501) },
  ]) {
    await patch(invalid);
    assert.equal(res.code, 400);
  }
  assert.equal(save.mock.callCount(), 0);

  await patch({
    available: true, goals: ["Study buddy", "Hackathon teammate"], technologies: [" React ", "React"],
    experience: "Beginner", dailyAvailability: "Flexible", description: " Learn together ",
  });
  assert.equal(res.code, 200);
  const visible = (await profile()).user.collaboration;
  assert.deepEqual(visible.goals, ["Study buddy", "Hackathon teammate"]);
  assert.deepEqual(visible.technologies, ["React"]);
  assert.equal(visible.description, "Learn together");

  await patch({ available: false });
  assert.equal((await profile()).user.collaboration, undefined);
  assert.equal(user.collaboration.description, visible.description);
});
