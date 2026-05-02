const TOKEN_KEY = "demo_token";
const USER_KEY = "demo_user_id";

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

  const res = await fetch(path, { ...options, headers });
  const body = await res.json();
  if (body.code !== 200) {
    const err = new Error(body.msg || "请求失败");
    err.code = body.code;
    throw err;
  }
  return body.data;
}
