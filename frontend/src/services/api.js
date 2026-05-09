const defaultHeaders = {
  "Content-Type": "application/json",
};

const API_BASE_URL =
  process.env.REACT_APP_API_BASE_URL || "http://localhost:5000";

const buildHeaders = (user, headers = {}) => {
  const requestHeaders = {
    ...defaultHeaders,
    ...headers,
  };

  if (user?.id) {
    requestHeaders["x-user-id"] = String(user.id);
  }

  if (user?.role === "store_owner") {
    requestHeaders["x-owner-id"] = String(user.id);
  }

  return requestHeaders;
};

const handleResponse = async (response) => {
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.message || "Request failed.");
  }

  return payload;
};

const request = async (path, { method = "GET", body, user, headers } = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: buildHeaders(user, headers),
      body: body ? JSON.stringify(body) : undefined,
    });

    return handleResponse(response);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        `Unable to reach the backend at ${API_BASE_URL}. Make sure the backend server is running.`
      );
    }

    throw error;
  }
};

export const signupUser = (payload) =>
  request("/api/auth/signup", {
    method: "POST",
    body: payload,
  });

export const loginUser = (payload) =>
  request("/api/auth/login", {
    method: "POST",
    body: payload,
  });

export const changePassword = (payload, user) =>
  request("/api/auth/change-password", {
    method: "PATCH",
    body: {
      ...payload,
      userId: user.id,
    },
    user,
  });

export const fetchStores = (user) =>
  request("/api/stores", {
    user,
  });

export const updateStoreRating = (storeId, userRating, user) =>
  request(`/api/stores/${storeId}/rating`, {
    method: "PATCH",
    body: { userRating },
    user,
  });

export const fetchAdminDashboard = (user) =>
  request("/api/admin/dashboard", { user });

export const fetchAdminUsers = (user) =>
  request("/api/admin/users", { user });

export const createAdminUser = (payload, user) =>
  request("/api/admin/users", {
    method: "POST",
    body: payload,
    user,
  });

export const fetchAdminStores = (user) =>
  request("/api/admin/stores", { user });

export const createAdminStore = (payload, user) =>
  request("/api/admin/stores", {
    method: "POST",
    body: payload,
    user,
  });

export const fetchAdminRatings = (user) =>
  request("/api/admin/ratings", { user });

export const fetchStoreOwnerDashboard = (user) =>
  request("/api/store-owner/dashboard", { user });

export const fetchStoreOwnerRatings = (user) =>
  request("/api/store-owner/ratings", { user });
