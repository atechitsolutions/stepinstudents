import { API_BASE_URL } from "../config/api.js";
import domesticCollegeDirectory from "../data/domestic-college-directory.json";
import siteData from "../data/domestic-institution-site-data.json";
import photoData from "../data/domestic-college-campus-photos.json";
import photoSourceData from "../data/domestic-college-photo-sources.json";
import { submitCollegeEnquiry } from "../services/collegePartnerService.js";

const api = `${API_BASE_URL}/api/institution/domestic`;
const collegeDirectoryByName = new Map(
    domesticCollegeDirectory.map((college) => [college.name, college]),
);
const collegeLevelByName = new Map(
    domesticCollegeDirectory
        .filter((college) => college.level === "UG" || college.level === "PG")
        .map((college) => [college.name, college.level]),
);
const featuredHomeUgNames = [
    "University of Delhi",
    "Indian Institute of Science",
    "Jawaharlal Nehru University",
    "Banaras Hindu University",
    "University of Mumbai",
    "Christ University",
    "Manipal Academy of Higher Education",
];
const featuredHomePgNames = [
    "IIM Ahmedabad",
    "IIM Bangalore",
    "IIM Calcutta",
    "University of Delhi",
    "Jawaharlal Nehru University",
    "IIT Delhi",
    "IIT Bombay",
    "Banaras Hindu University",
];
const featuredHomeNames = new Set(
    [...featuredHomeUgNames, ...featuredHomePgNames].map((name) =>
        name.trim().toLocaleLowerCase(),
    ),
);
const hiddenHomeCollegeCodes = new Set([
    "EC-IN-COL-IIL",
    "EC-IN-UN-AMITY-PUNJAB",
    "EC-IN-UN-DBS",
    "EC-IN-COL-SKITM",
    "EC-IN-COL-RCCM",
]);
const homePostgradPattern =
    /business|management|mba|ibmr|jaipuria|pimr|iim|fostiima|riim|isme|isbr|ndim|lexicon|jagsom|mile|pigm|gib?s|school|institute of management/i;
const homeAddedUgColleges = domesticCollegeDirectory
    .filter(
        (institution) =>
            !hiddenHomeCollegeCodes.has(institution.code) &&
            !institution.directoryCategory &&
            !featuredHomeNames.has(institution.name.trim().toLocaleLowerCase()) &&
            ["UNIVERSITY", "COLLEGE", "INSTITUTION"].includes(institution.type),
    )
    .filter(
        (institution) =>
            institution.type === "UNIVERSITY" || !homePostgradPattern.test(institution.name),
    );
const homeUgNames = new Set(
    [...featuredHomeUgNames, ...homeAddedUgColleges.map((college) => college.name)].map(
        (name) => name.trim().toLocaleLowerCase(),
    ),
);
const homeUgOrderByName = new Map(
    [...featuredHomeUgNames, ...homeAddedUgColleges.map((college) => college.name)]
        .map((name, index) => [name.trim().toLocaleLowerCase(), index]),
);
const orderCollegeListings = (colleges, level) =>
    level === "UG"
        ? [...colleges].sort((a, b) => {
              const aName = String(a.name || "").trim().toLocaleLowerCase();
              const bName = String(b.name || "").trim().toLocaleLowerCase();
              const aOrder = homeUgOrderByName.get(aName) ?? Number.MAX_SAFE_INTEGER;
              const bOrder = homeUgOrderByName.get(bName) ?? Number.MAX_SAFE_INTEGER;
              return aOrder - bOrder || aName.localeCompare(bName);
          })
        : colleges;
const indianStatesAndTerritories = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat",
    "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh",
    "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
    "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh",
    "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands", "Chandigarh",
    "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh",
    "Lakshadweep", "Puducherry",
];
const stateByCollegeCity = {
    Ahmedabad: "Gujarat", Aligarh: "Uttar Pradesh", Bareilly: "Uttar Pradesh", Bengaluru: "Karnataka",
    Bhopal: "Madhya Pradesh", Dehradun: "Uttarakhand", Dewas: "Madhya Pradesh", Gandhinagar: "Gujarat",
    "Greater Noida": "Uttar Pradesh", Gurugram: "Haryana", Hyderabad: "Telangana", Indore: "Madhya Pradesh",
    Jaipur: "Rajasthan", Kanpur: "Uttar Pradesh", Karjat: "Maharashtra", Kolkata: "West Bengal",
    Lucknow: "Uttar Pradesh", Manipal: "Karnataka", Mathura: "Uttar Pradesh", Meerut: "Uttar Pradesh",
    Mehsana: "Gujarat", Mohali: "Punjab", Mumbai: "Maharashtra", "Navi Mumbai": "Maharashtra",
    "New Delhi": "Delhi", Noida: "Uttar Pradesh", Panipat: "Haryana", Phagwara: "Punjab", Pune: "Maharashtra",
    Rajkot: "Gujarat", Sonipat: "Haryana", Surat: "Gujarat", Udaipur: "Rajasthan", Ujjain: "Madhya Pradesh",
    Vadodara: "Gujarat", Varanasi: "Uttar Pradesh", Verna: "Goa",
};
const collegeState = (college) => {
    if (college.state) return college.state;
    const city = String(college.city || "");
    const suffixState = city.match(/,\s*([^,]+)$/)?.[1];
    if (suffixState && indianStatesAndTerritories.includes(suffixState)) return suffixState;
    return stateByCollegeCity[city] || "";
};
const collegeLevel = (college) => {
    const name = String(college.name || "").trim().toLocaleLowerCase();
    if (homeUgNames.has(name)) return "UG";
    const level = collegeLevelByName.get(college.name);
    if (level) return level;
    const code = String(college.directoryCode || "").toUpperCase();
    return code.includes("-PG-") || !code.includes("-UG-") ? "PG" : "UG";
};
const esc = (v = "") =>
    String(v).replace(
        /[&<>"']/g,
        (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
const validWebsite = (value) => {
    if (!value) return "";
    const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    try {
        const url = new URL(candidate);
        return /\.[a-z]{2,}$/i.test(url.hostname) ? url.href : "";
    } catch {
        return "";
    }
};
const validOfficialDomain = (value) => {
    if (!value) return "";
    const raw = String(value).trim();
    if (/^https?:\/\//i.test(raw)) {
        try {
            const parsed = new URL(raw);
            if (parsed.pathname !== "/" || parsed.search || parsed.hash) return "";
        } catch {
            return "";
        }
    }
    return validWebsite(raw);
};
const usableCampusPhoto = (value) =>
    value &&
    !/(?:blank\.gif|placeholder|no[-_]?image|facebook\.com\/tr|campus[-_]?placement|accreditation|blog\.png|\/logo\.?|logo[-_])/i.test(
        value,
    )
        ? String(value).replaceAll("&amp;", "&")
        : "";
const isPhysicalInstitution = (item) =>
    !/(?:-SERVICE-|-ONLINE-|-NEEDS-)/i.test(String(item.directoryCode || ""));
const facts = (item) => {
    const site = siteData[item.directoryCode] || {};
    const website = validWebsite(item.website) || validOfficialDomain(site.officialDomain);
    const image =
        usableCampusPhoto(photoData[item.directoryCode]) ||
        usableCampusPhoto(item.coverImageUrl) ||
        usableCampusPhoto(site.campusImage) ||
        "";
    const photoSource = photoSourceData[item.directoryCode]?.sourceUrl || image;
    const photoSourceLabel = photoSourceData[item.directoryCode]?.label || "Open image source";
    return {
        website,
        image,
        photoSource,
        photoSourceLabel,
        description:
            item.description ||
            site.description ||
            "Visit the institution’s official " +
                "website for current programmes and " +
                "admissions information.",
    };
};

export function CollegesPage() {
    return `<main class="college-discovery-page college-home-page">
        <section class="college-discovery-hero" aria-labelledby="college-discovery-title">
            <div class="college-hero-copy"><span class="college-eyebrow">COLLEGE DISCOVERY</span><h1 id="college-discovery-title">Colleges in India: Explore &amp; Compare Institutions</h1><p>Browse college and university listings across India. Search by institution, city or course, then explore undergraduate and postgraduate directories.</p>
                <div class="institution-search-widget college-hero-search-widget"><form class="college-hero-search" data-college-search data-institution-search data-search-suggestions-id="college-hero-suggestions" data-search-results-id="college-hero-results"><span aria-hidden="true">⌕</span><input name="q" type="search" placeholder="Search colleges, universities or courses" aria-label="Search colleges, universities or courses" autocomplete="off"><button type="submit">Search colleges <span>→</span></button></form><div id="college-hero-suggestions" class="institution-search-suggestions-list college-hero-suggestions" role="listbox" aria-label="College suggestions" hidden></div><div id="college-hero-results" class="institution-search-results" aria-live="polite" hidden></div></div>
            </div>
            <div class="college-hero-image" role="img" aria-label="University campus" style="background-image:linear-gradient(180deg,rgba(7,28,56,.04),rgba(7,28,56,.68)),url('${esc(photoData["EC-IN-PG-IIMB"] || "")}')"><span>Find a campus that moves you forward</span></div>
        </section>
        <section class="college-directory-intro" aria-labelledby="college-directory-intro-title">
            <div class="college-directory-intro-copy">
                <span class="college-eyebrow">THE COLLEGE DIRECTORY</span>
                <h2 id="college-directory-intro-title">Explore colleges and universities by study level</h2>
                <p>Use the directory to discover institutions, compare the information currently available and send an enquiry. Listings are a starting point: courses, eligibility, approvals, fees and admission dates can differ by programme and campus.</p>
            </div>
            <div class="college-directory-checklist">
                <h3>Before you apply</h3>
                <ul>
                    <li>Confirm the exact programme and degree-awarding institution.</li>
                    <li>Check current recognition, approvals and affiliation.</li>
                    <li>Verify eligibility, total fees, deadlines and placement reports directly.</li>
                </ul>
            </div>
        </section>
        <section class="college-home-listing" aria-labelledby="college-home-ug-title">
            <div class="college-home-listing-heading"><div><span class="college-eyebrow">01 · UNDERGRADUATE</span><h2 id="college-home-ug-title">Explore UG Colleges</h2><p class="college-home-count" data-college-home-count="ug" aria-live="polite">Loading listings…</p></div><a href="/colleges/ug/">Open UG directory <span>→</span></a></div>
            <div class="college-results-grid college-home-card-grid" data-college-home-ug><p class="college-directory-loading">Loading UG colleges…</p></div>
            <button class="college-home-show-more" type="button" data-show-more="ug" hidden>Show more UG colleges <span>↓</span></button>
        </section>
        <section class="college-home-listing college-home-pg-listing" aria-labelledby="college-home-pg-title">
            <div class="college-home-listing-heading"><div><span class="college-eyebrow">02 · POSTGRADUATE</span><h2 id="college-home-pg-title">Explore PG Colleges</h2><p class="college-home-count" data-college-home-count="pg" aria-live="polite">Loading listings…</p></div><a href="/colleges/pg/">Open PG directory <span>→</span></a></div>
            <div class="college-results-grid college-home-card-grid" data-college-home-pg><p class="college-directory-loading">Loading PG colleges…</p></div>
            <button class="college-home-show-more" type="button" data-show-more="pg" hidden>Show more PG colleges <span>↓</span></button>
        </section>
        <div class="college-compare-dock college-home-compare-dock" data-college-home-compare hidden></div>
    </main>`;
}

export function CollegeDirectoryPage(level = "UG") {
    const isPostgraduate = level === "PG";
    const title = isPostgraduate
        ? "Postgraduate Colleges in India"
        : "Undergraduate Colleges in India";
    const intro = isPostgraduate
        ? "Browse postgraduate institution listings by name, state and institution type. Check the exact master's, management or other postgraduate programme, entry requirements and study location with the institution before applying."
        : "Browse undergraduate institution listings by name, state and institution type. Check the exact bachelor's programme, subject availability, eligibility and campus details with the institution before applying.";
    return `<main class="college-discovery-page college-directory-page" data-college-directory data-level="${level}">
        <section class="college-directory-heading"><a class="college-back-link" href="/colleges/">← All colleges in India</a><div><span class="college-eyebrow">${isPostgraduate ? "POSTGRADUATE" : "UNDERGRADUATE"} DIRECTORY</span><h1>${title}</h1><p>${intro}</p></div></section>
        <nav class="college-level-tabs" aria-label="Study level"><a class="${level === "UG" ? "active" : ""}" href="/colleges/ug/"${level === "UG" ? ' aria-current="page"' : ""}>UG Colleges</a><a class="${level === "PG" ? "active" : ""}" href="/colleges/pg/"${level === "PG" ? ' aria-current="page"' : ""}>PG Colleges</a></nav>
        <section class="college-filter-panel" aria-label="College search and filters"><form data-college-filter-form>
            <label class="college-search-field"><span>Search</span><div class="college-directory-search-wrap"><input name="q" type="search" placeholder="College, university or course" autocomplete="off" aria-autocomplete="list" aria-expanded="false" aria-controls="college-directory-suggestions"><div id="college-directory-suggestions" class="college-directory-suggestions" role="listbox" hidden></div></div></label>
            <label><span>State</span><select name="state"><option value="">All states</option></select></label>

            <label><span>Institution type</span><select name="type"><option value="">All types</option><option value="UNIVERSITY">University</option><option value="COLLEGE">College</option><option value="INSTITUTION">Institution</option></select></label>

            <button class="college-filter-submit" type="submit">Search colleges <span>→</span></button><button class="college-clear-filters" type="reset">Clear filters</button>
        </form><p class="college-filter-note">Use these filters to narrow the listings. Confirm programme availability, approvals, eligibility, fees and current admissions on the institution’s official website.</p></section>
        <section class="college-results-section"><div class="college-results-heading"><div><span class="college-eyebrow">STEPINSTUDENTS DIRECTORY</span><h2>${isPostgraduate ? "Explore postgraduate institutions" : "Explore undergraduate institutions"}</h2></div><p data-college-results-count aria-live="polite">Loading directory…</p></div><div class="college-results-grid" data-college-results aria-live="polite"></div><div class="college-pagination" data-college-pagination></div></section>
        <section class="college-directory-guidance" aria-labelledby="college-directory-guidance-title"><h2 id="college-directory-guidance-title">What to check when comparing ${isPostgraduate ? "postgraduate" : "undergraduate"} colleges</h2><div class="college-directory-guidance-grid"><article><h3>Programme details</h3><p>Confirm the exact degree or diploma, subject, campus, duration and mode of study.</p></article><article><h3>Recognition and eligibility</h3><p>Check the degree-awarding body, relevant approvals, admission criteria and entrance requirements.</p></article><article><h3>Fees and outcomes</h3><p>Ask for the complete fee schedule and the latest programme-level placement or outcome report, where applicable.</p></article></div></section>
        <div class="college-compare-dock" data-college-compare hidden></div>
    </main>`;
}

export function CollegeDetailPage(id) {
    return `<main class="college-discovery-page college-detail-page" data-college-detail="${esc(id)}"><div class="college-detail-content"><span class="college-eyebrow">COLLEGE PROFILE</span><h1>Loading institution…</h1></div></main>`;
}

function card(item, index, level) {
    const { website, image, photoSource, photoSourceLabel, description } = facts(item);
    const location = [item.city, item.state].filter(Boolean).join(", ") || "Location not listed";
    const programs = String(item.popularCourses || "").trim() || "Programme details not listed";
    const imageMarkup = image
        ? `<img src="${esc(image)}" loading="lazy" alt="${esc(item.name)} campus" onerror="this.remove()">`
        : "";
    return `<article class="college-directory-card" data-college-id="${esc(item.id)}" data-college-name="${esc(item.name)}" data-college-location="${esc(location)}" data-college-type="${esc(item.type || "Institution")}" data-college-level="${esc(level)}" data-college-programs="${esc(programs)}" data-college-overview="${esc(description)}" data-college-website="${esc(website)}"><div class="college-card-media">${imageMarkup}<span class="college-card-initials">${esc(
        (item.name || "C")
            .split(/\s+/)
            .slice(0, 2)
            .map((x) => x[0])
            .join("")
            .toUpperCase(),
    )}</span><span class="college-card-location">⌖ ${esc(location)}</span></div><div class="college-card-content"><div class="college-card-meta"><span>${esc(String(item.type || "Institution").toLowerCase())}</span><span>${level}</span></div><h3>${esc(item.name)}</h3><p class="college-card-programs">${esc(programs)}</p><div class="college-card-actions"><button class="college-button college-button-primary" type="button" data-open-college-details>Explore college <span>›</span></button><button class="college-button" type="button" data-open-college-enquiry>Enquiry <span>→</span></button><button class="college-compare-button" type="button" data-compare-id="${esc(item.id)}">Compare <span>＋</span></button></div></div></article>`;
}

function bindDirectory(root) {
    const level = root.dataset.level;
    const grid = root.querySelector("[data-college-results]");
    const form = root.querySelector("[data-college-filter-form]");
    const count = root.querySelector("[data-college-results-count]");
    const pagination = root.querySelector("[data-college-pagination]");
    const dock = root.querySelector("[data-college-compare]");
    const queryInput = form.elements.q;
    const suggestions = root.querySelector("#college-directory-suggestions");
    let colleges = [];
    let page = 1;
    const pageSize = 12;
    const chosen = new Set();
    const hideSuggestions = () => {
        suggestions.hidden = true;
        suggestions.replaceChildren();
        queryInput.setAttribute("aria-expanded", "false");
    };
    const updateSuggestions = () => {
        const query = queryInput.value.trim().toLocaleLowerCase();
        if (query.length < 2 || !colleges.length) return hideSuggestions();
        const matches = colleges.filter((item) => {
            if (!isPhysicalInstitution(item)) return false;
            const matchesLevel = collegeLevel(item) === level;
            const searchable = `${item.name || ""} ${item.city || ""} ${item.state || ""} ${item.popularCourses || ""}`.toLocaleLowerCase();
            return matchesLevel && searchable.includes(query);
        }).slice(0, 8);
        if (!matches.length) return hideSuggestions();
        suggestions.innerHTML = matches.map((item, index) =>
            `<button type="button" class="college-directory-suggestion" role="option" aria-selected="false" id="college-directory-suggestion-${index}" data-suggestion-id="${esc(item.id)}"><strong>${esc(item.name)}</strong><span>${esc([item.city, item.state].filter(Boolean).join(", ") || "Location not listed")}</span></button>`,
        ).join("");
        suggestions.hidden = false;
        queryInput.setAttribute("aria-expanded", "true");
    };
    queryInput.addEventListener("input", updateSuggestions);
    queryInput.addEventListener("keydown", (event) => {
        if (event.key === "Escape") hideSuggestions();
        if (event.key === "Enter" && !suggestions.hidden) {
            const option = suggestions.querySelector("[data-suggestion-id]");
            if (option) {
                event.preventDefault();
                option.click();
            }
        }
    });
    form.addEventListener("reset", hideSuggestions);
    const params = () => Object.fromEntries(new FormData(form).entries());
    const updateOptions = () => {
        const stateSelect = form.elements.state;
        stateSelect.innerHTML = `<option value="">All states</option>${indianStatesAndTerritories.map((state) => `<option value="${esc(state)}">${esc(state)}</option>`).join("")}`;
    };
    const apply = () => {
        const f = params();
        const filteredColleges = colleges.filter((c) => {
            if (!isPhysicalInstitution(c)) return false;
            const site = facts(c);
            const hay = [
                c.name,
                c.city,
                c.state,
                c.type,
                c.popularCourses,
                c.description,
                site.description,
            ]
                .join(" ")
                .toLowerCase();
            const matchesLevel = collegeLevel(c) === level;
            const ownerText =
                `${c.type || ""} ${c.description || ""} ${c.dataNote || ""}`.toLowerCase();
            return (
                matchesLevel &&
                (!f.q || hay.includes(f.q.toLowerCase())) &&
                (!f.state || collegeState(c) === f.state) &&
                (!f.city || c.city === f.city) &&
                (!f.course ||
                    String(c.popularCourses || "")
                        .toLowerCase()
                        .includes(f.course.toLowerCase())) &&
                (!f.type || c.type === f.type) &&
                (!f.ownership || ownerText.includes(f.ownership))
            );
        });
        const list = orderCollegeListings(filteredColleges, level);
        const pages = Math.max(1, Math.ceil(list.length / pageSize));
        page = Math.min(page, pages);
        count.textContent = `${list.length} ${list.length === 1 ? "institution" : "institutions"} found`;
        grid.innerHTML =
            list
                .slice((page - 1) * pageSize, page * pageSize)
                .map((c) => card(c, 0, level))
                .join("") ||
            `<div class="college-empty-state"><span>⌕</span><h3>No institutions match these filters</h3><p>Try clearing a filter or searching with a broader term.</p></div>`;
        pagination.innerHTML =
            pages > 1
                ? `<button type="button" data-page="${page - 1}" ${page === 1 ? "disabled" : ""}>← Previous</button><span>Page ${page} of ${pages}</span><button type="button" data-page="${page + 1}" ${page === pages ? "disabled" : ""}>Next →</button>`
                : "";
        grid.querySelectorAll("[data-compare-id]").forEach((button) => {
            const selected = chosen.has(Number(button.dataset.compareId));
            button.setAttribute("aria-pressed", String(selected));
            button.classList.toggle("is-selected", selected);
            button.innerHTML = selected ? "Added ✓" : "Compare <span>＋</span>";
        });
        updateDock();
    };
    const searchParams = new URLSearchParams(location.search);
    const initialQuery = searchParams.get("q");
    if (initialQuery) form.elements.q.value = initialQuery;
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        page = 1;
        apply();
    });
    form.elements.state.addEventListener("change", () => {
        page = 1;
        apply();
    });
    form.addEventListener("reset", () =>
        setTimeout(() => {
            page = 1;
            apply();
        }, 0),
    );
    root.addEventListener("click", (e) => {
        const suggestion = e.target.closest("[data-suggestion-id]");
        if (suggestion) {
            const item = colleges.find((college) => String(college.id) === suggestion.dataset.suggestionId);
            hideSuggestions();
            if (item) {
                const template = document.createElement("template");
                template.innerHTML = card(item, 0, level).trim();
                openCollegeDetails(template.content.firstElementChild);
            }
            return;
        }
        const pager = e.target.closest("[data-page]");
        if (pager) {
            page = Number(pager.dataset.page);
            apply();
            return;
        }
        const cmp = e.target.closest("[data-compare-id]");
        if (cmp) {
            const id = Number(cmp.dataset.compareId);
            chosen.has(id) ? chosen.delete(id) : chosen.size < 3 && chosen.add(id);
            apply();
            return;
        }
        if (e.target.closest("[data-clear-compare]")) {
            chosen.clear();
            apply();
            return;
        }
        if (e.target.closest("[data-show-compare]")) {
            showCompare(colleges.filter((c) => chosen.has(Number(c.id))));
        }
    });
    fetch(api)
        .then((r) => {
            if (!r.ok) throw new Error("The college directory could not be loaded.");
            return r.json();
        })
        .then((data) => {
            colleges = Array.isArray(data) ? data : [];
            updateOptions();
            apply();
            if (searchParams.get("enquire") === "1" && initialQuery) {
                const target = colleges.find(
                    (c) =>
                        String(c.name || "")
                            .trim()
                            .toLocaleLowerCase() === initialQuery.trim().toLocaleLowerCase(),
                );
                const targetCard =
                    target &&
                    [...grid.querySelectorAll("[data-college-id]")].find(
                        (node) => Number(node.dataset.collegeId) === Number(target.id),
                    );
                targetCard?.querySelector("[data-open-college-enquiry]")?.click();
            }
        })
        .catch(() => {
            count.textContent = "Directory unavailable";
            grid.innerHTML = `<div class="college-empty-state"><h3>We couldn't load the college directory</h3><p>Check your connection and try again.</p><button type="button" data-retry-colleges>Retry</button></div>`;
        });
    root.addEventListener("click", (e) => {
        if (e.target.closest("[data-retry-colleges]")) {
            grid.innerHTML = "";
            count.textContent = "Loading directory…";
            fetch(api)
                .then((r) => r.json())
                .then((data) => {
                    colleges = Array.isArray(data) ? data : [];
                    updateOptions();
                    apply();
                })
                .catch(() => {
                    count.textContent = "Directory unavailable";
                });
        }
    });
    function updateDock() {
        const selected = colleges.filter((c) => chosen.has(Number(c.id)));
        dock.hidden = !selected.length;
        dock.innerHTML = selected.length
            ? `<span>${selected.length} selected</span><strong>${selected.map((c) => esc(c.name)).join(" · ")}</strong><button type="button" data-clear-compare>Clear</button>${selected.length >= 2 ? `<button type="button" data-show-compare>Compare selected</button>` : `<small>Select one more institution to compare.</small>`}`
            : "";
    }
}

function showCompare(items) {
    const modal = document.createElement("div");
    modal.className = "college-compare-modal";
    const assessmentCell = (college, key, label) => {
        const value = collegeDirectoryByName.get(college.name)?.assessment?.[key];
        return value
            ? `<span title="${esc(value)}">${esc(shortAssessmentText(value, label))}</span>`
            : "Not listed";
    };
    const rows = [
        ["Location", (college) => esc([college.city, college.state].filter(Boolean).join(", ") || "Not listed")],
        ["Institution type", (college) => esc(college.type || "Not listed")],
        ["Study level", (college) => esc(collegeLevel(college))],
        ["Accreditation", (college) => assessmentCell(college, "recognitionAccreditation", "Accreditation")],
        ["Placements", (college) => assessmentCell(college, "placementRecord", "Placements")],
        ["Course & syllabus", (college) => assessmentCell(college, "courseQuality", "Course & syllabus")],
        ["Faculty", (college) => assessmentCell(college, "faculty", "Faculty")],
        ["Facilities", (college) => assessmentCell(college, "facilities", "Facilities")],
        ["Location & safety", (college) => assessmentCell(college, "locationSafety", "Location & safety")],
        ["Internships", (college) => assessmentCell(college, "internships", "Internships")],
        ["Reviews", (college) => assessmentCell(college, "studentReviews", "Reviews")],
        ["Confidence", (college) => assessmentCell(college, "dataConfidence", "Confidence")],
    ];
    modal.innerHTML = `<section role="dialog" aria-modal="true" aria-label="Compare colleges"><button class="college-modal-close" aria-label="Close">×</button><span class="college-eyebrow">SIDE BY SIDE</span><h2>Compare institutions</h2><p class="college-compare-note">Directory notes are indicative and are not official ratings, rankings or verified outcome data. Confirm programme-specific details with each institution.</p><div class="college-comparison-table-wrap"><table class="college-comparison-table"><thead><tr><th scope="col">Compare by</th>${items.map((college) => `<th scope="col">${esc(college.name)}</th>`).join("")}</tr></thead><tbody>${rows
        .map(
            ([label, getValue]) =>
                `<tr><th scope="row">${esc(label)}</th>${items.map((college) => `<td>${getValue(college)}</td>`).join("")}</tr>`,
        )
        .join("")}</tbody></table></div></section>`;
    modal.addEventListener("click", (e) => {
        if (e.target === modal || e.target.closest(".college-modal-close")) modal.remove();
    });
    document.body.append(modal);
}

function shortAssessmentText(value, label = "") {
    const text = String(value || "")
        .replace(/\s*\(General estimate - confirm with college\.\)\s*/gi, "")
        .replace(/\s+/g, " ")
        .trim();
    const summaries = {
        Accreditation: [
            [/^Technical institute/i, "AICTE approval; verify affiliation & branch-wise NBA status."],
            [/general\/vocational type/i, "Verify UGC recognition and university affiliation."],
            [/Central\/national institution created by Act/i, "National institution; UGC-funded. Check NAAC grade."],
            [/Statutory autonomous institute/i, "Autonomous institute awarding its own degrees."],
            [/Institute of National Importance/i, "Institute of National Importance; IIT-awarded degrees."],
            [/Management institute - PGDM/i, "Verify AICTE approval for PGDM and MBA affiliation."],
            [/UGC-recognised university/i, "UGC-recognised; verify programme-specific approvals."],
            [/Private\/state university/i, "Verify UGC recognition and programme approvals."],
        ],
        Placements: [
            [/Varies a lot by college/i, "Varies by department; check placement data."],
            [/Moderate to good, varies by program/i, "Moderate–good; varies by programme and campus."],
            [/Among the best in India/i, "Top-tier; near-100% placement (verify latest data)."],
            [/Strong; high placement for M\.Tech/i, "Strong for M.Tech/MBA; check the latest report."],
            [/Moderate; IT services and core firms/i, "Moderate; IT and core recruiters."],
            [/Moderate; local and regional recruiters/i, "Moderate; local and regional recruiters."],
            [/Moderate; law firms, corporate legal teams/i, "Moderate; law firms and corporate legal teams."],
            [/mass-recruiter IT\/BFSI\/sales roles/i, "Moderate; IT, BFSI and sales roles."],
            [/sales, marketing, BFSI and operations/i, "Moderate; sales, marketing, BFSI and operations."],
        ],
        "Course & syllabus": [
            [/AICTE\/university-prescribed syllabus/i, "AICTE/university syllabus; electives and practical labs."],
            [/Affiliated-university syllabus with some skill add-ons/i, "Affiliated syllabus with skill add-ons."],
            [/Academically strong, research-oriented syllabus/i, "Strong research focus; reviewed by academic councils."],
            [/Industry-aligned, with specialisation options/i, "Industry-aligned; PG specialisations vary by department."],
            [/Rigorous 2-year PGP/i, "2-year PGP; broad electives and case-based learning."],
            [/Research-oriented, updated curriculum with many electives/i, "Research-focused curriculum with broad electives."],
            [/UG\/PG programs with some specialisation choices/i, "UG/PG specialisations; updated every 2–3 years."],
            [/2-year PGDM\/MBA with functional specialisations/i, "PGDM/MBA specialisations with case-based learning."],
            [/BCI-prescribed law curriculum/i, "BCI law curriculum; moot court and clinical learning."],
        ],
    };
    const summary = summaries[label]?.find(([pattern]) => pattern.test(text))?.[1];
    if (summary) return summary;
    if (text.length <= 64) return text;
    const sentenceEnd = text.search(/[.!?]\s/);
    const firstSentence = sentenceEnd >= 0 ? text.slice(0, sentenceEnd + 1) : text;
    if (firstSentence.length <= 64) return firstSentence;
    const cutAt = firstSentence.lastIndexOf(" ", 61);
    return `${firstSentence.slice(0, cutAt > 0 ? cutAt : 61).trimEnd()}…`;
}

function openCollegeDetails(cardElement) {
    const modal = document.createElement("div");
    modal.className = "college-compare-modal college-profile-modal";
    const name = cardElement.dataset.collegeName;
    const image = cardElement.querySelector(".college-card-media img")?.src;
    const website = cardElement.dataset.collegeWebsite;
    const assessment = collegeDirectoryByName.get(name)?.assessment;
    const assessmentFields = [
        ["Accreditation", assessment?.recognitionAccreditation],
        ["Placements", assessment?.placementRecord],
        ["Course & syllabus", assessment?.courseQuality],
        ["Faculty", assessment?.faculty],
        ["Labs & facilities", assessment?.facilities],
        ["Location & safety", assessment?.locationSafety],
        ["Internships", assessment?.internships],
        ["Reviews", assessment?.studentReviews],
        ["Confidence", assessment?.dataConfidence],
    ].filter(([, value]) => value);
    const assessmentMarkup = assessmentFields.length
        ? `<section class="college-profile-assessment"><div class="college-profile-assessment-heading"><h3>College assessment</h3><p>These are indicative directory notes, not official ratings or verified outcome data. Confirm each claim with the institution.</p></div><div class="college-profile-assessment-grid">${assessmentFields
              .map(
                  ([label, value]) =>
                      `<details class="college-profile-assessment-card"><summary><span class="college-profile-assessment-label">${esc(label)}</span><span class="college-profile-assessment-preview">${esc(shortAssessmentText(value, label))}</span></summary><p>${esc(value)}</p></details>`,
              )
              .join("")}</div></section>`
        : "";
    const programmeDetails =
        cardElement.dataset.collegePrograms === "Programme details not listed" &&
        assessment?.courseQuality
            ? "Course and syllabus notes below"
            : cardElement.dataset.collegePrograms;
    modal.innerHTML = `<section role="dialog" aria-modal="true" aria-label="${esc(name)} details"><button class="college-modal-close" type="button" aria-label="Close details">×</button>${image ? `<img class="college-profile-modal-image" src="${esc(image)}" alt="${esc(name)} campus">` : ""}<span class="college-eyebrow">COLLEGE PROFILE</span><h2>${esc(name)}</h2><p class="college-profile-location">${esc(cardElement.dataset.collegeLocation)}</p><dl class="college-profile-facts"><div><dt>Institution</dt><dd>${esc(cardElement.dataset.collegeType)}</dd></div><div><dt>Study level</dt><dd>${esc(cardElement.dataset.collegeLevel)}</dd></div><div><dt>Programmes</dt><dd>${esc(programmeDetails)}</dd></div></dl><section class="college-profile-overview"><h3>Overview</h3><p>${esc(cardElement.dataset.collegeOverview)}</p></section>${assessmentMarkup}<div class="college-profile-actions">${website ? `<a class="college-button" href="${esc(website)}" target="_blank" rel="noopener noreferrer">Official website ↗</a>` : ""}<button class="college-button college-button-primary" type="button" data-profile-enquiry>Enquiry →</button></div></section>`;
    modal.addEventListener("click", (event) => {
        if (event.target === modal || event.target.closest(".college-modal-close")) modal.remove();
    });
    modal.querySelector("[data-profile-enquiry]").addEventListener("click", () => {
        modal.remove();
        openCollegeEnquiry(cardElement);
    });
    document.body.append(modal);
}

function openCollegeEnquiry(cardElement) {
    const modal = document.createElement("div");
    modal.className = "college-compare-modal college-profile-modal";
    modal.innerHTML = `<section role="dialog" aria-modal="true" aria-label="Enquire with ${esc(cardElement.dataset.collegeName)}"><button class="college-modal-close" type="button" aria-label="Close enquiry">×</button><span class="college-eyebrow">STUDENT ENQUIRY</span><h2>Enquire with ${esc(cardElement.dataset.collegeName)}</h2><p class="college-enquiry-intro">Enter your details and the college can respond to your enquiry.</p><form class="college-lead-form" data-college-lead-form><input type="hidden" name="institutionId" value="${esc(cardElement.dataset.collegeId)}"><label>Full name<input name="name" maxlength="120" autocomplete="name" required></label><div class="college-lead-form-row"><label>Email<input name="email" type="email" maxlength="180" autocomplete="email" required></label><label>Phone number<input name="phone" type="tel" maxlength="40" autocomplete="tel" required></label></div><label>Course of interest<input name="course" maxlength="160" placeholder="e.g. Computer Science" required></label><label>Message<textarea name="message" rows="3" maxlength="2000" placeholder="What would you like to know?" required></textarea></label><label class="college-lead-consent"><input name="consent" type="checkbox" value="true" required><span>I agree to share these details and this enquiry with the college so it can respond.</span></label><button class="college-button college-button-primary" type="submit">Submit enquiry</button><p class="college-lead-feedback" role="status" aria-live="polite"></p></form></section>`;
    modal.addEventListener("click", (event) => {
        if (event.target === modal || event.target.closest(".college-modal-close")) modal.remove();
    });
    modal.querySelector("[data-college-lead-form]").addEventListener("submit", async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const status = form.querySelector(".college-lead-feedback");
        const submit = form.querySelector("[type=submit]");
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        data.institutionId = Number(data.institutionId);
        data.consent = formData.get("consent") === "true";
        data.contactSharingConsent = false;
        submit.disabled = true;
        status.textContent = "Sending your enquiry…";
        try {
            const result = await submitCollegeEnquiry(data);
            status.textContent = result.message || "Your enquiry has been submitted.";
            form.reset();
        } catch (error) {
            status.textContent =
                error.message || "We couldn't submit your enquiry. Please try again.";
        } finally {
            submit.disabled = false;
        }
    });
    document.body.append(modal);
    modal.querySelector("input[name=name]").focus();
}

export function initCollegeDiscoveryPage() {
    if (!document.documentElement.dataset.collegeRecommendationBound) {
        document.documentElement.dataset.collegeRecommendationBound = "true";
        document.addEventListener("college-recommendation-select", (event) => {
            const item = event.detail?.item;
            if (!item) return;
            const level = /postgraduate|master|phd/i.test(String(item.popularCourses || "")) ? "PG" : "UG";
            const template = document.createElement("template");
            template.innerHTML = card(item, 0, level).trim();
            openCollegeDetails(template.content.firstElementChild);
        });
    }
    if (!document.documentElement.dataset.collegeImageFallbackBound) {
        document.documentElement.dataset.collegeImageFallbackBound = "true";
        document.addEventListener(
            "error",
            (event) => {
                if (
                    event.target instanceof HTMLImageElement &&
                    event.target.matches(".college-card-media img")
                )
                    event.target.remove();
            },
            true,
        );
    }
    const directory = document.querySelector("[data-college-directory]");
    if (directory) bindDirectory(directory);
    // The shared institution-search module handles the college hero form. Do not
    // redirect every query to UG: postgraduate queries must remain searchable.
    const homeUG = document.querySelector("[data-college-home-ug]");
    const homePG = document.querySelector("[data-college-home-pg]");
    const homeCompareDock = document.querySelector("[data-college-home-compare]");
    const homeCompared = new Set();
    let homeCollegeCatalog = [];
    const updateHomeCompareDock = () => {
        if (!homeCompareDock) return;
        const selected = homeCollegeCatalog.filter((item) => homeCompared.has(String(item.id)));
        homeCompareDock.hidden = selected.length === 0;
        homeCompareDock.innerHTML = selected.length
            ? `<span>${selected.length} selected</span><strong>${selected.map((item) => esc(item.name)).join(" · ")}</strong><button type="button" data-home-clear-compare>Clear</button>${selected.length > 1 ? `<button type="button" data-home-show-compare>Compare selected</button>` : `<small>Select one more institution to compare.</small>`}`
            : "";
    };
    document.querySelector(".college-home-page")?.addEventListener("click", (event) => {
        const compareButton = event.target.closest?.("[data-compare-id]");
        if (compareButton) {
            const id = String(compareButton.dataset.compareId);
            if (homeCompared.has(id)) homeCompared.delete(id);
            else if (homeCompared.size < 3) homeCompared.add(id);
            const selected = homeCompared.has(id);
            compareButton.setAttribute("aria-pressed", String(selected));
            compareButton.classList.toggle("is-selected", selected);
            compareButton.innerHTML = selected ? "Added ✓" : "Compare <span>＋</span>";
            updateHomeCompareDock();
            return;
        }
        if (event.target.closest?.("[data-home-clear-compare]")) {
            homeCompared.clear();
            document.querySelectorAll(".college-home-page [data-compare-id]").forEach((button) => {
                button.setAttribute("aria-pressed", "false");
                button.classList.remove("is-selected");
                button.innerHTML = "Compare <span>＋</span>";
            });
            updateHomeCompareDock();
        } else if (event.target.closest?.("[data-home-show-compare]")) {
            showCompare(homeCollegeCatalog.filter((item) => homeCompared.has(String(item.id))));
        }
    });
    if (!document.documentElement.dataset.collegeCardActionsBound) {
        document.documentElement.dataset.collegeCardActionsBound = "true";
        document.addEventListener("click", (event) => {
            const button = event.target.closest?.(
                "[data-open-college-details], [data-open-college-enquiry]",
            );
            if (button) {
                const cardElement = button.closest("[data-college-id]");
                if (!cardElement) return;
                if (button.hasAttribute("data-open-college-details"))
                    openCollegeDetails(cardElement);
                else openCollegeEnquiry(cardElement);
            }
        });
    }
    if (homeUG || homePG)
        fetch(api)
            .then((r) => {
                if (!r.ok) throw new Error("Directory unavailable");
                return r.json();
            })
            .then((items) => {
                const colleges = Array.isArray(items) ? items.filter(isPhysicalInstitution) : [];
                homeCollegeCatalog = colleges;
                updateHomeCompareDock();
                const homeLists = {};
                const draw = (container, level) => {
                    if (!container) return;
                    const levelColleges = colleges.filter(
                        (c) => isPhysicalInstitution(c) && collegeLevel(c) === level,
                    );
                    const matches = orderCollegeListings(levelColleges, level);
                    const initialVisible = Math.min(matches.length, level === "UG" ? 8 : 6);
                    homeLists[level] = { container, matches, initialVisible, visible: initialVisible };
                    const more = document.querySelector(
                        `[data-show-more="${level.toLowerCase()}"]`,
                    );
                    const count = document.querySelector(
                        `[data-college-home-count="${level.toLowerCase()}"]`,
                    );
                    const render = () => {
                        container.innerHTML = matches.length
                            ? matches
                                  .slice(0, homeLists[level].visible)
                                  .map((c) => card(c, 0, level))
                                  .join("")
                            : `<div class="college-empty-state"><h3>No ${level} college listings are available</h3><p>Institution records will appear here when available.</p></div>`;
                        if (count) {
                            count.textContent = matches.length
                                ? `${matches.length} ${level} colleges · showing ${Math.min(homeLists[level].visible, matches.length)}`
                                : `No ${level} college listings available`;
                        }
                        if (more) {
                            more.hidden = matches.length <= homeLists[level].visible;
                            more.innerHTML =
                                homeLists[level].visible >= matches.length
                                    ? `Show fewer ${level} colleges <span>↑</span>`
                                    : `Show more ${level} colleges (${matches.length - homeLists[level].visible} remaining) <span>↓</span>`;
                        }
                    };
                    more?.addEventListener("click", () => {
                        homeLists[level].visible =
                            homeLists[level].visible >= matches.length
                                ? homeLists[level].initialVisible
                                : Math.min(matches.length, homeLists[level].visible + 8);
                        render();
                    });
                    render();
                };
                draw(homeUG, "UG");
                draw(homePG, "PG");
            })
            .catch(() =>
                [homeUG, homePG].filter(Boolean).forEach((container) => {
                    container.innerHTML = `<div class="college-empty-state"><h3>College listings are temporarily unavailable</h3><p>Please try again in a moment.</p></div>`;
                }),
            );
    const detail = document.querySelector("[data-college-detail]");
    if (detail)
        fetch(`${api}/${encodeURIComponent(detail.dataset.collegeDetail)}`)
            .then((r) => {
                if (!r.ok) throw new Error();
                return r.json();
            })
            .then((c) => {
                const f = facts(c);
                const content = detail.querySelector(".college-detail-content");
                content.innerHTML = `<a class="college-back-link" href="/colleges/">← Back to college directory</a><span class="college-eyebrow">COLLEGE PROFILE</span><h1>${esc(c.name)}</h1><p class="college-detail-location">${esc([c.city, c.state, c.country].filter(Boolean).join(", "))}</p>${f.image ? `<img class="college-detail-image" src="${esc(f.image)}" alt="${esc(c.name)} campus" loading="lazy">` : ""}<section class="college-detail-facts"><h2>Institution overview</h2><p>${esc(f.description)}</p><dl><dt>Institution type</dt><dd>${esc(c.type || "Not listed")}</dd><dt>Courses</dt><dd>${esc(c.popularCourses || "Programme details not listed")}</dd><dt>Location</dt><dd>${esc([c.city, c.state].filter(Boolean).join(", ") || "Not listed")}</dd></dl>${f.website ? `<p><a href="${esc(f.website)}" target="_blank" rel="noopener noreferrer">Visit official website ↗</a></p>` : ""}</section>`;
            })
            .catch(() => {
                detail.innerHTML = `<section class="college-empty-state"><h1>College profile unavailable</h1><p>This institution could not be found in the directory.</p><a href="/colleges">Return to college discovery</a></section>`;
            });
}
