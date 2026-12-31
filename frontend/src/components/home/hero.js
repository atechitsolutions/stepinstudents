export default function Hero() {
    return `
        <section class="hero" aria-labelledby="hero-title">
            <div class="hero-overlay" aria-hidden="true"></div>

            <div class="hero-content">
                <div class="hero-badge">
                    <span class="hero-badge-dot" aria-hidden="true"></span>
                    Explore schools, colleges and learning options across India
                </div>

                <h1 id="hero-title" class="hero-title">
                    Explore Education in India.
                    <span>Compare Schools, Colleges &amp; Courses.</span>
                </h1>

                <p class="hero-description">
                    Discover schools, colleges and universities across India.
                    Compare education options, explore courses and scholarships,
                    and find online education and study abroad pathways with
                    StepInStudents.
                </p>

                <div class="institution-search-widget">
                    <form
                        class="hero-search"
                        role="search"
                        action="/"
                        method="get"
                        aria-label="Search StepInStudents"
                        data-institution-search
                        data-search-suggestions-id="home-institution-suggestions"
                        data-search-results-id="home-institution-results"
                    >
                        <div class="hero-search-icon" aria-hidden="true">🔍</div>
                        <input
                            id="hero-search-input"
                            name="q"
                            type="search"
                            placeholder="Search schools, colleges, universities, courses, scholarships..."
                            aria-label="Search schools, colleges, universities, courses and education opportunities"
                            autocomplete="off"
                            enterkeyhint="search"
                        />

                        <button type="submit" class="hero-search-btn" aria-label="Search StepInStudents">
                            Search
                        </button>
                    </form>

                    <div
                        id="home-institution-suggestions"
                        class="institution-search-suggestions-list"
                        role="listbox"
                        aria-label="Matching institutions"
                        hidden
                    ></div>

                    <section
                        id="home-institution-results"
                        class="institution-search-results"
                        aria-live="polite"
                        hidden
                    ></section>
                </div>

                <nav
                    class="hero-quick-links"
                    aria-label="Popular education categories"
                >
                    <span>Popular:</span>
                    <a href="/colleges" aria-label="Explore colleges in India">Colleges</a>
                    <a href="/colleges" aria-label="Explore universities in India">Universities</a>
                    <a href="/online-education" aria-label="Explore online education">Online Education</a>
                    <a href="/#scholarships" aria-label="Explore scholarships">Scholarships</a>
                    <a href="/study-abroad" aria-label="Explore study abroad options">Study Abroad</a>
                </nav>

                <div class="hero-buttons">
                    <a href="/schools" class="primary-btn hero-primary-btn">
                        Explore Schools in India
                        <span aria-hidden="true">→</span>
                    </a>
                    <a href="/colleges" class="secondary-btn hero-secondary-btn">
                        Compare Colleges in India
                    </a>
                </div>

                <div class="hero-stats" aria-label="Explore education categories">
                    <div class="hero-stat">
                        <strong>Schools</strong>
                        <span>Browse school options</span>
                    </div>
                    <div class="hero-stat-divider" aria-hidden="true"></div>
                    <div class="hero-stat">
                        <strong>Colleges</strong>
                        <span>Compare institutions</span>
                    </div>
                    <div class="hero-stat-divider" aria-hidden="true"></div>
                    <div class="hero-stat">
                        <strong>Courses</strong>
                        <span>Explore study options</span>
                    </div>
                    <div class="hero-stat-divider" aria-hidden="true"></div>
                    <div class="hero-stat">
                        <strong>Scholarships</strong>
                        <span>Explore financial aid</span>
                    </div>
                </div>
            </div>

            <div class="hero-glow hero-glow-one" aria-hidden="true"></div>
            <div class="hero-glow hero-glow-two" aria-hidden="true"></div>

            <div class="hero-scroll-indicator" aria-hidden="true">
                <span>Explore Education</span>
                <div class="hero-scroll-arrow">↓</div>
            </div>
        </section>
    `;
}
