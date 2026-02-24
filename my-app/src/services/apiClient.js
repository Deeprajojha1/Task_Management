const API_BASE_URL = "http://localhost:3000/api";

const buildQueryString = (params = {}) => {
  const validParams = Object.entries(params).filter(
    ([, value]) => value !== undefined && value !== null && value !== "" && value !== "ALL"
  );

  if (!validParams.length) {
    return "";
  }

  return `?${new URLSearchParams(validParams).toString()}`;
};

const parseResponse = async (response) => {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || "Request failed");
    error.status = response.status;
    error.details = data.errors || null;
    throw error;
  }

  return data;
};

const request = async (path, options = {}) => {
  const { method = "GET", body, params } = options;
  const url = `${API_BASE_URL}${path}${buildQueryString(params)}`;

  const response = await fetch(url, {
    method,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  return parseResponse(response);
};

export const apiClient = {
  get: (path, params) => request(path, { method: "GET", params }),
  post: (path, body) => request(path, { method: "POST", body }),
  put: (path, body) => request(path, { method: "PUT", body }),
  patch: (path, body) => request(path, { method: "PATCH", body }),
  delete: (path) => request(path, { method: "DELETE" }),
};

export { API_BASE_URL };
