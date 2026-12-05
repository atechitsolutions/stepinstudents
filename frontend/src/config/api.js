export const API_BASE_URL = (
    import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_API_BASE_URL ||
    (window.location.hostname === "127.0.0.1" ? "http://127.0.0.1:8080" : "http://localhost:8080")
).replace(/\/+$/, "");

const fallbackApiUrl = import.meta.env.DEV
    ? "http://localhost:8080"
    : "";

export const API_BASE_URL = (
    configuredApiUrl || fallbackApiUrl
).trim().replace(/\/+$/, "");