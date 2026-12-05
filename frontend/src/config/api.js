export const API_BASE_URL = (
    import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_API_BASE_URL ||
    "";

const fallbackApiUrl = import.meta.env.DEV
    ? "http://localhost:8080"
    : "";

export const API_BASE_URL = (
    configuredApiUrl || fallbackApiUrl
).trim().replace(/\/+$/, "");