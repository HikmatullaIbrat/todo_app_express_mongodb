const MAX_WORD_COUNT = 13;

function validateTaskTitle(title) {
  const trimmed = (title || "").trim();

  if (!trimmed) {
    return { isValid: false, message: "Title is required." };
  }

  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;

  if (wordCount > MAX_WORD_COUNT) {
    return {
      isValid: false,
      message: `Title must be ${MAX_WORD_COUNT} words or fewer.`,
    };
  }

  return { isValid: true, message: "" };
}

module.exports = {
  MAX_WORD_COUNT,
  validateTaskTitle,
};
