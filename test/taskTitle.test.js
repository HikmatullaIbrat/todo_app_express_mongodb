const test = require("node:test");
const assert = require("node:assert/strict");
const { validateTaskTitle } = require("../src/utils/taskTitle");

test("accepts task titles with 13 words or fewer", () => {
  const result = validateTaskTitle("Prepare the final launch checklist for the team");
  assert.equal(result.isValid, true);
  assert.equal(result.message, "");
});

test("rejects task titles with more than 13 words", () => {
  const result = validateTaskTitle(
    "Prepare the final launch checklist for the team before the client review starts today"
  );
  assert.equal(result.isValid, false);
  assert.match(result.message, /13 words/i);
});
