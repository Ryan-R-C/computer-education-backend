// Controller tests without a database: model statics are stubbed per test, so these
// check status codes, messages and the queries the controllers build.
import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

mongoose.set("strictQuery", true);

const { default: Task } = await import("../src/models/Task.js");
const { default: UserScore } = await import("../src/models/UserScore.js");
const { default: Option } = await import("../src/models/Option.js");
const { default: TaskController } = await import("../src/controllers/tasksController.js");
const { default: UserScoreController } = await import("../src/controllers/userScoresController.js");
const { default: OptionController } = await import("../src/controllers/optionsController.js");

const restores = [];
function stub(obj, key, impl) {
  const original = obj[key];
  obj[key] = impl;
  restores.push(() => { obj[key] = original; });
}
afterEach(() => { while (restores.length) restores.pop()(); });

function fakeRes() {
  return {
    statusCode: undefined,
    body: undefined,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
    send(body) { this.body = body; return this; },
  };
}

// A chainable, awaitable stand-in for a Mongoose query.
function fakeQuery(result, calls = {}) {
  const q = {
    populate(arg) { calls.populate = arg; return q; },
    then(resolve, reject) {
      return (result instanceof Error ? Promise.reject(result) : Promise.resolve(result)).then(resolve, reject);
    },
  };
  return q;
}

test("list returns 200 with the documents and forwards the query string as filter", async () => {
  const calls = {};
  stub(Task, "find", (filter) => { calls.filter = filter; return fakeQuery([{ title: "a" }], calls); });
  const res = fakeRes();
  await TaskController.listTasks({ query: { title: "a" } }, res);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, [{ title: "a" }]);
  assert.deepEqual(calls.filter, { title: "a" });
  assert.equal(calls.populate.path, "subTasks");
});

test("list returns 500 with the error message when the query fails", async () => {
  stub(Option, "find", () => fakeQuery(new Error("boom")));
  const res = fakeRes();
  await OptionController.listOptions({ query: {} }, res);
  assert.equal(res.statusCode, 500);
  assert.deepEqual(res.body, { message: "boom" });
});

test("get by id keeps the 400 'Id not not localized' contract on errors", async () => {
  stub(Task, "findById", () => fakeQuery(new Error("Cast to ObjectId failed")));
  const res = fakeRes();
  await TaskController.listTaskById({ params: { id: "x" } }, res);
  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.body, { message: "Cast to ObjectId failed - Id not not localized." });
});

test("get by id returns 200 with null when nothing matches, as before", async () => {
  stub(Option, "findById", () => fakeQuery(null));
  const res = fakeRes();
  await OptionController.listOptionById({ params: { id: new mongoose.Types.ObjectId().toString() } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body, null);
});

test("create returns 201 with the saved document", async () => {
  stub(Option.prototype, "save", async function () { return this; });
  const res = fakeRes();
  await OptionController.createOption({ body: { title: "t", isCorrect: true } }, res);
  assert.equal(res.statusCode, 201);
  assert.equal(res.body.title, "t");
  assert.ok(res.body._id);
});

test("create returns 500 with the validation message when required fields are missing", async () => {
  // save() runs validation before touching the database, so no stub is needed.
  const res = fakeRes();
  await OptionController.createOption({ body: {} }, res);
  assert.equal(res.statusCode, 500);
  assert.match(res.body.message, /validation failed/);
  assert.match(res.body.message, / - faild to create option\.$/);
});

test("update and delete return their success messages", async () => {
  const calls = {};
  stub(Task, "findByIdAndUpdate", (id, update) => { calls.update = [id, update]; return fakeQuery({}); });
  stub(Task, "findByIdAndDelete", (id) => { calls.delete = id; return fakeQuery({}); });
  const up = fakeRes();
  await TaskController.updateTask({ params: { id: "1" }, body: { title: "n" } }, up);
  assert.equal(up.statusCode, 200);
  assert.deepEqual(up.body, { message: "Task updated successfully" });
  assert.deepEqual(calls.update, ["1", { $set: { title: "n" } }]);
  const del = fakeRes();
  await TaskController.deleteTask({ params: { id: "1" } }, del);
  assert.deepEqual(del.body, { message: "Task deleted successfully" });
  assert.equal(calls.delete, "1");
});

test("listByUserScore builds the $lookup with a real ObjectId", async () => {
  const calls = {};
  stub(Task, "aggregate", (pipeline) => { calls.pipeline = pipeline; return fakeQuery([]); });
  const id = new mongoose.Types.ObjectId().toString();
  const res = fakeRes();
  await TaskController.listByUserScore({ params: { id } }, res);
  assert.equal(res.statusCode, 200);
  const match = calls.pipeline[0].$lookup.pipeline[0].$match.user;
  assert.ok(match instanceof mongoose.Types.ObjectId);
  assert.equal(match.toString(), id);
  assert.equal(calls.pipeline[0].$lookup.from, UserScore.collection.name);
});

test("listByUserScore answers 400 for an invalid id instead of crashing", async () => {
  const origError = console.error;
  console.error = () => {};
  try {
    const res = fakeRes();
    await TaskController.listByUserScore({ params: { id: "not-an-id" } }, res);
    assert.equal(res.statusCode, 400);
    assert.match(res.body.message, / - Id not not localized\.$/);
  } finally {
    console.error = origError;
  }
});

test("createOrUpdateUser upserts and increments level", async () => {
  const calls = {};
  stub(UserScore, "findOneAndUpdate", (filter, update, options) => { calls.args = [filter, update, options]; return fakeQuery({}); });
  const res = fakeRes();
  await UserScoreController.createOrUpdateUser({ body: { _id: "x", user: "u", task: "t", hits: 2, misses: 1 } }, res);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(calls.args, [
    { user: "u", task: "t" },
    { $set: { user: "u", task: "t" }, $inc: { hits: 2, misses: 1, level: 1 } },
    { upsert: true },
  ]);
});

test("strictQuery keeps stripping filter fields that are not in the schema", () => {
  const filter = Task.find({ title: "a", notInSchema: 1 }).cast(Task);
  assert.deepEqual(Object.keys(filter), ["title"]);
});
