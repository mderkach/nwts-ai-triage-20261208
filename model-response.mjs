const allowedTopics = new Set(["delivery", "pricing", "other"]);

export function parseSuggestion(output) {
  let suggestion;
  try {
    suggestion = JSON.parse(output);
  } catch {
    return null;
  }

  if (!allowedTopics.has(suggestion?.topic) ||
      typeof suggestion.draft !== "string" || !suggestion.draft.trim()) {
    return null;
  }

  return { topic: suggestion.topic, draft: suggestion.draft };
}
