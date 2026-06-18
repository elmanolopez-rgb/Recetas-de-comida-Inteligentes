const BASE = import.meta.env.VITE_API_URL || "http://localhost:3001";

function token() { return localStorage.getItem("fc_token"); }

async function req(path, method = "GET", body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token() ? { Authorization: `Bearer ${token()}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Error");
  return data;
}

export const api = {
  // Auth
  register: (name, email, password) => req("/api/auth/register", "POST", { name, email, password }),
  login: (email, password) => req("/api/auth/login", "POST", { email, password }),

  // Ingredients
  getIngredients: () => req("/api/ingredients"),
  addIngredient: (name, category) => req("/api/ingredients", "POST", { name, category }),
  deleteIngredient: (id) => req(`/api/ingredients/${id}`, "DELETE"),

  // Recipes
  getRecipes: () => req("/api/recipes"),
  saveRecipe: (recipe) => req("/api/recipes", "POST", recipe),
  deleteRecipe: (id) => req(`/api/recipes/${id}`, "DELETE"),

  // Shopping
  getShopping: () => req("/api/shopping"),
  addShoppingItem: (name) => req("/api/shopping", "POST", { name }),
  addShoppingBulk: (items) => req("/api/shopping/bulk", "POST", { items }),
  toggleShoppingItem: (id, checked) => req(`/api/shopping/${id}`, "PATCH", { checked }),
  deleteShoppingItem: (id) => req(`/api/shopping/${id}`, "DELETE"),
  clearChecked: () => req("/api/shopping/", "DELETE"),

  // Anthropic AI (llamada directa desde frontend)
  askAI: async (prompt) => {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1000,
        messages: [{ role: "user", content: prompt }],
      }),
    });
    const data = await res.json();
    return data.content?.map((c) => c.text || "").join("") || "";
  },
};
