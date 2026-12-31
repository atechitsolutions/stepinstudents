import Section from "../common/Section.js";
import InstitutionCard from "../common/InstitutionCard.js";
import { getPublishedNews } from "../../services/homeContent.js";
import { initNewsCarousel } from "../../assets/js/newsCarousel.js";

function escapeHtml(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function safeImageUrl(value) {
    try {
        const url = new URL(String(value || ""), window.location.origin);
        return ["http:", "https:"].includes(url.protocol) ? url.href : "";
    } catch {
        return "";
    }
}

function createNewsCard(news, index) {
    const id = String(news?.id ?? "").trim();
    const title = String(news?.title ?? "").trim();
    if (!/^\d+$/.test(id) || !title) return "";

    const imageCredit = String(news.imageCredit || "").trim();
    return InstitutionCard({
        item: {
            id,
            rank: String(index + 1).padStart(2, "0"),
            name: escapeHtml(title),
            category: escapeHtml(news.category || "Education News"),
            location: escapeHtml(news.country || "India"),
            program: escapeHtml(news.subtitle || "Published Education News"),
            ranking: escapeHtml(news.description || ""),
            highlight: imageCredit
                ? `<small class="news-image-credit">${escapeHtml(imageCredit)}</small>`
                : "Published on StepInStudents",
            image: safeImageUrl(news.imageUrl),
            actionLabel: "Read Full Article",
            actionHref: "",
            actionMode: "details",
            showCompare: false,
        },
        type: "education-news",
    });
}

function bindNewsNavigation(container) {
    if (!container || container.dataset.newsBound === "true") return;

    container.dataset.newsBound = "true";
    container.addEventListener("click", (event) => {
        const button = event.target.closest(".institution-card-action[data-action='details']");
        if (!button || !container.contains(button)) return;

        const id = button.closest(".institution-card")?.dataset.institutionId;
        if (!id) return;

        event.preventDefault();
        window.location.href = `/latest-news/${encodeURIComponent(id)}`;
    });
}

export function NewsSection() {
    const content = `
        <div class="news-section">
            <div class="news-intro">
                <div class="news-intro-content">
                    <span class="news-eyebrow">📰 EDUCATION NEWS &amp; UPDATES</span>
                    <h2>Latest Education News</h2>
                    <p>
                        Read published updates about admissions, scholarships,
                        education policy, courses and study-abroad developments.
                    </p>
                </div>

                <div class="news-stat">
                    <strong data-home-news-count>0</strong>
                    <span>Published<br>News Updates</span>
                </div>
            </div>

            <p class="news-all-link">
                <a href="/latest-news">Browse all published education news →</a>
            </p>

            <div class="news-carousel">
                <div class="news-viewport">
                    <div class="news-track" data-home-news-track aria-live="polite">
                        <div class="study-abroad-loading">Loading published news...</div>
                    </div>
                </div>

                <button type="button" class="news-next" aria-label="Show next news">
                    <span>→</span>
                </button>
            </div>
        </div>
    `;

    setTimeout(async () => {
        const track = document.querySelector("[data-home-news-track]");
        const count = document.querySelector("[data-home-news-count]");
        if (!track) return;

        try {
            const response = await getPublishedNews();
            const publishedItems = Array.isArray(response)
                ? response.filter((item) => item?.published !== false)
                : [];
            const cards = publishedItems.map(createNewsCard).filter(Boolean);

            if (count) count.textContent = String(cards.length);

            if (!cards.length) {
                track.innerHTML = `
                    <div class="study-abroad-loading">
                        No published education news is available yet.
                        Check the <a href="/latest-news">latest news page</a> for updates.
                    </div>
                `;
                return;
            }

            track.innerHTML = cards.join("");
            track.querySelectorAll(".institution-card-visual > img").forEach((image) => {
                image.addEventListener(
                    "error",
                    () => {
                        image.hidden = true;
                    },
                    { once: true },
                );
            });

            bindNewsNavigation(track);
            initNewsCarousel();
        } catch (error) {
            console.error("Failed to load homepage news:", error);
            if (count) count.textContent = "0";
            track.innerHTML = `
                <div class="study-abroad-loading">
                    Published education news is temporarily unavailable.
                    Please visit the <a href="/latest-news">latest news page</a> later.
                </div>
            `;
        }
    }, 0);

    return Section({
        id: "news",
        title: "",
        subtitle: "",
        content,
    });
}

export default NewsSection;
