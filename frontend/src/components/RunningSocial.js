export default function RunningSocial() {
    const items = [
        {
            icon: "🏫",
            title: "Explore Schools",
            subtitle: "Browse school options",
        },
        {
            icon: "🎓",
            title: "Compare Colleges",
            subtitle: "Explore UG and PG choices",
        },
        {
            icon: "💻",
            title: "Online Education",
            subtitle: "Browse flexible learning options",
        },
        {
            icon: "💰",
            title: "Scholarships",
            subtitle: "Explore financial-aid categories",
        },
        {
            icon: "🌍",
            title: "Study Abroad",
            subtitle: "Explore destinations and universities",
        },
    ];

    const tickerItems = [...items, ...items];

    return `
        <section class="premium-ticker-section social-ticker-section" aria-label="Explore education on StepInStudents">
            <div class="premium-ticker">
                <div class="premium-ticker-label">
                    <div class="ticker-label-icon" aria-hidden="true">🎓</div>
                    <div class="ticker-label-text">
                        <strong>EXPLORE EDUCATION</strong>
                        <span>Schools, Colleges &amp; Learning Options</span>
                    </div>
                </div>

                <div class="premium-ticker-window">
                    <div class="premium-ticker-track">
                        ${tickerItems
                            .map(
                                (item, index) => `
                                    <div class="premium-ticker-item" ${index >= items.length ? 'aria-hidden="true"' : ""}>
                                        <div class="premium-ticker-item-icon" aria-hidden="true">${item.icon}</div>
                                        <div class="premium-ticker-item-content">
                                            <strong>${item.title}</strong>
                                            <span>${item.subtitle}</span>
                                        </div>
                                    </div>
                                `,
                            )
                            .join("")}
                    </div>
                </div>

                <a
                    class="premium-ticker-arrow"
                    href="/latest-news"
                    aria-label="Browse latest published education news"
                >→</a>
            </div>

            <div class="premium-ticker-progress" aria-hidden="true">
                <span></span>
            </div>
        </section>
    `;
}
