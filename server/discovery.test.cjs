const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");
const jwt = require("jsonwebtoken");
const { once } = require("node:events");
const router = require("./dist/routes/discoveryRoutes").default;
const User = require("./dist/models/User").default;
const Swipe = require("./dist/models/Swipe").default;

test("authenticated discovery filters and decisions", async t => {
  const me = "a".repeat(24);
  const target = "b".repeat(24);
  const seen = "c".repeat(24);
  const app = express();
  app.use(express.json(), router);
  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  const url = "http://127.0.0.1:" + server.address().port + "/";
  process.env.JWT_SECRET = "discovery-test-only";
  const headers = {
    Authorization: "Bearer " + jwt.sign({ userId: me }, process.env.JWT_SECRET),
    "Content-Type": "application/json",
  };
  const post = (id, decision) => fetch(url + id, {
    method: "POST", headers, body: JSON.stringify({ decision }),
  });

  assert.equal((await fetch(url)).status, 401);
  assert.equal((await fetch(url + "?goal=invalid", { headers })).status, 400);
  const distinct = t.mock.method(Swipe, "distinct", async () => [seen]);
  const lookup = t.mock.method(User, "findOne", () => ({
    sort: () => ({ select: async () => null }),
  }));
  const params = new URLSearchParams({
    skill: "C++", goal: "Hackathon teammate", experience: "Beginner",
  });
  const response = await fetch(url + "?" + params, { headers });
  assert.deepEqual(await response.json(), { developer: null });
  assert.deepEqual(distinct.mock.calls[0].arguments, ["to", { from: me }]);
  const [filter] = lookup.mock.calls[0].arguments;
  assert.deepEqual(filter._id.$nin, [me, seen]);
  assert.equal(filter["collaboration.available"], true);
  assert.equal(filter["collaboration.goals"], "Hackathon teammate");
  assert.equal(filter["collaboration.experience"], "Beginner");
  assert.match("c++", filter.skills);
  assert.doesNotMatch("C", filter.skills);

  t.mock.method(User, "exists", async query =>
    query._id === target && query["collaboration.available"] === true);
  t.mock.method(Swipe, "exists", async () => null);
  const create = t.mock.method(Swipe, "create", async () => ({}));
  assert.equal((await post(me, "pass")).status, 400);
  assert.equal((await post(target, "invalid")).status, 400);
  assert.equal((await post(seen, "pass")).status, 404);
  assert.equal(create.mock.callCount(), 0);
  for (const decision of ["pass", "interested"]) {
    assert.equal((await post(target, decision)).status, 201);
    assert.deepEqual(create.mock.calls.at(-1).arguments[0], { from: me, to: target, decision });
  }
  assert.ok(Swipe.schema.indexes().some(([keys, options]) =>
    keys.from === 1 && keys.to === 1 && options.unique));
  create.mock.mockImplementation(() => { throw Object.assign(new Error(), { code: 11000 }); });
  assert.equal((await post(target, "pass")).status, 409);
});
