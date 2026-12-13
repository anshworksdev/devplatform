const test = require("node:test");
const assert = require("node:assert/strict");
const User = require("./dist/models/User").default;
const Swipe = require("./dist/models/Swipe").default;
const Match = require("./dist/models/Match").default;
const { decide } = require("./dist/controllers/discoveryController");
const { listMatches, unmatch } = require("./dist/controllers/matchController");

test("mutual interest creates one shared match and only participants can close it", async t => {
  const a = "a".repeat(24);
  const b = "b".repeat(24);
  const other = "c".repeat(24);
  const id = "d".repeat(24);
  const likes = [];
  let record;
  const res = {
    status(code) { this.code = code; return this; },
    set() { return this; },
    sendStatus(code) { return code; },
    json(data) { return data; },
  };
  const like = (from, to) => decide({
    userId: from, params: { id: to }, body: { decision: "interested" },
  }, res);
  const list = userId => listMatches({ userId }, res);
  const remove = userId => unmatch({ userId, params: { id } }, res);
  t.mock.method(User, "exists", async () => true);
  t.mock.method(Swipe, "create", async swipe => likes.push(swipe));
  t.mock.method(Swipe, "exists", async query =>
    likes.some(item => item.from === query.from && item.to === query.to &&
      item.decision === query.decision));
  t.mock.method(Match, "findOneAndUpdate", async (pair, update, options) => {
    assert.deepEqual(pair, { first: a, second: b });
    assert.deepEqual(update, { $setOnInsert: pair });
    assert.ok(options.upsert);
    record ??= { ...pair, _id: id, active: true };
    return record;
  });
  const member = query => record && query.$or.some(part =>
    part.first === a || part.second === b);
  t.mock.method(Match, "find", query => ({
    sort: async () => member(query) ? [record] : [],
  }));
  t.mock.method(Swipe, "distinct", async (field, query) =>
    likes.filter(item => field === "to"
      ? item.from === query.from && !query.to.$nin.includes(item.to)
      : item.to === query.to && query.from.$in.includes(item.from)
    ).map(item => item[field]));
  t.mock.method(User, "find", query => ({
    select: async () => query._id.$in.map(_id => ({ _id })),
  }));
  t.mock.method(Match, "updateOne", async (query, update) => {
    if (!member(query) || query._id !== id || query.active !== record.active) {
      return { modifiedCount: 0 };
    }
    Object.assign(record, update.$set);
    return { modifiedCount: 1 };
  });

  assert.equal((await like(a, b)).matched, false);
  assert.deepEqual((await list(a)).matches, []);
  assert.equal((await like(b, a)).matched, true);
  assert.deepEqual((await list(a)).matches, [{ id, developer: { _id: b } }]);
  assert.deepEqual((await list(b)).matches, [{ id, developer: { _id: a } }]);
  assert.deepEqual((await list(other)).matches, []);
  assert.equal(await remove(other), 404);
  assert.equal(await remove(b), 204);
  assert.deepEqual((await list(a)).matches, []);
  assert.deepEqual((await list(b)).matches, []);
  assert.equal(await remove(a), 404);

  // Simulate two Phase 3 likes without a stored match.
  record = undefined;
  assert.equal((await list(a)).matches.length, 1);
  assert.equal((await list(b)).matches.length, 1);
});
