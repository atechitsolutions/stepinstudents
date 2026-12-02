import { isAuthenticated } from "../services/authService.js";
import { openLoginModal } from "../assets/js/auth.js";

const STORAGE_KEY = "sis-auth-prompt-session-v1";
const SHOW_AT_SECONDS = [5, 15, 45];

function isEligiblePage() {
    const path = window.location.pathname.replace(/\/+$/, "") || "/";
    return !(
        path.startsWith("/admin") ||
        path === "/college" ||
        path === "/college/login" ||
        path === "/college/dashboard" ||
        path === "/college/enquire" ||
        path === "/admission-partners/dashboard" ||
        path === "/login" ||
        path === "/register"
    );
}

function readSession() {
    try {
        const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "null");
        if (saved && Number.isFinite(saved.startedAt) && Number.isInteger(saved.nextIndex)) {
            return saved;
        }
    } catch {
        // Use a page-only session if browser storage is unavailable.
    }
    return { startedAt: Date.now(), nextIndex: 0 };
}

function saveSession(session) {
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } catch {
        // The flow still works for the current page without session storage.
    }
}

export function initTimedPromoPopup() {
    if (!isEligiblePage() || isAuthenticated()) return;

    const modal = document.querySelector("#auth-modal");
    if (!modal) return;

    const session = readSession();
    saveSession(session);
    const timers = new Set();
    let completed = false;

    const completePromptSequence = () => {
        completed = true;
        timers.forEach(window.clearTimeout);
        timers.clear();
        session.nextIndex = SHOW_AT_SECONDS.length;
        saveSession(session);
    };

    const showLogin = (index) => {
        if (completed) return;
        if (isAuthenticated()) {
            completePromptSequence();
            return;
        }
        session.nextIndex = Math.max(session.nextIndex, index + 1);
        saveSession(session);
        if (!modal.classList.contains("is-open")) openLoginModal();
    };

    const handleAuthChange = () => {
        if (isAuthenticated()) completePromptSequence();
    };
    window.addEventListener("storage", handleAuthChange);
    window.addEventListener("pagehide", () => {
        timers.forEach(window.clearTimeout);
        window.removeEventListener("storage", handleAuthChange);
    }, { once: true });

    const elapsed = Date.now() - session.startedAt;
    const dueIndex = SHOW_AT_SECONDS.reduce(
        (latest, seconds, index) => (seconds * 1000 <= elapsed ? index : latest),
        -1,
    );
    if (dueIndex >= session.nextIndex) showLogin(dueIndex);

    for (let index = session.nextIndex; index < SHOW_AT_SECONDS.length; index += 1) {
        const delay = session.startedAt + SHOW_AT_SECONDS[index] * 1000 - Date.now();
        if (delay > 0) {
            const timer = window.setTimeout(() => {
                timers.delete(timer);
                showLogin(index);
            }, delay);
            timers.add(timer);
        }
    }
}

