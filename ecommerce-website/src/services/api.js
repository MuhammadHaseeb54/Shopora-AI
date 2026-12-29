const API_BASE_URL = (
  import.meta.env.VITE_API_URL || (import.meta.env.PROD ? "/api" : "http://localhost:8000")
).replace(/\/$/, "");

async function request(path, options = {}, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      signal: controller.signal,
    });
    const isJson = res.headers.get("content-type")?.includes("application/json");
    const body = isJson ? await res.json() : null;

    if (!res.ok) {
      throw new Error(body?.detail || `Request failed (${res.status})`);
    }
    return body;
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  baseUrl: API_BASE_URL,

  checkHealth: () => request("/health", { method: "GET" }, 8000),

  getProducts: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request(`/products${suffix}`, { method: "GET" });
  },

  createProduct: (payload) =>
    request("/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  updateProduct: (id, payload) =>
    request(`/products/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  deleteProduct: (id) =>
    request(`/products/${id}`, { method: "DELETE" }),

  chat: (payload) =>
    request(
      "/chat",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
      15000
    ),

  getRecommendations: (payload) =>
    request("/recommendations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  compareProducts: (productIds, useCase = "") =>
    request("/compare", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        product_ids: productIds,
        use_case: useCase || null,
      }),
    }),

  summarizeReviews: (productId, reviews) =>
    request("/review-summary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product_id: productId, reviews }),
    }),

  generateDescription: (payload) =>
    request(
      "/generate-description",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
      15000
    ),

  visualSearch: (file) => {
    const formData = new FormData();
    formData.append("file", file);
    return request(
      "/visual-search",
      {
        method: "POST",
        body: formData,
      },
      6000
    );
  },
};
