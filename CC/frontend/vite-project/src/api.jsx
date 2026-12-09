const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

// ---------- errors ----------
export class ApiError extends Error {
  constructor(message, status, fieldErrors = {}, generalErrors = []) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors; // { title: "..." }
    this.generalErrors = generalErrors; // errors not tied to one field
  }
}

function parseError(data, status) {
  const fieldErrors = {};
  const generalErrors = [];

  if (data && typeof data.detail === "string") {
    generalErrors.push(data.detail);
  } else if (data && Array.isArray(data.detail)) {
    for (const item of data.detail) {
      const msg = String(item.msg || "Invalid value").replace(
        /^Value error, /,
        "",
      );
      // loc looks like ["body", "title"]; a whole-model error is just ["body"]
      const field =
        Array.isArray(item.loc) && item.loc.length > 1
          ? String(item.loc[1])
          : null;
      if (field) {
        if (!fieldErrors[field]) fieldErrors[field] = msg;
      } else {
        generalErrors.push(msg);
      }
    }
  } else {
    generalErrors.push(`Request failed (status ${status})`);
  }

  const message = [
    ...generalErrors,
    ...Object.entries(fieldErrors).map(([field, msg]) => `${field}: ${msg}`),
  ].join(" | ");

  return new ApiError(message, status, fieldErrors, generalErrors);
}

async function request(path, { method = "GET", body } = {}) {
  const headers = {};

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  let res;

  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      credentials: "include",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      "Cannot reach the backend. Make sure FastAPI is running.",
      0,
    );
  }

  let data = null;

  try {
    data = await res.json();
  } catch {
    // No JSON response
  }

  if (!res.ok) {
    throw parseError(data, res.status);
  }

  return data;
}

function toQuery(params) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "")
      qs.append(key, value);
  });
  const text = qs.toString();
  return text ? `?${text}` : "";
}

// ---------- all endpoints ----------
export const api = {
  // Authentication
  register: (data) =>
    request("/auth/register", {
      method: "POST",
      body: data,
    }),

  login: (data) =>
    request("/auth/login", {
      method: "POST",
      body: data,
    }),

  logout: () =>
    request("/auth/logout", {
      method: "POST",
    }),

  // Users and profiles
  getMe: () => request("/users/me"),
  getUser: (id) => request(`/users/${id}`),
  updateUser: (id, data) =>
    request(`/users/${id}`, {
      method: "PUT",
      body: data,
    }),

  // gigs
  listGigs: (params = {}) => request(`/gigs${toQuery(params)}`),
  getGig: (id) => request(`/gigs/${id}`),
  createGig: (data) => request("/gigs", { method: "POST", body: data }),
  gigApplications: (id) => request(`/gigs/${id}/applications`), // NEW (owner only)
  updateGigStatus: (id, status) =>
    request(`/gigs/${id}`, { method: "PATCH", body: { status } }), // NEW (owner only)

  // reviews (Milestone 4)
  createReview: (data) => request("/reviews", { method: "POST", body: data }),
  gigReviews: (gigId) => request(`/reviews/gig/${gigId}`),
  userReviews: (userId) => request(`/reviews/user/${userId}`),

  // applications
  createApplication: (data) =>
    request("/applications", { method: "POST", body: data }),
  myApplications: () => request("/applications/mine"),
  updateApplication: (id, status) =>
    request(`/applications/${id}`, { method: "PATCH", body: { status } }), // NEW (owner only)
};
