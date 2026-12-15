export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request(path, { method = "GET", body, signal } = {}) {
  const headers = {
    Accept: "application/json",
  };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    const { token } = await request("/Auth/csrf", { signal });

    headers["X-CSRF-TOKEN"] = token;
  }

  let response;

  try {
    response = await fetch(`/api${path}`, {
      method,
      signal,
      credentials: "include",
      cache: "no-store",
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }

    throw new ApiError(
      0,
      "De API is niet bereikbaar. Controleer of de backend draait.",
    );
  }

  const text = await response.text();
  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    let detail = "";

    if (typeof data === "string") {
      detail = data;
    } else if (data?.errors) {
      detail = Object.values(data.errors).flat().join(" ");
    } else {
      detail = data?.detail || data?.title || "";
    }

    let message;

    switch (response.status) {
      case 400:
        message = detail || "Controleer de ingevoerde gegevens.";
        break;

      case 401:
        message =
          detail ||
          "Je bent niet aangemeld of je sessie is verlopen. Log opnieuw in.";
        break;

      case 403:
        message =
          "Je hebt geen toestemming voor deze actie. " +
          "Alleen Editor en Admin mogen inhoud beheren.";
        break;

      case 404:
        message = "Niet gevonden. Het opgegeven id bestaat niet.";
        break;

      default:
        message = `De aanvraag is mislukt (${response.status}). Probeer opnieuw.`;
    }

    throw new ApiError(response.status, message);
  }

  return data;
}

export const contentApi = {
  read(path, signal) {
    return request(path, { signal });
  },

  create(endpoint, values) {
    return request(`${endpoint}/`, {
      method: "POST",
      body: values,
    });
  },

  update(endpoint, id, values) {
    return request(`${endpoint}/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: values,
    });
  },

  remove(endpoint, id) {
    return request(`${endpoint}/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },
};

export const authApi = {
  async me(signal) {
    try {
      return await request("/Auth/me", { signal });
    } catch (error) {
      if (error.status === 401) {
        return null;
      }

      throw error;
    }
  },

  register(values) {
    return request("/Auth/register", {
      method: "POST",
      body: values,
    });
  },

  login(values) {
    return request("/Auth/login", {
      method: "POST",
      body: values,
    });
  },

  logout() {
    return request("/Auth/logout", {
      method: "POST",
    });
  },
};
