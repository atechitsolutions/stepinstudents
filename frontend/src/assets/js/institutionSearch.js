import InstitutionCard from "../../components/common/InstitutionCard.js";
import { API_BASE_URL } from "../../config/api.js";
import { getRegionalSchoolListings } from "../../components/home/regionalSchools.js";
import { getBoardingSchoolListings } from "../../components/home/boardingSchoolDirectory.js";
import { preSchoolListings } from "../../components/home/PreSchoolSection.js";
import { playSchoolListings } from "../../components/home/PlaySchoolSection.js";
import { onlineEducationProgrammes } from "../../data/onlineEducationProgrammes.js";
import { getOnlineEducationProgrammes } from "../../services/onlineEducationService.js";

const MIN_QUERY_LENGTH = 2;
const SUGGESTION_DELAY_MS = 250;
let collegeCatalogPromise;
let onlineCatalogPromise;

const norm = (value) =>
    String(value ?? "")
        .toLocaleLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim();
const schoolCatalog = (() => {
    const records = new Map();
    const add = (record, category) => {
        const name = record.name || record.title;
        if (!name) return;
        const location = record.location || [record.city, record.state].filter(Boolean).join(", ");
        const key = `${norm(name)}|${norm(location)}`;
        if (!records.has(key))
            records.set(key, {
                name,
                location,
                category,
                href: `/schools?q=${encodeURIComponent(name)}&category=${category}`,
            });
    };
    getRegionalSchoolListings().forEach((item) => add(item, "regular"));
    getBoardingSchoolListings().forEach((item) => add(item, "boarding"));
    preSchoolListings.forEach((item) => add(item, "preschool"));
    playSchoolListings.forEach((item) => add(item, "playschool"));
    return [...records.values()];
})();

function getCollegeCatalog() {
    if (!collegeCatalogPromise) {
        collegeCatalogPromise = fetch(`${API_BASE_URL}/api/institution/domestic`)
            .then((response) => (response.ok ? response.json() : []))
            .then((items) => (Array.isArray(items) ? items : []))
            .catch(() => []);
    }
    return collegeCatalogPromise;
}

function getOnlineCatalog() {
    if (!onlineCatalogPromise) {
        onlineCatalogPromise = getOnlineEducationProgrammes().catch(
            () => onlineEducationProgrammes,
        );
    }
    return onlineCatalogPromise;
}

async function getUnifiedMatches(query) {
    const term = norm(query);
    if (!term) return [];
    const includes = (value) => norm(value).includes(term);
    const [collegeItems, onlineItems] = await Promise.all([
        getCollegeCatalog(),
        getOnlineCatalog(),
    ]);
    const studyMatches = await fetchSuggestions(query).catch(() => ({ suggestions: [] }));
    const groups = [
        (Array.isArray(studyMatches?.suggestions) ? studyMatches.suggestions : []).map((name) => ({
            name,
            category: "Study Abroad",
            href: `/study-abroad/search-results?q=${encodeURIComponent(name)}`,
        })),
        schoolCatalog
            .filter((item) => includes(`${item.name} ${item.location}`))
            .map((item) => ({
                ...item,
                category:
                    item.category === "boarding"
                        ? "Boarding school"
                        : item.category === "preschool"
                          ? "Preschool"
                          : item.category === "playschool"
                            ? "Play school"
                            : "School",
            })),
        collegeItems
            .filter((item) =>
                includes(
                    `${item.name} ${item.city || ""} ${item.state || ""} ${item.popularCourses || ""}`,
                ),
            )
            .map((item) => ({
                name: item.name,
                location: [item.city, item.state].filter(Boolean).join(", "),
                category: "College",
                href: /^\d+$/.test(String(item.id))
                    ? `/colleges/${item.id}`
                    : `/colleges/ug/?q=${encodeURIComponent(item.name)}`,
            })),
        onlineItems
            .filter((item) =>
                includes(
                    `${item.title} ${item.providerName} ${item.subject} ${item.educationLevel}`,
                ),
            )
            .map((item) => ({
                name: item.title,
                location: item.providerName,
                category: "Online education",
                href: `/online-education?q=${encodeURIComponent(item.title)}`,
            })),
    ];
    const result = [];
    for (let index = 0; index < 8; index += 1)
        groups.forEach((group) => {
            if (group[index]) result.push(group[index]);
        });
    return result.slice(0, 24);
}

async function getCollegeMatches(query) {
    const term = norm(query);
    if (!term) return [];
    const includes = (value) => norm(value).includes(term);
    const collegeItems = await getCollegeCatalog();
    return collegeItems
        .filter((item) => !/(?:-SERVICE-|-ONLINE-|-NEEDS-)/i.test(String(item.directoryCode || "")))
        .filter((item) =>
            includes(`${item.name} ${item.city || ""} ${item.state || ""} ${item.popularCourses || ""}`),
        )
        .slice(0, 12)
        .map((item) => ({
            name: item.name,
            location: [item.city, item.state].filter(Boolean).join(", "),
            category:
                String(item.type || "").toUpperCase() === "UNIVERSITY"
                    ? "University"
                    : String(item.type || "").toUpperCase() === "COLLEGE"
                      ? "College"
                      : "Institution",
            item,
            href: /^\d+$/.test(String(item.id))
                ? `/colleges/${item.id}`
                : `/colleges/ug/?q=${encodeURIComponent(item.name)}`,
        }));
}

function renderCollegeSearchResults(container, matches) {
    if (!matches.length) {
        container.innerHTML = `
            <p class="institution-search-message" role="status">
                No matching colleges or universities were found. Try an institution name, city or a broader search term.
            </p>
        `;
        container.hidden = false;
        return;
    }

    container.innerHTML = `
        <h2 class="institution-search-results-title">College search results</h2>
        <div class="institution-search-unified-list">
            ${matches
                .map(
                    (item) => `
                        <a class="institution-search-unified-item" href="${escapeHtml(item.href)}">
                            <span>${escapeHtml(item.name)}</span>
                            <small>${escapeHtml(item.category)}${item.location ? ` · ${escapeHtml(item.location)}` : ""}</small>
                            <b aria-hidden="true">View profile →</b>
                        </a>
                    `,
                )
                .join("")}
        </div>
    `;
    container.hidden = false;
}

function renderUnifiedResults(container, matches) {
    if (!matches.length) {
        container.innerHTML =
            "<p " +
            'class="institution-search-message">No ' +
            "matching schools, colleges, online " +
            "programmes or Study Abroad listings " +
            "were found.</p>";
        container.hidden = false;
        return;
    }
    container.innerHTML = `<h2 class="institution-search-results-title">Search results</h2><div class="institution-search-unified-list">${matches.map((item) => `<a class="institution-search-unified-item" href="${escapeHtml(item.href)}"><span>${escapeHtml(item.name)}</span><small>${escapeHtml(item.category)}${item.location ? ` · ${escapeHtml(item.location)}` : ""}</small><b aria-hidden="true">→</b></a>`).join("")}</div>`;
    container.hidden = false;
}

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
        };

        return entities[character];
    });
}

function getInstitutionLocation(institution) {
    return [institution.city, institution.state, institution.country]
        .filter(Boolean)
        .filter((value, index, values) => values.indexOf(value) === index)
        .join(", ");
}

function renderInstitutionCard(institution) {
    const rawType = String(institution.type || "").toUpperCase();

    const type =
        rawType === "UNIVERSITY" ? "University" : rawType === "COLLEGE" ? "College" : "Institution";

    return InstitutionCard({
        type: "study-abroad",
        item: {
            id: institution.id ?? "",
            name: escapeHtml(institution.name || "Institution"),
            category: escapeHtml(type),
            location: escapeHtml(getInstitutionLocation(institution)),
            image: escapeHtml(institution.coverImageUrl || ""),
            program: escapeHtml(type),
            highlight: escapeHtml(institution.description || ""),
            actionLabel: "View Details",
            showCompare: true,
        },
    });
}

function renderSearchResults(container, response) {
    const results = Array.isArray(response?.results) ? response.results : [];

    if (!results.length) {
        container.innerHTML = `
            <p class="institution-search-message">
                No matching colleges or universities were found.
            </p>
        `;
        container.hidden = false;
        return;
    }

    const count = Number(response.totalResults) || results.length;

    container.innerHTML = `
        <h2 class="institution-search-results-title">
            ${count} ${count === 1 ? "institution" : "institutions"} found
        </h2>

        <div class="institution-search-card-grid">
            ${results.map(renderInstitutionCard).join("")}
        </div>
    `;

    container.hidden = false;
}

function setSuggestionMessage(container, message) {
    container.replaceChildren();

    const status = document.createElement("p");
    status.className = "institution-search-suggestion-message";
    status.setAttribute("role", "status");
    status.textContent = message;

    container.append(status);
    container.hidden = false;
}

function closeSuggestions(form, container) {
    container.hidden = true;

    form.querySelector("input[name='q']")?.setAttribute("aria-expanded", "false");
}

async function fetchSuggestions(query) {
    const url = new URL("/api/studyabroad/suggestions", API_BASE_URL);

    url.searchParams.set("query", query);

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Suggestion request failed (${response.status}).`);
    }

    return response.json();
}

async function fetchSearchResults(query) {
    const response = await fetch(`${API_BASE_URL}/api/studyabroad/search`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ query }),
    });

    if (!response.ok) {
        throw new Error(`Institution search failed (${response.status}).`);
    }

    return response.json();
}

function initializeSearchForm(form) {
    const input = form.querySelector("input[name='q']");

    const suggestions = document.getElementById(form.dataset.searchSuggestionsId);

    const results = document.getElementById(form.dataset.searchResultsId);

    if (!input || !suggestions || !results) {
        console.error("Institution search form is missing its input or result containers.", form);
        return;
    }

    // Prevent duplicate initialization when the app renders again.
    if (form.dataset.institutionSearchInitialized === "true") {
        return;
    }

    form.dataset.institutionSearchInitialized = "true";

    const isCollegeHeroSearch = Boolean(form.closest(".college-hero-search-widget"));
    if (isCollegeHeroSearch && suggestions.parentElement !== document.body) {
        suggestions.classList.add("college-hero-suggestions-portal");
        document.body.append(suggestions);
    }
    const placeCollegeSuggestions = () => {
        if (!isCollegeHeroSearch || suggestions.hidden) return;
        const rect = form.getBoundingClientRect();
        suggestions.style.left = `${Math.max(8, rect.left)}px`;
        suggestions.style.top = `${rect.bottom + 2}px`;
        suggestions.style.width = `${Math.min(rect.width, window.innerWidth - 16)}px`;
        suggestions.style.maxHeight = `${Math.max(100, window.innerHeight - rect.bottom - 12)}px`;
    };

    let suggestionTimer;
    let latestSuggestionRequest = 0;

    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-expanded", "false");

    if (suggestions.id) {
        input.setAttribute("aria-controls", suggestions.id);
    }

    input.addEventListener("input", () => {
        window.clearTimeout(suggestionTimer);
        latestSuggestionRequest += 1;

        const requestNumber = latestSuggestionRequest;
        const query = input.value.trim();

        results.hidden = true;

        if (query.length < MIN_QUERY_LENGTH) {
            closeSuggestions(form, suggestions);
            return;
        }

        setSuggestionMessage(suggestions, "Finding matching institutions...");
        placeCollegeSuggestions();

        input.setAttribute("aria-expanded", "true");

        suggestionTimer = window.setTimeout(async () => {
            try {
                let matchingSuggestions;
                if (form.closest(".college-hero-search-widget")) {
                    matchingSuggestions = await getCollegeMatches(query);
                } else if (form.closest(".study-abroad-search-widget")) {
                    const response = await fetchSuggestions(query);
                    matchingSuggestions = (
                        Array.isArray(response?.suggestions) ? response.suggestions : []
                    ).map((name) => ({ name, category: "Study Abroad" }));
                } else matchingSuggestions = await getUnifiedMatches(query);

                if (requestNumber !== latestSuggestionRequest) {
                    return;
                }

                suggestions.replaceChildren();

                if (!matchingSuggestions.length) {
                    setSuggestionMessage(
                        suggestions,
                        isCollegeHeroSearch
                            ? "No matching college or university found. Try an institution name or city."
                            : "No matching schools, colleges, online programmes or Study Abroad listings found.",
                    );
                    return;
                }

                matchingSuggestions.forEach((suggestion) => {
                    const option = document.createElement("button");

                    option.type = "button";
                    option.className = "institution-search-suggestion";
                    if (isCollegeHeroSearch) {
                        option.style.cssText = "appearance:none;box-sizing:border-box;display:flex;width:100%;height:44px;min-height:44px;margin:0;padding:4px 10px;flex-direction:column;align-items:flex-start;justify-content:center;gap:1px;border:0;border-bottom:1px solid #e9eef4;border-radius:0;background:#fff;box-shadow:none;color:#173451;font-family:inherit;font-size:13px;line-height:1.2;text-align:left;transform:none";
                        option.style.setProperty("border-radius", "0", "important");
                        option.style.setProperty("box-shadow", "none", "important");
                        option.style.setProperty("text-align", "left", "important");
                    }
                    option.setAttribute("role", "option");
                    option.dataset.query = suggestion.name;
                    option.dataset.href = suggestion.href;
                    option._collegeItem = suggestion.item || null;
                    const metadata = [
                        suggestion.category === "Study Abroad" ? "" : suggestion.category,
                        suggestion.location,
                    ]
                        .filter(Boolean)
                        .join(" · ");
                    option.innerHTML = `<span>${escapeHtml(suggestion.name)}</span>${metadata ? `<small>${escapeHtml(metadata)}</small>` : ""}`;
                    if (isCollegeHeroSearch) {
                        const name = option.querySelector("span");
                        const location = option.querySelector("small");
                        if (name) name.style.cssText = "display:block;width:100%;margin:0;color:#173451;font-size:13px;font-weight:700;line-height:1.2;text-align:left";
                        if (location) location.style.cssText = "display:block;width:100%;margin:2px 0 0;color:#718198;font-size:10px;font-weight:500;line-height:1.2;text-align:left";
                    }

                    suggestions.append(option);
                });

                suggestions.hidden = false;
                placeCollegeSuggestions();
            } catch (error) {
                if (requestNumber !== latestSuggestionRequest) {
                    return;
                }

                console.error("Unable to load institution suggestions.", error);

                setSuggestionMessage(
                    suggestions,
                    "Suggestions could not be loaded. Please try again.",
                );
            }
        }, SUGGESTION_DELAY_MS);
    });

    if (isCollegeHeroSearch) {
        window.addEventListener("resize", placeCollegeSuggestions);
        window.addEventListener("scroll", placeCollegeSuggestions, true);
    }

    suggestions.addEventListener("click", (event) => {
        const option = event.target.closest(".institution-search-suggestion");

        if (!option) {
            return;
        }

        input.value = option.dataset.query || "";
        closeSuggestions(form, suggestions);
        if (form.closest(".college-hero-search-widget")) {
            document.dispatchEvent(new CustomEvent("college-recommendation-select", {
                detail: { item: option._collegeItem },
            }));
            return;
        }
        if (form.closest(".sd-page")) {
            document.dispatchEvent(new CustomEvent("school-recommendation-select", {
                detail: { name: input.value },
            }));
            return;
        }
        if (option.dataset.href && !form.closest(".study-abroad-search-widget")) {
            window.location.assign(option.dataset.href);
            return;
        }
        form.requestSubmit();
    });

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        window.clearTimeout(suggestionTimer);
        latestSuggestionRequest += 1;

        closeSuggestions(form, suggestions);

        const query = input.value.trim();

        if (!query) {
            results.hidden = true;
            return;
        }

        // The Study Abroad hero search uses the dedicated results page.
        if (form.closest(".study-abroad-search-widget")) {
            window.location.assign(`/study-abroad/search-results?q=${encodeURIComponent(query)}`);
            return;
        }

        // The Colleges landing page searches only domestic college records.
        // Do not mix schools, online programmes or Study Abroad results here.
        if (form.closest(".college-hero-search-widget")) {
            results.innerHTML =
                '<p class="institution-search-message" role="status">Searching colleges and universities…</p>';
            results.hidden = false;
            try {
                const matches = await getCollegeMatches(query);
                renderCollegeSearchResults(results, matches);
            } catch (error) {
                console.error("Unable to search colleges.", error);
                results.innerHTML = `
                    <p class="institution-search-message" role="alert">
                        College search could not be completed. Please try again.
                    </p>
                `;
                results.hidden = false;
            }
            return;
        }

        // Other forms retain their existing unified inline search behavior.
        results.innerHTML =
            '<p class="institution-search-message" ' +
            'role="status">Searching schools, ' +
            "colleges, online education and Study " +
            "Abroad…</p>";

        results.hidden = false;

        try {
            const matches = await getUnifiedMatches(query);
            const studyResults = await fetchSearchResults(query).catch(() => null);
            const studyItems = Array.isArray(studyResults?.results) ? studyResults.results : [];
            const combined = [...matches];
            studyItems.forEach((item) => {
                if (!item.name || combined.some((match) => norm(match.name) === norm(item.name)))
                    return;
                combined.push({
                    name: item.name,
                    location: getInstitutionLocation(item),
                    category: "Study Abroad",
                    href: `/study-abroad/search-results?q=${encodeURIComponent(item.name)}`,
                });
            });
            renderUnifiedResults(results, combined.slice(0, 24));
        } catch (error) {
            console.error("Unable to search institutions.", error);

            results.innerHTML = `
                <p class="institution-search-message" role="alert">
                    Search could not be completed. Please try again.
                </p>
            `;
        }
    });
}

export function initInstitutionSearch() {
    document.querySelectorAll("[data-institution-search]").forEach(initializeSearchForm);
}

function getInstitutionBatchSize() {
    if (window.matchMedia("(max-width: 640px)").matches) {
        return 2;
    }

    if (window.matchMedia("(max-width: 1000px)").matches) {
        return 4;
    }

    return 6;
}

export async function loadStudyAbroadInstitutions() {
    const response = await fetch(`${API_BASE_URL}/api/institution`);

    if (!response.ok) {
        throw new Error(`Study abroad institutions request failed (${response.status}).`);
    }

    const allInstitutions = await response.json();

    if (!Array.isArray(allInstitutions)) {
        throw new TypeError("Institutions response must be an array.");
    }

    const institutions = allInstitutions.filter(
        (institution) =>
            institution.active === true &&
            institution.studyAbroadEnabled === true &&
            String(institution.name || "").trim().toLowerCase() !== "nishant",
    );

    const homeTrack = document.querySelector("#study-abroad .study-abroad-track");

    if (homeTrack && !homeTrack.dataset.institutionsLoaded) {
        const cards = institutions.map(renderInstitutionCard).join("");

        homeTrack.insertAdjacentHTML("beforeend", cards);
        homeTrack.dataset.institutionsLoaded = "true";
    }

    const studyAbroadSection = document.getElementById("study-abroad-institutions");

    const studyAbroadGrid = document.querySelector("[data-study-abroad-institutions]");

    if (!studyAbroadSection || !studyAbroadGrid || !institutions.length) {
        return;
    }

    const countryOrder = [
        "United States",
        "Canada",
        "United Kingdom",
        "Australia",
        "Germany",
        "France",
        "Ireland",
        "Finland",
        "Netherlands",
        "Italy",
        "United Arab Emirates",
        "Hungary",
    ];

    const groups = new Map();

    institutions.forEach((institution) => {
        const country = institution.country || "Other destinations";

        if (!groups.has(country)) {
            groups.set(country, []);
        }

        groups.get(country).push(institution);
    });

    const sortedCountries = [...groups.keys()].sort((a, b) => {
        const indexA = countryOrder.indexOf(a);
        const indexB = countryOrder.indexOf(b);

        return (
            (indexA < 0 ? countryOrder.length : indexA) -
                (indexB < 0 ? countryOrder.length : indexB) || a.localeCompare(b)
        );
    });

    const batchSize = getInstitutionBatchSize();

    studyAbroadGrid.innerHTML = sortedCountries
        .map((country, countryIndex) => {
            const countryInstitutions = groups.get(country);

            return `
                <section
                    class="study-abroad-country-group"
                    aria-label="Institutions in ${escapeHtml(country)}"
                    data-institution-country-group="${countryIndex}"
                >
                    <div class="study-abroad-country-heading">
                        <h3>${escapeHtml(country)}</h3>
                        <span>${countryInstitutions.length} listed</span>
                    </div>

                    <div class="institution-search-card-grid">
                        ${countryInstitutions
                            .map(
                                (institution, index) => `
                            <div
                                class="institution-search-card-item"
                                ${index >= batchSize ? "hidden" : ""}
                            >
                                ${renderInstitutionCard(institution)}
                            </div>
                        `,
                            )
                            .join("")}
                    </div>

                    ${
                        countryInstitutions.length > batchSize
                            ? `
                        <div class="study-abroad-load-more-wrap">
                            <button
                                type="button"
                                class="study-abroad-load-more"
                                data-institution-load-more
                                data-expanded="false"
                            >
                                View More Institutions
                                <span aria-hidden="true">↓</span>
                            </button>
                        </div>
                    `
                            : ""
                    }
                </section>
            `;
        })
        .join("");

    // Bind once; each country has independent View More / View Less state.
    if (studyAbroadGrid.dataset.paginationBound !== "true") {
        studyAbroadGrid.addEventListener("click", (event) => {
            const button = event.target.closest("[data-institution-load-more]");

            if (!button || !studyAbroadGrid.contains(button)) {
                return;
            }

            const group = button.closest("[data-institution-country-group]");

            if (!group) {
                return;
            }

            const items = [...group.querySelectorAll(".institution-search-card-item")];

            const currentBatchSize = getInstitutionBatchSize();

            if (button.dataset.expanded === "true") {
                items.forEach((item, index) => {
                    item.hidden = index >= currentBatchSize;
                });

                button.dataset.expanded = "false";
                button.innerHTML = 'View More Institutions <span aria-hidden="true">↓</span>';

                return;
            }

            items
                .filter((item) => item.hidden)
                .slice(0, currentBatchSize)
                .forEach((item) => {
                    item.hidden = false;
                });

            if (!items.some((item) => item.hidden)) {
                button.dataset.expanded = "true";
                button.innerHTML = 'View Less <span aria-hidden="true">↑</span>';
            }
        });

        studyAbroadGrid.dataset.paginationBound = "true";
    }

    studyAbroadSection.hidden = false;
}
