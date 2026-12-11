
import { API_BASE_URL } from "../config/api.js";
import { getToken } from "./authService.js";

const root = `${API_BASE_URL}/api/community`;

// Authenticated API requests
async function call(path, options = {}) {
    const token = getToken();

    const response = await fetch(`${root}${path}`, {
        ...options,
        headers: {
            ...(options.body ? { "Content-Type": "application/json" } : {}),
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
        },
    });

    if (response.status === 204) return null;

    const body = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            body.message || `Community request failed (${response.status}).`,
        );
    }

    return body;
}

// Public GET requests: never attach an authentication token
async function publicCall(path) {
    const response = await fetch(`${root}${path}`, {
        method: "GET",
        headers: {
            Accept: "application/json",
        },
    });

    if (response.status === 204) return null;

    const body = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            body.message || `Public community request failed (${response.status}).`,
        );
    }

    return body;
}

const json = (method, body) => ({
    method,
    body: JSON.stringify(body),
});

const params = (values) =>
    new URLSearchParams(
        Object.entries(values).filter(([, value]) => value !== "" && value != null),
    ).toString();

// Shared pagination query for chat messages
const chatQuery = (afterId, beforeId) => {
    const query = new URLSearchParams();

    if (afterId) query.set("afterId", afterId);
    if (beforeId) query.set("beforeId", beforeId);

    return query.size ? `?${query.toString()}` : "";
};

export const communityApi = {
    // Student profile
    myProfile: () => call("/me/profile"),
    updateProfile: (profile) => call("/me/profile", json("PUT", profile)),
    heartbeat: () => call("/me/presence", { method: "POST" }),

    // Student discovery
    discover: (filters) => call(`/students?${params(filters)}`),
    profile: (username) => call(`/students/${encodeURIComponent(username)}`),

    // Friend requests
    sendRequest: (userId) => call("/friend-requests", json("POST", { userId })),
    requests: (direction = "incoming") =>
        call(`/friend-requests?direction=${direction}`),
    respond: (id, action) =>
        call(`/friend-requests/${id}`, json("PATCH", { action })),

    // Friends
    friends: () => call("/friends"),
    removeFriend: (id) => call(`/friends/${id}`, { method: "DELETE" }),

    // Existing authenticated Community Chat history
    communityChatMessages: (afterId, beforeId) =>
        call(`/community-chat/messages${chatQuery(afterId, beforeId)}`),

    // New public, read-only Community Chat history
    publicCommunityChatMessages: (afterId, beforeId) =>
        publicCall(
            `/community-chat/public-messages${chatQuery(afterId, beforeId)}`,
        ),

    // Authenticated Community Chat operations
    sendCommunityChatMessage: (content, imageData) =>
        call("/community-chat/messages", json("POST", { content, imageData })),

    reactToCommunityChatMessage: (id, emoji) =>
        call(`/community-chat/messages/${id}/reactions`, json("PATCH", { emoji })),

    deleteCommunityChatMessage: (id) =>
        call(`/community-chat/messages/${id}`, { method: "DELETE" }),

    reportCommunityChatMessage: (id, reason) =>
        call(`/community-chat/messages/${id}/reports`, json("POST", { reason })),

    // Private conversations
    conversations: () => call("/conversations"),

    openConversation: (userId) =>
        call(`/conversations/${userId}`, { method: "POST" }),

    messages: (id, afterId, beforeId) =>
        call(`/conversations/${id}/messages${chatQuery(afterId, beforeId)}`),

    sendMessage: (id, content) =>
        call(`/conversations/${id}/messages`, json("POST", { content })),

    // Private notifications
    notifications: () => call("/notifications"),
    unreadCount: () => call("/notifications/unread-count"),
    markRead: (id) => call(`/notifications/${id}/read`, { method: "PATCH" }),
    markAllRead: () => call("/notifications/read-all", { method: "PATCH" }),

    // Blocking and reporting
    block: (userId) => call(`/blocks/${userId}`, { method: "POST" }),
    unblock: (userId) => call(`/blocks/${userId}`, { method: "DELETE" }),

    report: (userId, reason) =>
        call("/reports", json("POST", { userId, reason })),
};
