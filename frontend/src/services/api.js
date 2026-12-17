const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "/api").replace(
  /\/+$/,
  ""
);

export class ApiError extends Error {
  constructor(message, { status = 0, code = "REQUEST_FAILED", details } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function readJson(response) {
  const rawText = await response.text();
  if (!rawText) {
    return null;
  }

  try {
    return JSON.parse(rawText);
  } catch {
    throw new ApiError("The server returned an unreadable response.", {
      status: response.status,
      code: "INVALID_RESPONSE",
    });
  }
}

async function request(path, { method = "GET", body, signal } = {}) {
  const headers = {};
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }
    throw new ApiError(
      "Could not reach the clinic server. Check your connection and try again.",
      { status: 0, code: "NETWORK_ERROR" }
    );
  }

  const payload = await readJson(response);

  if (!response.ok) {
    const apiError = payload?.error;
    throw new ApiError(
      apiError?.message || `Request failed with status ${response.status}.`,
      {
        status: response.status,
        code: apiError?.code || "REQUEST_FAILED",
        details: apiError?.details,
      }
    );
  }

  return payload;
}

function buildQuery(params = {}) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.set(key, String(value));
    }
  });

  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

export function getHealth() {
  return request("/health");
}

export function getDashboard() {
  return request("/dashboard");
}

export function getDoctors(params) {
  return request(`/doctors${buildQuery(params)}`);
}

export function getDoctorById(id) {
  return request(`/doctors/${id}`);
}

export function createDoctor(payload) {
  return request("/doctors", { method: "POST", body: payload });
}

export function updateDoctor(id, payload) {
  return request(`/doctors/${id}`, { method: "PUT", body: payload });
}

export function deleteDoctor(id) {
  return request(`/doctors/${id}`, { method: "DELETE" });
}

export function getAppointments(params) {
  return request(`/appointments${buildQuery(params)}`);
}

export function getAppointmentById(id) {
  return request(`/appointments/${id}`);
}

export function createAppointment(payload) {
  return request("/appointments", { method: "POST", body: payload });
}

export function updateAppointment(id, payload) {
  return request(`/appointments/${id}`, { method: "PUT", body: payload });
}

export function updateAppointmentStatus(id, status) {
  return request(`/appointments/${id}/status`, {
    method: "PATCH",
    body: { status },
  });
}

export function deleteAppointment(id) {
  return request(`/appointments/${id}`, { method: "DELETE" });
}
