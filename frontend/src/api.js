const API_URL = import.meta.env.VITE_API_URL || "/api";

const parseResponse = async (response) => {
  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : null;

  if (!response.ok) {
    throw new Error(payload?.message || "The request could not be completed");
  }

  return payload;
};

export const submitRecipe = async (recipeData) => {
  const response = await fetch(`${API_URL}/recipes`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(recipeData),
  });

  return parseResponse(response);
};

export const getRecipes = async (filters = {}) => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });

  const query = params.toString();
  const response = await fetch(`${API_URL}/recipes${query ? `?${query}` : ""}`);
  return parseResponse(response);
};

export const voteOnRecipe = async (recipeId, vote, voterId) => {
  const response = await fetch(`${API_URL}/recipes/${recipeId}/vote`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Voter-Id": voterId,
    },
    body: JSON.stringify({ vote, voterId }),
  });

  return parseResponse(response);
};
