// Thin fetch wrapper: throws Error with server-provided messages.
async function request(path, options = {}) {
  const res = await fetch(`/api/expenses${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(
      data.errors?.join(", ") || data.message || "Request failed",
    );
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  list: (params = {}) =>
    request(
      `?${new URLSearchParams(Object.entries(params).filter(([, v]) => v))}`,
    ),
  summary: () => request("/summary"),
  create: (body) => request("", { method: "POST", body: JSON.stringify(body) }),
  update: (id, body) =>
    request(`/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  remove: (id) => request(`/${id}`, { method: "DELETE" }),
};
export const CATEGORIES = [
  "Food",
  "Transport",
  "Housing",
  "Health",
  "Entertainment",
  "Salary",
  "Other",
];
