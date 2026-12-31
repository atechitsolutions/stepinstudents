import "../assets/css/pwa-install.css";

const DISMISSED_UNTIL_KEY = "sis_pwa_prompt_dismissed_until";
const INSTALLED_KEY = "sis_pwa_installed";
const DISMISS_DAYS = 14;

let deferredInstallPrompt = null;
let promptRoot = null;
let installButton = null;
let helpButton = null;
let helpPanel = null;
let statusMessage = null;
let hasShownPrompt = false;

function safeGet(key) {
    try {
        return window.localStorage.getItem(key);
    } catch {
        return null;
    }
}

function safeSet(key, value) {
    try {
        window.localStorage.setItem(key, value);
    } catch {
        // The install invitation still works when storage is unavailable.
    }
}

function isInstalled() {
    return (
        window.matchMedia?.("(display-mode: standalone)").matches === true ||
        window.matchMedia?.("(display-mode: fullscreen)").matches === true ||
        navigator.standalone === true ||
        safeGet(INSTALLED_KEY) === "true"
    );
}

function isIOS() {
    const ua = navigator.userAgent || "";
    return /iPad|iPhone|iPod/i.test(ua) ||
        (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function isAndroid() {
    return /Android/i.test(navigator.userAgent || "");
}

function isExcludedRoute() {
    const path = window.location.pathname.toLowerCase();
    return /(^|\/)(admin|login|register|partner-login|partner-dashboard)(\/|$)/.test(path) ||
        path.startsWith("/college/dashboard") ||
        path.startsWith("/college/login");
}

function wasRecentlyDismissed() {
    const until = Number(safeGet(DISMISSED_UNTIL_KEY) || 0);
    return Number.isFinite(until) && until > Date.now();
}

function dismissPrompt() {
    safeSet(DISMISSED_UNTIL_KEY, String(Date.now() + DISMISS_DAYS * 24 * 60 * 60 * 1000));
    closePrompt();
}

function closePrompt() {
    if (!promptRoot) return;
    const rootToRemove = promptRoot;
    rootToRemove.classList.remove("is-visible");
    rootToRemove.setAttribute("aria-hidden", "true");
    window.setTimeout(() => rootToRemove.remove(), 220);
    promptRoot = null;
    installButton = null;
    helpButton = null;
    helpPanel = null;
    statusMessage = null;
}

function showHelp() {
    if (!helpPanel) return;
    helpPanel.hidden = false;
    helpButton?.setAttribute("aria-expanded", "true");
    helpPanel.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

function updateInstallAvailability() {
    if (!installButton || !helpButton) return;

    if (deferredInstallPrompt) {
        installButton.hidden = false;
        helpButton.hidden = true;
        if (helpPanel && !isIOS()) helpPanel.hidden = true;
    } else {
        installButton.hidden = true;
        helpButton.hidden = false;
        if (isIOS() && helpPanel) helpPanel.hidden = false;
    }
}

function createPrompt() {
    if (promptRoot || hasShownPrompt || isInstalled() || wasRecentlyDismissed()) return;
    if (document.querySelector("[data-sis-pwa-install]")) return;

    hasShownPrompt = true;
    const ios = isIOS();
    const android = isAndroid();

    promptRoot = document.createElement("div");
    promptRoot.className = "sis-pwa-install";
    promptRoot.dataset.sisPwaInstall = "true";
    promptRoot.setAttribute("aria-hidden", "false");
    promptRoot.innerHTML = `
      <div class="sis-pwa-install__backdrop" data-pwa-dismiss></div>
      <section class="sis-pwa-install__dialog" role="dialog" aria-modal="true" aria-labelledby="sis-pwa-title" aria-describedby="sis-pwa-description" tabindex="-1">
        <button class="sis-pwa-install__close" type="button" aria-label="Close installation invitation" data-pwa-dismiss>×</button>
        <div class="sis-pwa-install__brand">
          <img src="/icons/stepinstudents-192.png" alt="" width="64" height="64">
          <span class="sis-pwa-install__eyebrow">STEPINSTUDENTS APP</span>
        </div>
        <h2 id="sis-pwa-title">Take StepInStudents with you</h2>
        <p id="sis-pwa-description">Add StepInStudents to your home screen for quick access to education discovery, LinkUp and your student workspace.</p>
        <button class="sis-pwa-install__primary" type="button" data-pwa-install hidden>Install App</button>
        <button class="sis-pwa-install__secondary" type="button" data-pwa-help hidden aria-expanded="false">How to add to Home Screen</button>
        <div class="sis-pwa-install__help" data-pwa-help-panel hidden>
          ${ios ? `
            <p class="sis-pwa-install__help-title">On iPhone or iPad</p>
            <ol>
              <li>Open this website in <strong>Safari</strong>.</li>
              <li>Tap the <strong>Share</strong> button.</li>
              <li>Choose <strong>Add to Home Screen</strong>.</li>
              <li>Keep <strong>Open as Web App</strong> enabled if it appears, then tap <strong>Add</strong>.</li>
            </ol>
          ` : android ? `
            <p class="sis-pwa-install__help-title">On Android</p>
            <ol>
              <li>Open the browser menu (usually <strong>⋮</strong>).</li>
              <li>Choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
              <li>Confirm the browser's installation prompt.</li>
            </ol>
          ` : `
            <p class="sis-pwa-install__help-title">Install from your browser</p>
            <ol>
              <li>Open your browser menu.</li>
              <li>Look for <strong>Install StepInStudents</strong> or <strong>Add to Home Screen</strong>.</li>
              <li>Follow the browser's confirmation steps.</li>
            </ol>
          `}
        </div>
        <p class="sis-pwa-install__status" data-pwa-status aria-live="polite"></p>
        <button class="sis-pwa-install__dismiss" type="button" data-pwa-dismiss>Not now</button>
        <p class="sis-pwa-install__footnote">Free to add. You can continue using the website in your browser.</p>
      </section>
    `;

    document.body.append(promptRoot);
    installButton = promptRoot.querySelector("[data-pwa-install]");
    helpButton = promptRoot.querySelector("[data-pwa-help]");
    helpPanel = promptRoot.querySelector("[data-pwa-help-panel]");
    statusMessage = promptRoot.querySelector("[data-pwa-status]");

    promptRoot.querySelectorAll("[data-pwa-dismiss]").forEach((button) => {
        button.addEventListener("click", dismissPrompt);
    });

    helpButton?.addEventListener("click", showHelp);

    installButton?.addEventListener("click", async () => {
        if (!deferredInstallPrompt) return;
        const promptEvent = deferredInstallPrompt;
        deferredInstallPrompt = null;
        updateInstallAvailability();

        try {
            await promptEvent.prompt();
            const choice = await promptEvent.userChoice;
            if (choice?.outcome === "accepted") {
                safeSet(INSTALLED_KEY, "true");
                if (statusMessage) statusMessage.textContent = "StepInStudents is being added to your device.";
                closePrompt();
            } else if (statusMessage) {
                statusMessage.textContent = "No problem. You can install StepInStudents later from your browser menu.";
            }
        } catch (error) {
            console.warn("StepInStudents installation prompt could not be opened.", error);
            if (statusMessage) statusMessage.textContent = "Use your browser menu to install or add StepInStudents to your Home Screen.";
        }
    });

    promptRoot.addEventListener("keydown", (event) => {
        if (event.key === "Escape") dismissPrompt();
    });

    updateInstallAvailability();
    window.requestAnimationFrame(() => {
        promptRoot?.classList.add("is-visible");
        promptRoot?.querySelector(".sis-pwa-install__dialog")?.focus();
    });
}

function registerServiceWorker() {
    if (!import.meta.env.PROD) return;
    if (!("serviceWorker" in navigator) || !window.isSecureContext) return;

    window.addEventListener("load", () => {
        navigator.serviceWorker
            .register("/sw.js", { scope: "/", updateViaCache: "none" })
            .catch((error) => {
                console.warn("StepInStudents service worker registration failed.", error);
            });
    }, { once: true });
}

function initPWAInstall() {
    registerServiceWorker();

    if (isInstalled() || wasRecentlyDismissed() || isExcludedRoute()) return;

    window.addEventListener("beforeinstallprompt", (event) => {
        event.preventDefault();
        deferredInstallPrompt = event;
        if (promptRoot) {
            updateInstallAvailability();
        } else {
            window.setTimeout(createPrompt, 1200);
        }
    });

    window.addEventListener("appinstalled", () => {
        safeSet(INSTALLED_KEY, "true");
        closePrompt();
    });

    if (isIOS()) {
        window.setTimeout(createPrompt, 8500);
    } else if (isAndroid()) {
        // Show manual browser-menu instructions only if Chrome has not offered
        // its native prompt by this time.
        window.setTimeout(() => {
            if (!deferredInstallPrompt) createPrompt();
        }, 14000);
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPWAInstall, { once: true });
} else {
    initPWAInstall();
}
