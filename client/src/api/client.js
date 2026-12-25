import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "/api";

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

// The access token lives only in memory. The refresh token is in a cookie
// that JavaScript cannot read, so a page reload asks the server for a new one.
let accessToken = null;

export function setAccessToken(token) {
  accessToken = token;
}

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// Several requests can fail at the same moment, they all wait for one refresh.
let refreshRequest = null;

export function refreshAccessToken() {
  if (!refreshRequest) {
    refreshRequest = axios
      .post(`${BASE_URL}/auth/refresh`, null, { withCredentials: true })
      .then((response) => {
        accessToken = response.data.accessToken;
        return accessToken;
      })
      .finally(() => {
        refreshRequest = null;
      });
  }
  return refreshRequest;
}

// When the access token has expired, get a new one and repeat the request once.
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config;
    const isExpired = error.response?.status === 401 && accessToken;
    const isAuthRoute = request?.url?.startsWith("/auth/");

    if (isExpired && !isAuthRoute && !request.alreadyRetried) {
      request.alreadyRetried = true;
      try {
        await refreshAccessToken();
        return api(request);
      } catch {
        accessToken = null;
      }
    }
    return Promise.reject(error);
  }
);

// Turns any failed request into one line we can show to the user.
export function getErrorMessage(error) {
  const message = error.response?.data?.message;
  if (Array.isArray(message)) return message[0];
  return message || "Something went wrong. Please try again.";
}

export default api;
