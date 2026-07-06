const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const {
  createAvatarFilename,
  isValidAvatarFile,
  deleteAvatarFile,
} = require("../src/utils/avatarUpload");

test("createAvatarFilename generates a safe user-scoped filename", () => {
  const filename = createAvatarFilename("user123", "My Avatar.PNG");

  assert.match(filename, /^user123-\d+\.png$/);
});

test("isValidAvatarFile accepts supported image types and rejects unsupported ones", () => {
  assert.equal(
    isValidAvatarFile({ originalname: "avatar.jpg", mimetype: "image/jpeg" }),
    true
  );
  assert.equal(
    isValidAvatarFile({ originalname: "avatar.webp", mimetype: "image/webp" }),
    true
  );
  assert.equal(
    isValidAvatarFile({ originalname: "avatar.gif", mimetype: "image/gif" }),
    false
  );
});

test("deleteAvatarFile removes an existing file without throwing", async () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "avatar-upload-"));
  const tempFile = path.join(tempDir, "avatar.jpg");
  fs.writeFileSync(tempFile, "test");

  await assert.doesNotReject(() => deleteAvatarFile(tempFile));
  assert.equal(fs.existsSync(tempFile), false);
});
