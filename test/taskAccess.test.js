const test = require("node:test");
const assert = require("node:assert/strict");

const {
  getAuthenticatedUserId,
  isAdminRole,
} = require("../src/utils/taskAccess");

test("getAuthenticatedUserId returns the authenticated user id from _id or id", () => {
  assert.equal(getAuthenticatedUserId({ _id: "task-creator" }), "task-creator");
  assert.equal(getAuthenticatedUserId({ id: "task-creator-alt" }), "task-creator-alt");
  assert.equal(getAuthenticatedUserId({}), null);
});

test("isAdminRole recognizes admin and superadmin", () => {
  assert.equal(isAdminRole("admin"), true);
  assert.equal(isAdminRole("superadmin"), true);
  assert.equal(isAdminRole("employee"), false);
});
