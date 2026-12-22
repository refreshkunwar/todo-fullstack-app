// api/client.js - the only file that talks to the backend.
// The access token lives in this variable, never in localStorage, so it disappears
// when the tab closes. The HttpOnly cookie is what restores the session after a reload.
let accessToken = null;
let refreshing = null;
let onSessionLost = () => {};

export const setAccessToken = (token) => { accessToken = token; };
export const setSessionLostHandler = (handler) => { onSessionLost = handler; };

export class ApiError extends Error {
  constructor(message, status, details = []) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function send(method, path, body) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Can't reach the server. Check your connection and try again.", 0);
  }

  const data = await res.json().catch(() => null); // 204 responses have no body
  if (!res.ok) {
    const fallback =
      res.status >= 500 ? "The server isn't responding. Try again in a moment." : 'The request failed.';
    throw new ApiError(data?.message || fallback, res.status, data?.details);
  }
  return data;
}

// Several requests can fail at once when a token expires, so they share one refresh call
export function refreshSession() {
  refreshing ??= send('POST', '/auth/refresh')
    .then((session) => {
      accessToken = session?.token ?? null;
      return session;
    })
    .finally(() => { refreshing = null; });
  return refreshing;
}

async function request(method, path, body) {
  try {
    return await send(method, path, body);
  } catch (err) {
    if (err.status !== 401) throw err;
  }

  // The access token expired: get a new one and repeat the request once
  let session = null;
  try {
    session = await refreshSession();
  } catch (err) {
    if (err.status !== 401) throw err;
  }
  if (!session) {
    accessToken = null;
    onSessionLost();
    throw new ApiError('Your session ended. Please log in again.', 401);
  }
  return send(method, path, body);
}

export const authApi = {
  signup: (form) => send('POST', '/auth/signup', form),
  login: (form) => send('POST', '/auth/login', form),
  logout: () => send('POST', '/auth/logout'),
};

export const tasksApi = {
  list: () => request('GET', '/tasks'),
  create: (task) => request('POST', '/tasks', task),
  update: (id, changes) => request('PATCH', `/tasks/${id}`, changes),
  remove: (id) => request('DELETE', `/tasks/${id}`),
};
