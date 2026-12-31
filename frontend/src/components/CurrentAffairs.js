import { getCurrentAffairs } from "../services/homeContent.js";

function escapeHtml(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function safeExternalUrl(value) {
    try {
        const url = new URL(value, window.location.origin);
        return ["http:", "https:"].includes(url.protocol) ? url.href : "";
    } catch {
        return "";
    }
}

function renderTickerItems(items, emptyMessage) {
    const validItems = Array.isArray(items)
        ? items.filter((item) => item && String(item.title || "").trim())
        : [];

    if (!validItems.length) {
        return `
            <div class="premium-ticker-item current-affairs-empty">
                <div class="premium-ticker-item-icon" aria-hidden="true">📰</div>
                <div class="premium-ticker-item-content">
                    <strong>${escapeHtml(emptyMessage)}</strong>
                    <span>Check back for published updates.</span>
                </div>
            </div>
        `;
    }

    return [...validItems, ...validItems]
        .map((item, index) => {
            const content = `
                <div class="premium-ticker-item">
                    <div class="premium-ticker-item-icon" aria-hidden="true">${escapeHtml(item.icon || "📢")}</div>
                    <div class="premium-ticker-item-content">
                        <strong>${escapeHtml(item.title)}</strong>
                        <span>${escapeHtml(item.subtitle || "Current Affairs")}</span>
                    </div>
                </div>
            `;
            const targetUrl = safeExternalUrl(item.targetUrl);
            const duplicateAttributes = index >= validItems.length
                ? 'aria-hidden="true" tabindex="-1"'
                : "";

            return targetUrl
                ? `<a class="premium-ticker-item-link" href="${escapeHtml(targetUrl)}" target="_blank" rel="noopener noreferrer" ${duplicateAttributes}>${content}</a>`
                : `<div ${index >= validItems.length ? 'aria-hidden="true"' : ""}>${content}</div>`;
        })
        .join("");
}

export default function CurrentAffairs() {
    const section = `
        <section class="premium-ticker-section current-affairs-ticker-section" aria-label="Education current affairs">
            <div class="premium-ticker">
                <div class="premium-ticker-label">
                    <div class="ticker-label-icon" aria-hidden="true">📰</div>
                    <div class="ticker-label-text">
                        <strong>CURRENT AFFAIRS</strong>
                        <span>Education &amp; Career Updates</span>
                    </div>
                </div>
                <div class="premium-ticker-window">
                    <div class="premium-ticker-track" data-current-affairs-track>
                        ${renderTickerItems([], "No current affairs updates have been published yet.")}
                    </div>
                </div>
                <a class="premium-ticker-arrow" href="/latest-news" aria-label="Browse latest education news">→</a>
            </div>
            <div class="premium-ticker-progress" aria-hidden="true"><span></span></div>
        </section>
    `;

    setTimeout(async () => {
        const track = document.querySelector("[data-current-affairs-track]");
        if (!track) return;

        try {
            const response = await getCurrentAffairs();
            track.innerHTML = renderTickerItems(
                Array.isArray(response) ? response : [],
                "No current affairs updates have been published yet.",
            );
        } catch (error) {
            console.error("Failed to load current affairs:", error);
            track.innerHTML = renderTickerItems(
                [],
                "Current affairs updates are temporarily unavailable.",
            );
        }
    }, 0);

    return section;
}
