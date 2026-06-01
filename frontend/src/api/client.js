const TOKEN_KEY = "demo_token";
const USER_KEY = "demo_user_id";
const BASE_URL = "http://127.0.0.1:11011";

export function saveAuth(data) {
  sessionStorage.setItem(TOKEN_KEY, data.token);
  sessionStorage.setItem(USER_KEY, data.userId);
}

export function clearAuth() {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
}

export function getToken() {
  return sessionStorage.getItem(TOKEN_KEY) || "";
}

export function isAuthed() {
  return Boolean(getToken());
}

export async function apiRequest(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };
  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const url = path.startsWith("http") ? path : `${BASE_URL}${path}`;
  const res = await fetch(url, { ...options, headers });
  const body = await res.json();
  if (body.code !== 200) {
    const err = new Error(body.msg || "请求失败");
    err.code = body.code;
    throw err;
  }
  return body.data;
}
