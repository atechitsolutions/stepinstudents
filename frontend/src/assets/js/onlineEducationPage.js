import { submitLeadSubmission } from "../../services/leadSubmissionService.js";
import { bindOnlineEducationLeadForm } from "../../components/onlineeducationleadform.js";
import { getOnlineEducationProgrammes } from "../../services/onlineEducationService.js";
import { careerStudyPaths } from "../../data/careerStudyPaths.js";
import { onlineEducationInstitutions } from "../../data/onlineEducationInstitutions.js";
import domesticInstitutionDirectory from "../../data/domestic-college-directory.json";
import domesticInstitutionSites from "../../data/domestic-institution-site-data.json";
import domesticCampusPhotos from "../../data/domestic-college-campus-photos.json";
import domesticPhotoSources from "../../data/domestic-college-photo-sources.json";
import domesticInstitutionOverviews from "../../data/institution-overviews.json";
import {
    onlineEducationCampusImages,
    DOMESTIC_PROFILE_FACTS,
    ONLINE_EDUCATION_DISCOVERY_INSTITUTIONS,
} from "../../pages/OnlineEducationPage.js";
import { renderOnlineEducationCustomCards } from "./onlineEducationCustomCards.js";
import { addProgrammeImages } from "../../utils/onlineEducationImages.js";

const ENQUIRY_STORAGE_KEY = "educonnect-online-enquiries";

const byId = (id) => document.getElementById(id);
const CAMPUS_IMAGE_URLS = onlineEducationCampusImages;
const AMBIGUOUS_DIRECTORY_CODES = new Set([
    "EC-IN-UN-FUTURE",
    "EC-IN-UN-GANPAT-GOA",
    "EC-IN-NEEDS-OXFORD",
]);
const DOMESTIC_DISCOVERY_INSTITUTIONS = domesticInstitutionDirectory
    .filter((record) => {
        const code = String(record.code || "");
        const eligible =
            !record.directoryCategory &&
            (code.startsWith("EC-IN-UN-") ||
                ["EC-IN-COL-ACHARYA", "EC-IN-COL-APBS", "EC-IN-NEEDS-OXFORD"].includes(code));
        return (
            eligible &&
            !onlineEducationInstitutions.some(
                (item) =>
                    item.country === "India" &&
                    item.name.toLocaleLowerCase() === String(record.name || "").toLocaleLowerCase(),
            )
        );
    })
    .map((record) => {
        const site = domesticInstitutionSites[record.code] || {};
        const profile = DOMESTIC_PROFILE_FACTS[record.code];
        const overview = domesticInstitutionOverviews.find(
            (item) =>
                item.country === "India" &&
                item.name.toLocaleLowerCase() === record.name.toLocaleLowerCase(),
        );
        const imageUrl = domesticCampusPhotos[record.code] || site.campusImage || "";
        const officialWebsite =
            site.officialDomain && !/^https?:\/\//i.test(site.officialDomain)
                ? `https://${site.officialDomain}`
                : "";
        return {
            id: `directory-${record.code}`,
            directoryCode: record.code,
            name: record.name,
            country: "India",
            city: String(record.city || ""),
            type:
                record.type === "COLLEGE"
                    ? "College"
                    : record.type === "UNIVERSITY"
                      ? "University"
                      : "Institution",
            levels: AMBIGUOUS_DIRECTORY_CODES.has(record.code)
                ? []
                : ["Bachelor's", "Master's", "Diploma", "Certificate"],
            subjects: ["Other"],
            modes:
                record.code === "EC-IN-UN-VGU"
                    ? ["Distance learning"]
                    : AMBIGUOUS_DIRECTORY_CODES.has(record.code)
                      ? []
                      : ["On-campus"],
            overview: profile?.overview?.join("\n") || overview?.overview || site.description || "",
            url: officialWebsite,
            imageUrl,
            imageSourceUrl: domesticPhotoSources[record.code]?.sourceUrl || imageUrl,
            imageVerificationStatus: imageUrl
                ? "campus-photo-source-identified"
                : "awaiting-authentic-photo",
            dataVerificationStatus: AMBIGUOUS_DIRECTORY_CODES.has(record.code)
                ? "needs-clarification"
                : "pending-review",
            programmeNote: AMBIGUOUS_DIRECTORY_CODES.has(record.code)
                ? "This directory entry needs confirmation before students rely on it."
                : record.code === "EC-IN-UN-VGU"
                  ? "Distance mode is listed for this " +
                    "institution; confirm programme-specific " +
                    "UGC-DEB entitlement."
                  : "Campus institution listing. No online " +
                    "or distance programme has been verified " +
                    "for this card.",
            lastVerifiedAt: null,
        };
    });
const ALL_DISCOVERY_INSTITUTIONS = ONLINE_EDUCATION_DISCOVERY_INSTITUTIONS;

const escapeHTML = (value = "") =>
    String(value ?? "").replace(
        /[&<>"']/g,
        (char) =>
            ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;",
            })[char],
    );

const storage = (key, fallback) => {
    try {
        return JSON.parse(localStorage.getItem(key)) || fallback;
    } catch {
        return fallback;
    }
};

function setMeta(selector, attribute, value, createTag) {
    let element = document.head.querySelector(selector);

    if (!element) {
        element = document.createElement(createTag);
        document.head.append(element);
    }

    element.setAttribute(attribute, value);

    if (createTag === "meta") {
        element.setAttribute("content", value);
    }
}

function updatePageMetadata() {
    const title = "Online Education in India: Courses & Degrees | StepInStudents";
    const description =
        "Explore online education in India. Compare degree programmes and " +
        "courses by subject, eligibility, fees and study mode. Verify " +
        "recognition before applying.";
    const canonicalUrl = "https://stepinstudents.com/online-education/";
    const socialImage = "https://stepinstudents.com/images/online-education-footer.jpg";

    document.title = title;

    setMeta('meta[name="description"]', "name", description, "meta");
    setMeta('meta[property="og:type"]', "property", "website", "meta");
    setMeta('meta[property="og:site_name"]', "property", "StepInStudents", "meta");
    setMeta('meta[property="og:title"]', "property", title, "meta");
    setMeta('meta[property="og:description"]', "property", description, "meta");
    setMeta('meta[property="og:url"]', "property", canonicalUrl, "meta");
    setMeta('meta[property="og:image"]', "property", socialImage, "meta");
    setMeta('meta[property="og:image:alt"]', "property", "Online education and online degree course discovery", "meta");
    setMeta('meta[name="twitter:card"]', "name", "summary_large_image", "meta");
    setMeta('meta[name="twitter:title"]', "name", title, "meta");
    setMeta('meta[name="twitter:description"]', "name", description, "meta");
    setMeta('meta[name="twitter:image"]', "name", socialImage, "meta");

    let canonical = document.head.querySelector('link[rel="canonical"]');

    if (!canonical) {
        canonical = document.createElement("link");
        canonical.rel = "canonical";
        document.head.append(canonical);
    }

    canonical.href = canonicalUrl;
}

function formatTuition(programme) {
    if (programme.tuitionAmount === null || programme.tuitionAmount === undefined) {
        return "Check provider website";
    }

    const currency = programme.currency || "";
    const amount = Number(programme.tuitionAmount).toLocaleString();

    return `${currency} ${amount}${programme.feePeriod ? ` · ${programme.feePeriod}` : ""}`.trim();
}

function getProviderInitials(providerName = "") {
    return (
        String(providerName)
            .trim()
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((word) => word.charAt(0).toUpperCase())
            .join("") || "ED"
    );
}

function safeExternalUrl(url) {
    try {
        const parsed = new URL(String(url || ""), window.location.href);

        if (parsed.protocol === "http:" || parsed.protocol === "https:") {
            return parsed.href;
        }
    } catch {
        // Invalid or missing URLs are not rendered as links.
    }

    return "";
}

/*
 * Locate an enquiry form already present on the page.
 * This function does not create a new form or assume an ID.
 */
function findExistingEnquiryTarget(root) {
    const forms = [...root.querySelectorAll("form")].filter(
        (form) => !form.matches("#oe-hero-search-form") && !form.matches("[data-oe-enquiry-form]"),
    );

    const enquiryWords =
        /\b(enquir(?:y|ies)|contact|counselling|counseling|consultation|request information|speak to an advisor|speak to an adviser|get in touch)\b/i;

    for (const form of forms) {
        const searchableText = [
            form.id,
            form.getAttribute("name"),
            form.getAttribute("aria-label"),
            form.getAttribute("action"),
            form.className,
            form.innerText,
            [...form.querySelectorAll("label, button, input, textarea")]
                .map((element) =>
                    [
                        element.innerText,
                        element.getAttribute("placeholder"),
                        element.getAttribute("aria-label"),
                        element.value,
                    ]
                        .filter(Boolean)
                        .join(" "),
                )
                .join(" "),
        ].join(" ");

        if (enquiryWords.test(searchableText)) {
            return form;
        }
    }

    for (const form of forms) {
        const section = form.closest("section, article, [role='region'], .oe-section");

        if (
            section &&
            enquiryWords.test(
                [
                    section.id,
                    section.className,
                    section.getAttribute("aria-label"),
                    section.querySelector("h1, h2, h3, h4")?.innerText,
                ]
                    .filter(Boolean)
                    .join(" "),
            )
        ) {
            return section;
        }
    }

    const sections = [...root.querySelectorAll("section, article, [role='region'], .oe-section")];

    return (
        sections.find((element) =>
            enquiryWords.test(
                [
                    element.id,
                    element.className,
                    element.getAttribute("aria-label"),
                    element.querySelector("h1, h2, h3, h4")?.innerText,
                ]
                    .filter(Boolean)
                    .join(" "),
            ),
        ) || null
    );
}

/* Returns true if an existing enquiry form/section was found and scrolled to. */
function scrollToExistingEnquiry(root) {
    const target = findExistingEnquiryTarget(root);

    if (!target) return false;

    target.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start",
    });

    const firstControl = target.matches("form")
        ? target.querySelector(
              'input:not([type="hidden"]):not([disabled' +
                  "]), textarea:not([disabled]), " +
                  "select:not([disabled])",
          )
        : target.querySelector(
              "form " +
                  'input:not([type="hidden"]):not([disabled' +
                  "]), form textarea:not([disabled]), form " +
                  "select:not([disabled])",
          );

    if (firstControl) {
        window.setTimeout(() => {
            firstControl.focus({ preventScroll: true });
        }, 350);
    }

    return true;
}

function getProgrammeOverview(programme) {
    // Prefer an explicitly supplied overview or description.
    const suppliedOverview = String(programme.overview || programme.description || "").trim();

    if (suppliedOverview.length > 40) {
        return suppliedOverview;
    }

    const title = programme.title || "This programme";
    const provider = programme.providerName || "the listed institution";
    const subject = programme.subject || "its listed subject area";
    const qualification = programme.qualificationType || programme.educationLevel || "programme";
    const level = programme.educationLevel || "Not specified";
    const mode = programme.studyMode || "Not specified";
    const duration = programme.duration || "Not listed";
    const eligibility = programme.eligibility || "Not listed in the supplied catalogue";
    const categories = Array.isArray(programme.categories)
        ? programme.categories.filter(Boolean).join(", ")
        : "";

    const sentences = [
        `${title} is a ${String(qualification).toLowerCase()} offered by ${provider}.`,
        `The programme is listed under ${subject}${categories && categories.toLowerCase() !== subject.toLowerCase() ? ` and related areas including ${categories}` : ""}.`,
        `Its listed education level is ${level}, with a ${String(mode).toLowerCase()} study format.`,
        `The catalogue lists the programme duration as ${duration}.`,
        `The available eligibility information is: ${eligibility}.`,
        `Prospective applicants should consult the official provider for the current curriculum, admission requirements, fees, assessment details, start dates and qualification recognition.`,
    ];

    return sentences.join(" ");
}

function getProgrammeDetails(programme) {
    const fields = [
        ["Institution", programme.providerName],
        ["Subject", programme.subject],
        ["Qualification", programme.qualificationType],
        ["Education level", programme.educationLevel],
        ["Study mode", programme.studyMode],
        ["Country", programme.country],
        ["Duration", programme.duration],
        ["Tuition", formatTuition(programme)],
    ];

    return fields
        .map(
            ([label, value]) => `
        <div class="oe-detail-row">
            <dt>${escapeHTML(label)}</dt>
            <dd>${escapeHTML(value || "Check provider website")}</dd>
        </div>
    `,
        )
        .join("");
}

/* Small set of styles for the enquiry popup form (added once). */
function injectEnquiryStyles() {
    if (byId("oe-enquiry-styles")) return;

    const style = document.createElement("style");
    style.id = "oe-enquiry-styles";
    style.textContent = `
        .oe-enquiry-form { display: grid; gap: 12px; margin-top: 14px; }
        .oe-enquiry-form label { display: grid; gap: 6px; font-size: .88rem; }
        .oe-enquiry-form input:not([type="checkbox"]),
        .oe-enquiry-form textarea {
            width: 100%; box-sizing: border-box; padding: 10px 12px;
            border-radius: 10px; border: 1px solid rgba(255,255,255,.18);
            background: rgba(255,255,255,.06); color: inherit; font: inherit;
        }
        .oe-enquiry-form .oe-enquiry-check {
            display: flex; gap: 8px; align-items: flex-start; font-size: .85rem;
        }
        .oe-field-error { color: #ff7b8a; font-size: .8rem; }
        .oe-field-error:empty { display: none; }
    `;
    document.head.append(style);
}

function bindCourseCarousels(root) {
    root.querySelectorAll(".oe-trending-carousel, .oe-ms-carousel").forEach((carousel) => {
        const track = carousel.querySelector("[data-trending-track]");
        const viewport = carousel.querySelector(".oe-trending-viewport, .oe-ms-viewport");
        const previous = carousel.querySelector("[data-trending-prev]");
        const next = carousel.querySelector("[data-trending-next]");
        if (!track || !viewport || !previous || !next) return;

        const cards = [...track.children];
        let index = 0;
        let pointerStart = null;
        let pointerDelta = 0;
        let suppressClick = false;

        const getVisibleCount = () => {
            if (window.innerWidth <= 640) return 1;
            if (window.innerWidth <= 1100) return 2;
            return 3;
        };
        const update = () => {
            const maxIndex = Math.max(0, cards.length - getVisibleCount());
            index = Math.max(0, Math.min(index, maxIndex));
            const card = cards[0];
            if (card) {
                const gap = parseFloat(getComputedStyle(track).gap) || 0;
                track.style.transform = `translate3d(-${index * (card.getBoundingClientRect().width + gap)}px, 0, 0)`;
            }
            previous.disabled = index === 0;
            next.disabled = index >= maxIndex;
            carousel.dataset.activeSlide = String(index + 1);
        };

        previous.addEventListener("click", () => {
            index -= 1;
            update();
        });
        next.addEventListener("click", () => {
            index += 1;
            update();
        });
        viewport.addEventListener("pointerdown", (event) => {
            if (event.pointerType === "mouse") return;
            pointerStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
            pointerDelta = 0;
            if (viewport.setPointerCapture) viewport.setPointerCapture(event.pointerId);
        });
        viewport.addEventListener("pointermove", (event) => {
            if (!pointerStart || event.pointerId !== pointerStart.id) return;
            pointerDelta = event.clientX - pointerStart.x;
        });
        const finishSwipe = (event) => {
            if (!pointerStart || event.pointerId !== pointerStart.id) return;
            const horizontal =
                Math.abs(pointerDelta) > 38 &&
                Math.abs(pointerDelta) > Math.abs(event.clientY - pointerStart.y) * 1.15;
            if (horizontal) {
                index += pointerDelta < 0 ? 1 : -1;
                suppressClick = true;
                update();
            }
            pointerStart = null;
            pointerDelta = 0;
        };
        viewport.addEventListener("pointerup", finishSwipe);
        viewport.addEventListener("pointercancel", finishSwipe);
        viewport.addEventListener(
            "click",
            (event) => {
                if (!suppressClick) return;
                event.preventDefault();
                event.stopPropagation();
                suppressClick = false;
            },
            true,
        );
        window.addEventListener("resize", update);
        update();
    });
}
export async function initOnlineEducationPage() {
    updatePageMetadata();

    const root = byId("online-education-page");
    if (!root) return;

    // The page uses one first-party lead form for every programme,
    // institution and provider-reference action.
    bindOnlineEducationLeadForm();

    const routeToLeadForm = ({
        title = "",
        provider = "",
        level = "",
        topic = "Online education enquiry",
        institution = "",
    } = {}) => {
        const form = root.querySelector("#oe-lead-form");
        const section = root.querySelector("#online-education-lead-form");
        if (!form || !section) return;

        const programmeField = form.elements.namedItem("programme");
        const levelField = form.elements.namedItem("educationLevel");
        const messageField = form.elements.namedItem("message");
        const selectedItem = [title, provider].filter(Boolean).join(" — ").slice(0, 200);

        if (programmeField && selectedItem) {
            programmeField.value = selectedItem;
            programmeField.dispatchEvent(new Event("input", { bubbles: true }));
        }

        const normalizedLevel = String(level || "").toLowerCase();
        const levelValue =
            /doctor|ph\.?d/.test(normalizedLevel) ? "Doctoral" :
            /master|postgraduate|mba|mca/.test(normalizedLevel) ? "Master's" :
            /bachelor|undergraduate/.test(normalizedLevel) ? "Bachelor's" :
            /diploma/.test(normalizedLevel) ? "Diploma" :
            /certificate/.test(normalizedLevel) ? "Certificate" : "";
        if (levelField && levelValue) levelField.value = levelValue;

        const hiddenFields = {
            selectedInstitution: institution || (provider && provider === title ? provider : ""),
            enquiryIntent: "Online education enquiry",
            enquiryAction: topic,
        };
        Object.entries(hiddenFields).forEach(([name, value]) => {
            let field = form.elements.namedItem(name);
            if (!field) {
                field = document.createElement("input");
                field.type = "hidden";
                field.name = name;
                form.append(field);
            }
            field.value = String(value || "").slice(0, 200);
        });

        if (messageField) {
            const previousAutoMessage = messageField.dataset.oeAutoMessage || "";
            if (!messageField.value.trim() || messageField.value === previousAutoMessage) {
                const summary = [title, provider].filter(Boolean).join(" from ");
                const nextMessage = summary
                    ? `I would like guidance about ${summary}. Please share current fees, eligibility, duration, admission details and any applicable recognition information for my intended admission session.`
                    : `I would like guidance about ${topic}. Please share relevant course options and current admission information.`;
                messageField.value = nextMessage.slice(0, 1500);
                messageField.dataset.oeAutoMessage = messageField.value;
            }
        }

        section.scrollIntoView({ behavior: "smooth", block: "start" });
        window.setTimeout(() => form.querySelector('[name="name"]')?.focus({ preventScroll: true }), 350);
    };

    // Keep Online Education visitors on StepInStudents: links carrying enquiry
    // intent and every external HTTP(S) link are routed to the first-party form.
    // This capture-phase delegate also handles cards inserted after page startup.
    if (root.dataset.oeLeadRoutingBound !== "true") {
        root.dataset.oeLeadRoutingBound = "true";
        root.addEventListener("click", (event) => {
            const target = event.target instanceof Element ? event.target : event.target?.parentElement;
            const anchor = target?.closest("a[href]");
            if (!anchor || !root.contains(anchor)) return;

            const carriesLeadIntent =
                anchor.hasAttribute("data-oe-lead-topic") ||
                anchor.hasAttribute("data-oe-lead-programme") ||
                anchor.hasAttribute("data-oe-lead-institution");

            const rawHref = anchor.getAttribute("href") || "";
            let isExternalHttpLink = false;
            try {
                const destination = new URL(rawHref, window.location.href);
                isExternalHttpLink =
                    ["http:", "https:"].includes(destination.protocol) &&
                    destination.origin !== window.location.origin;
            } catch {
                // Invalid and non-HTTP links are not treated as external URLs.
            }

            if (!carriesLeadIntent && !isExternalHttpLink) return;

            event.preventDefault();
            event.stopPropagation();
            event.stopImmediatePropagation();

            const card = anchor.closest(
                ".oe-trending-card, .oe-ms-card, .oe-institution-card, .oe-programme-card",
            );
            const cardTitle = card?.querySelector("h3")?.textContent?.trim() || "";
            const cardProvider = card?.querySelector(
                ".oe-trending-provider, .oe-ms-provider, .oe-course-card-provider",
            )?.textContent?.trim() || "";

            routeToLeadForm({
                title:
                    anchor.dataset.oeLeadProgramme ||
                    anchor.dataset.oeLeadInstitution ||
                    cardTitle ||
                    anchor.dataset.oeLeadTopic ||
                    anchor.textContent.trim(),
                provider: anchor.dataset.oeLeadProvider || cardProvider,
                level: anchor.dataset.oeLeadLevel || "",
                topic:
                    anchor.dataset.oeLeadTopic ||
                    (isExternalHttpLink
                        ? "Official provider information request"
                        : anchor.textContent.trim()) ||
                    "Online education enquiry",
                institution: anchor.dataset.oeLeadInstitution || "",
            });
        }, true);
    }

    bindCourseCarousels(root);

    root.querySelectorAll("[data-enquire-course]").forEach((button) => {
        if (button.dataset.oeLeadBound === "true") return;
        button.dataset.oeLeadBound = "true";
        button.addEventListener("click", () => {
            routeToLeadForm({
                title: button.dataset.enquireCourse,
                provider: button.dataset.oeLeadProvider || "",
                topic: "Course enquiry",
            });
        });
    });

    const results = byId("oe-programme-results");

    if (!results) {
        console.warn("Online Education: programme results container was not found.");
        return;
    }

    const heroVideo = root.querySelector(".oe-hero-video");

    if (heroVideo) {
        heroVideo.muted = true;
        heroVideo.defaultMuted = true;

        const startHeroVideo = () => {
            const playback = heroVideo.play();
            if (playback) playback.catch(() => {});
        };

        heroVideo.addEventListener("canplay", startHeroVideo, { once: true });
        startHeroVideo();
    }

    try {
        await renderOnlineEducationCustomCards();
    } catch (error) {
        console.warn("Online education card changes could not be loaded.", error);
    }

    const filters = ["level", "mode", "country", "type", "subject", "difficulty", "budget"];

    let programmes = [];
    const levelCardTerms = {
        School: ["school"],
        Diploma: ["diploma"],
        "Bachelor's": ["bachelor", "undergraduate"],
        "Master's": ["master", "postgraduate", "mba", "mca"],
        MBA: ["mba"],
        "PhD / Doctorate": ["phd", "doctoral", "doctorate", "doctor of"],
        "Online Degree": ["online degree"],
        "Professional Certificate": ["professional certificate"],
        "Short Course": ["short course"],
        Microcredential: ["microcredential", "microcertificate"],
    };
    const normalizeLevelText = (value) =>
        String(value || "")
            .toLocaleLowerCase()
            .replace(/[^a-z0-9]+/g, " ")
            .trim()
            .replace(/\s+/g, " ");
    const hasProgrammeForLevel = (level) => {
        const terms = levelCardTerms[level] || [level];
        return programmes.some((programme) => {
            const programmeText = normalizeLevelText(
                [
                    programme.educationLevel,
                    programme.qualificationType,
                    programme.title,
                    ...(programme.categories || []),
                ].join(" "),
            );
            return terms.some((term) =>
                (` ${programmeText} `).includes(` ${normalizeLevelText(term)} `),
            );
        });
    };
    const removeEmptyLevelCards = () => {
        root.querySelectorAll("#oe-levels .oe-level-card").forEach((card) => {
            if (!hasProgrammeForLevel(card.dataset.level)) card.remove();
        });
        const levelSection = root.querySelector("#oe-levels");
        if (levelSection && !levelSection.querySelector(".oe-level-card")) {
            levelSection.hidden = true;
        }
    };
    let visibleLimit = 4;
    let activeDegree = "";
    const setActiveDegree = (degree) => {
        activeDegree = degree;
        const degreeFilter = byId("oe-filter-degree");
        if (degreeFilter) degreeFilter.value = degree;
    };

    let favourites = storage("educonnect-online-favourites", []);
    let compared = storage("educonnect-online-compare", []);
    let institutionCompared = [];
    let programmePickerDialog = null;
    let studyGuideCountry = "India";

    let institutionsExpanded = false;
    let cardObserver = null;
    let detailsDialog = null;
    let enquiryDialog = null;

    const motionEnabled = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const subjectCarousel = root.querySelector("[data-subject-carousel]");
    const subjectTrack = root.querySelector("[data-subject-track]");

    if (subjectCarousel && subjectTrack) {
        if (!subjectTrack.dataset.loopReady) {
            const originalCards = [...subjectTrack.querySelectorAll(".oe-subject-card")];

            const firstWidth = originalCards[0]?.getBoundingClientRect().width || 0;

            const gap = parseFloat(getComputedStyle(subjectTrack).gap) || 0;

            const cardStep = firstWidth + gap;

            if (cardStep > 0) {
                const cloneCount = Math.min(
                    originalCards.length,
                    Math.ceil(subjectCarousel.clientWidth / cardStep) + 1,
                );

                originalCards.slice(0, cloneCount).forEach((card) => {
                    const clone = card.cloneNode(true);

                    clone.setAttribute("aria-hidden", "true");
                    clone.tabIndex = -1;
                    clone.dataset.carouselClone = "true";

                    subjectTrack.append(clone);
                });
            }

            subjectTrack.dataset.loopReady = "true";
        }

        let subjectIndex = 0;
        let subjectTimer;

        const originals = () => [
            ...subjectTrack.querySelectorAll(".oe-subject-card:not([data-carousel-clone])"),
        ];

        const moveSubject = (direction) => {
            const cards = originals();

            if (!cards.length) return;

            const gap = parseFloat(getComputedStyle(subjectTrack).gap) || 0;

            const step = cards[0].getBoundingClientRect().width + gap;

            if (!step) return;

            const nextIndex = subjectIndex + direction;

            if (nextIndex >= cards.length) {
                subjectIndex = cards.length;

                subjectCarousel.scrollTo({
                    left: step * subjectIndex,
                    behavior: "smooth",
                });

                window.setTimeout(() => {
                    subjectIndex = 0;
                    subjectCarousel.scrollTo({
                        left: 0,
                        behavior: "auto",
                    });
                }, 720);

                return;
            }

            if (nextIndex < 0) {
                subjectIndex = Math.max(
                    0,
                    cards.length - Math.ceil(subjectCarousel.clientWidth / step),
                );

                subjectCarousel.scrollTo({
                    left: step * subjectIndex,
                    behavior: "auto",
                });

                return;
            }

            subjectIndex = nextIndex;

            subjectCarousel.scrollTo({
                left: step * subjectIndex,
                behavior: "smooth",
            });
        };

        const restartSubjectAutoplay = () => {
            window.clearInterval(subjectTimer);

            if (!document.hidden && originals().length > 1) {
                subjectTimer = window.setInterval(() => moveSubject(1), 2600);
            }
        };

        root.querySelector("[data-subject-prev]")?.addEventListener("click", () => {
            moveSubject(-1);
            restartSubjectAutoplay();
        });

        root.querySelector("[data-subject-next]")?.addEventListener("click", () => {
            moveSubject(1);
            restartSubjectAutoplay();
        });

        document.addEventListener("visibilitychange", restartSubjectAutoplay);

        restartSubjectAutoplay();
    }

    if (motionEnabled && "IntersectionObserver" in window) {
        root.classList.add("oe-motion-ready");

        cardObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        cardObserver.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.08,
                rootMargin: "0px 0px -24px 0px",
            },
        );
    }

    const observeCards = () => {
        if (!cardObserver) {
            root.querySelectorAll(".oe-reveal").forEach((card) => {
                card.classList.add("is-visible");
            });
            return;
        }

        root.querySelectorAll(".oe-reveal:not(.is-visible)").forEach((card, index) => {
            card.style.setProperty("--oe-stagger", `${Math.min(index % 6, 5) * 55}ms`);

            cardObserver.observe(card);
        });
    };

    root.querySelectorAll(
        ".oe-level-card, .oe-subject-card, .oe-popular-card, " +
            ".oe-platform-card, .oe-institution-card, .oe-provider-card, " +
            ".oe-path-grid a, .oe-steps article",
    ).forEach((card) => card.classList.add("oe-reveal"));

    observeCards();

    if (motionEnabled && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        root.addEventListener("pointermove", (event) => {
            const card = event.target.closest(
                ".oe-popular-card, .oe-platform-card, .oe-programme-card, " +
                    ".oe-level-card, .oe-subject-card, .oe-provider-card, .oe-path-grid a",
            );

            if (!card) return;

            const rect = card.getBoundingClientRect();

            if (!rect.width || !rect.height) return;

            const x = (event.clientX - rect.left) / rect.width;
            const y = (event.clientY - rect.top) / rect.height;

            card.style.setProperty("--oe-pointer-x", `${x * 100}%`);
            card.style.setProperty("--oe-pointer-y", `${y * 100}%`);

            if (card.matches(".oe-programme-card, .oe-popular-card, .oe-platform-card")) {
                card.style.setProperty("--oe-tilt-x", `${(0.5 - y) * 3}deg`);

                card.style.setProperty("--oe-tilt-y", `${(x - 0.5) * 3}deg`);
            }
        });

        root.addEventListener("pointerout", (event) => {
            const card = event.target.closest(
                ".oe-popular-card, .oe-platform-card, .oe-programme-card, " +
                    ".oe-level-card, .oe-subject-card, .oe-provider-card, .oe-path-grid a",
            );

            if (card && !card.contains(event.relatedTarget)) {
                card.style.removeProperty("--oe-tilt-x");
                card.style.removeProperty("--oe-tilt-y");
            }
        });
    }

    const getState = () => ({
        query: byId("oe-hero-query")?.value.trim().toLowerCase() || "",
        level: byId("oe-filter-level")?.value || "",
        mode: byId("oe-filter-mode")?.value || "",
        country: byId("oe-filter-country")?.value || "",
        type: byId("oe-filter-type")?.value || "",
        subject: byId("oe-filter-subject")?.value || "",
        difficulty: byId("oe-filter-difficulty")?.value || "",
        budget: byId("oe-filter-budget")?.value || "",
        degree: activeDegree,
    });

    const syncStorage = () => {
        try {
            localStorage.setItem("educonnect-online-favourites", JSON.stringify(favourites));

            localStorage.setItem("educonnect-online-compare", JSON.stringify(compared));
        } catch {
            // Filtering still works if browser storage is unavailable.
        }
    };

    const matches = (programme, state) => {
        const text = [
            programme.title,
            programme.providerName,
            programme.subject,
            programme.educationLevel,
            programme.qualificationType,
            programme.studyMode,
            programme.country,
            programme.difficultyLevel,
            ...(programme.categories || []),
        ]
            .join(" ")
            .toLowerCase();

        const queryAliases = {
            "ai & machine learning": [
                "artificial intelligence",
                "machine learning",
                "generative ai",
                "agentic ai",
            ],
        };
        const queryTerms = queryAliases[state.query] || [state.query];

        const degreeMatches = (degree) => {
            if (!degree) return true;
            const title = String(programme.title || "");
            const level =
                `${programme.educationLevel || ""} ${programme.qualificationType || ""}`.toLowerCase();
            const isBachelor =
                /bachelor|undergraduate/.test(level) || /\((?:ba|bs|bsc|bcom)\)/i.test(title);
            switch (degree) {
                case "MBA":
                    return /\bmba\b|master of business administration/i.test(text);
                case "MCA":
                    return /\bmca\b|master(?:'s)? of computer applications/i.test(text);
                case "BBA":
                    return /\bbba\b|bachelor(?:'s)? of business administration/i.test(text);
                case "BCA":
                    return /\bbca\b|bachelor(?:'s)? of computer applications/i.test(text);
                case "B.Sc":
                    return (
                        /\bb\.?sc\b|bachelor(?:'s)? of science/i.test(text) ||
                        (isBachelor && /\((?:b\.?sc|bs)\)/i.test(title))
                    );
                case "B.Com":
                    return /\bb\.?com\b|bachelor(?:'s)? of commerce/i.test(text);
                default:
                    return true;
            }
        };

        const subjectAlias = {
            "AI & Machine Learning": "Artificial Intelligence",
            "Computer Science": "Computer Science & IT",
            Business: "Business & Management",
            Engineering: "Engineering & Technology",
            Healthcare: "Medicine & Healthcare",
            Finance: "Finance & Accounting",
            "Digital Marketing": "Marketing",
            Design: "Design & Media",
            Education: "Education",
        };

        const levelAliases = {
            Undergraduate: ["Undergraduate"],
            "Bachelor's": ["Bachelor's"],
            Postgraduate: ["Postgraduate"],
            "Master's": ["Master's"],
            Doctoral: ["Doctoral"],
            "PhD / Doctorate": ["PhD / Doctorate"],
            MBA: ["MBA"],
            "Online Degree": ["Online Degree"],
            "Professional Certificate": ["Professional Certificate"],
            Microcredential: ["Microcredential"],
            "Short Course": ["Short Course"],
        };

        const levelOK =
            !state.level ||
            (levelAliases[state.level] || [state.level]).includes(programme.educationLevel) ||
            String(programme.qualificationType || "")
                .toLowerCase()
                .includes(state.level.toLowerCase()) ||
            (state.level === "Professional Certificate" &&
                (programme.categories || []).includes("Professional Certificate"));

        const amount = programme.tuitionAmount;

        const budgetOK =
            !state.budget ||
            (amount !== null &&
                amount !== undefined &&
                (state.budget === "free"
                    ? amount === 0
                    : state.budget === "10000"
                      ? amount < 10000
                      : state.budget === "50000"
                        ? amount >= 10000 && amount <= 50000
                        : state.budget === "100000"
                          ? amount > 50000 && amount <= 100000
                          : state.budget === "500000"
                            ? amount > 100000 && amount <= 500000
                            : amount > 500000));

        return (
            (!state.query || queryTerms.some((term) => text.includes(term))) &&
            degreeMatches(state.degree) &&
            levelOK &&
            (!state.mode ||
                String(programme.studyMode || "")
                    .toLowerCase()
                    .includes(state.mode.toLowerCase())) &&
            (!state.country || programme.country === state.country || String(programme.country || "").toLowerCase() === "not specified") &&
            (!state.type || programme.providerType === state.type) &&
            (!state.subject ||
                programme.subject === state.subject ||
                programme.subject === subjectAlias[state.subject] ||
                String(programme.subject || "")
                    .toLowerCase()
                    .includes(state.subject.toLowerCase())) &&
            (!state.difficulty || programme.difficultyLevel === state.difficulty) &&
            budgetOK
        );
    };

    const ensureDetailsDialog = () => {
        if (detailsDialog?.isConnected) return detailsDialog;

        detailsDialog = document.createElement("dialog");
        detailsDialog.className = "oe-compare-dialog oe-programme-details-dialog";
        detailsDialog.setAttribute("aria-label", "Details");

        root.append(detailsDialog);

        return detailsDialog;
    };

    const openProgrammeDetails = (id) => {
        const programme = programmes.find((item) => String(item.id) === String(id));

        if (!programme) return;

        let officialProgramUrl = "";
        try {
            const url = new URL(programme.officialProgramUrl);
            if (["http:", "https:"].includes(url.protocol)) officialProgramUrl = url.href;
        } catch {
            // Some custom programme listings do not include an official URL.
        }

        const dialog = ensureDetailsDialog();
        dialog.classList.remove("oe-institution-details-dialog");
        const overview = getProgrammeOverview(programme);

        dialog.innerHTML = `
        <div class="oe-dialog-head">
            <div>
                <p class="oe-eyebrow">PROGRAMME OVERVIEW</p>
                <h2>${escapeHTML(programme.title)}</h2>
                <p>${escapeHTML(programme.providerName)}</p>
            </div>

            <button
                type="button"
                class="oe-icon-button"
                data-close-details
                aria-label="Close programme details"
            >×</button>
        </div>

        <section class="oe-programme-overview-panel">
            <span class="oe-overview-label">Overview</span>
            <p>${escapeHTML(overview)}</p>
        </section>

        <dl class="oe-programme-detail-list">
            ${getProgrammeDetails(programme)}
        </dl>

        <p class="oe-dialog-note">
            Programme information should be confirmed with the official
            provider before applying. Availability, fees, admission
            requirements and recognition may change.
        </p>

        <div class="oe-dialog-actions">
            ${
                officialProgramUrl
                    ? `<a class="oe-button oe-primary" href="#online-education-lead-form" data-oe-lead-programme="${escapeHTML(programme.title)}" data-oe-lead-provider="${escapeHTML(programme.providerName || "")}" data-oe-lead-level="${escapeHTML(programme.educationLevel || "")}" data-oe-lead-topic="Programme information request">Request official programme details</a>`
                    : ""
            }
            <button
                type="button"
                class="oe-button oe-primary"
                data-enquire-programme="${escapeHTML(programme.id)}"
            >Enquire Now</button>

            <button
                type="button"
                class="oe-button oe-outline"
                data-close-details
            >Close</button>
        </div>
    `;

        if (!dialog.open) dialog.showModal();
    };

    const openInstitutionDetails = (id, clickedButton = null) => {
        const institution = ALL_DISCOVERY_INSTITUTIONS.find(
            (item) => String(item.id) === String(id),
        );

        let directoryInstitution =
            institution ||
            DOMESTIC_DISCOVERY_INSTITUTIONS.find((item) => String(item.id) === String(id));

        if (!directoryInstitution && clickedButton) {
            const card = clickedButton.closest(".oe-institution-card");
            const name = card?.querySelector("h3")?.textContent?.trim();
            if (name) {
                directoryInstitution = {
                    id: String(id),
                    name,
                    city: card.querySelector(".oe-institution-location")?.textContent?.trim() || "",
                    country: card.dataset.country || "",
                    type: "Institution",
                    levels: (card.dataset.levels || "").split("|").filter(Boolean),
                    subjects: (card.dataset.subjects || "").split("|").filter(Boolean),
                    overview:
                        card.querySelector(".oe-institution-card-overview")?.textContent?.trim() ||
                        "Institution information is being confirmed.",
                    imageUrl: card.querySelector("img")?.src || "",
                    url: "",
                };
            }
        }

        if (!directoryInstitution) return;

        const dialog = ensureDetailsDialog();
        dialog.classList.add("oe-institution-details-dialog");
        const campusImage = safeExternalUrl(
            directoryInstitution.imageUrl || CAMPUS_IMAGE_URLS[directoryInstitution.id],
        );

        const details = [
            ["Institution type", directoryInstitution.type, "institution-type"],
            ["Programme levels listed", directoryInstitution.levels?.join(", "), "education-levels"],
            ["Subjects shown", directoryInstitution.subjects?.join(", "), "subjects"],
            ["Delivery modes", directoryInstitution.modes?.join(", "), "delivery-modes"],
            ["Online programme information", directoryInstitution.programmeNote, "programme-information"],
        ].filter(([, value]) => value && value !== "Not listed in verified profile");

        dialog.innerHTML = `
            <div class="oe-institution-detail-hero">
                ${campusImage ? `<img class="oe-institution-detail-campus" src="${escapeHTML(campusImage)}" alt="Campus photo for ${escapeHTML(directoryInstitution.name)}" loading="lazy" onerror="this.hidden=true">` : ""}
                <div class="oe-institution-detail-intro">
                    <h2>${escapeHTML(directoryInstitution.name)}</h2>
                    <p class="oe-institution-detail-location">${escapeHTML(directoryInstitution.city || "")}${directoryInstitution.city && directoryInstitution.country ? " · " : ""}${escapeHTML(directoryInstitution.country || "")}</p>
                </div>
                <button type="button" class="oe-icon-button oe-institution-detail-close" data-close-details aria-label="Close institution details">×</button>
            </div>

            <section class="oe-institution-detail-overview">
                <p class="oe-eyebrow">INSTITUTION OVERVIEW</p>
                <p class="oe-institution-detail-summary">${escapeHTML(directoryInstitution.overview || directoryInstitution.programmeNote || "Institution information is being confirmed.")}</p>
            </section>

            <dl class="oe-institution-detail-facts">
                ${details
                    .map(
                    ([label, value, kind]) => `
                    <div class="oe-detail-row oe-institution-detail-${kind}">
                        <dt>${escapeHTML(label)}</dt>
                        <dd>${escapeHTML(value || "Not specified")}</dd>
                    </div>
                `,
                    )
                    .join("")}
            </dl>

            <div class="oe-dialog-actions">


                <button
                    type="button"
                    class="oe-button oe-primary"
                            data-enquire-institution="${escapeHTML(directoryInstitution.id)}"
                >Enquire Now</button>

                <button
                    type="button"
                    class="oe-button oe-outline"
                    data-close-details
                >Close</button>
            </div>
        `;

        if (!dialog.open) dialog.showModal();
    };

    const ensureEnquiryDialog = () => {
        if (enquiryDialog?.isConnected) return enquiryDialog;

        injectEnquiryStyles();

        enquiryDialog = document.createElement("dialog");
        enquiryDialog.id = "oe-enquiry-dialog";
        enquiryDialog.className = "oe-compare-dialog oe-enquiry-dialog";
        enquiryDialog.setAttribute("aria-label", "Enquiry form");

        root.append(enquiryDialog);

        return enquiryDialog;
    };

    const openEnquiry = (kind, id) => {
        const subject = kind === "institution"
            ? ALL_DISCOVERY_INSTITUTIONS.find((item) => String(item.id) === String(id)) ||
              DOMESTIC_DISCOVERY_INSTITUTIONS.find((item) => String(item.id) === String(id))
            : programmes.find((item) => String(item.id) === String(id));
        if (!subject) return;

        detailsDialog?.close();
        routeToLeadForm({
            title: kind === "institution" ? subject.name : subject.title,
            provider: kind === "institution" ? "" : subject.providerName || "",
            level: kind === "institution" ? (subject.levels || []).join(", ") : subject.educationLevel || "",
            topic: kind === "institution" ? "Institution information request" : "Programme enquiry",
            institution: kind === "institution" ? subject.name : subject.providerName || "",
        });
    };

    const sendEnquiry = async (payload) => {
        const { kind, itemId, itemName, providerName, country, fullName, email, phone, message, consent } = payload;
        return submitLeadSubmission(
            "Online programme enquiry",
            kind === "institution" ? "Online education institution card" : "Online education programme card",
            { itemId, selectedItem: itemName, provider: providerName, country, name: fullName, email, phone, message },
            consent === true,
        );
    };

    const handleEnquirySubmit = async (form) => {
        const fd = new FormData(form);

        const data = {
            kind: String(fd.get("kind") || ""),
            itemId: String(fd.get("itemId") || ""),
            fullName: String(fd.get("fullName") || "").trim(),
            email: String(fd.get("email") || "").trim(),
            phone: String(fd.get("phone") || "").trim(),
            message: String(fd.get("message") || "").trim(),
            consent: fd.get("consent") === "on",
        };

        form.querySelectorAll("[data-error-for]").forEach((element) => {
            element.textContent = "";
        });

        const status = form.querySelector("[data-oe-form-status]");
        if (status) status.textContent = "";

        const errors = {};
        const phoneDigits = data.phone.replace(/\D/g, "");

        if (!data.fullName) errors.fullName = "Please enter your name.";

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
            errors.email = "Please enter a valid email.";
        }

        if (phoneDigits.length < 7 || phoneDigits.length > 15) {
            errors.phone = "Please enter a valid phone number.";
        }

        if (!data.consent) errors.consent = "Please tick this box to continue.";

        const errorKeys = Object.keys(errors);

        if (errorKeys.length) {
            errorKeys.forEach((key) => {
                const element = form.querySelector(`[data-error-for="${key}"]`);
                if (element) element.textContent = errors[key];
            });

            form.querySelector(`[name="${errorKeys[0]}"]`)?.focus();
            return;
        }

        const subject =
            data.kind === "institution"
                ? ALL_DISCOVERY_INSTITUTIONS.find((item) => String(item.id) === data.itemId)
                : programmes.find((item) => String(item.id) === data.itemId);

        const submitButton = form.querySelector('button[type="submit"]');

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "Sending...";
        }

        try {
            await sendEnquiry({
                kind: data.kind,
                itemId: data.itemId,
                itemName: data.kind === "institution" ? subject?.name || "" : subject?.title || "",
                providerName:
                    data.kind === "institution" ? subject?.name || "" : subject?.providerName || "",
                country: subject?.country || "",
                fullName: data.fullName,
                email: data.email,
                phone: data.phone,
                message: data.message,
                submittedAt: new Date().toISOString(),
                consent: data.consent,
            });

            const itemLabel = data.kind === "institution" ? subject?.name : subject?.title;

            enquiryDialog.innerHTML = `
                <div class="oe-dialog-head">
                    <div>
                        <p class="oe-eyebrow">ENQUIRY SENT</p>
                        <h2>Thank you!</h2>
                    </div>

                    <button
                        type="button"
                        class="oe-icon-button"
                        data-close-details
                        aria-label="Close"
                    >×</button>
                </div>

                <p class="oe-dialog-note">
                    Your enquiry about
                    <strong>${escapeHTML(itemLabel || "this option")}</strong>
                    has been received. Our counsellor will contact you soon.
                </p>

                <div class="oe-dialog-actions">
                    <button
                        type="button"
                        class="oe-button oe-primary"
                        data-close-details
                    >Close</button>
                </div>
            `;
        } catch (error) {
            console.error("Enquiry could not be sent.", error);

            if (status) {
                status.textContent = "Could not send your enquiry. Please try again.";
            }

            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = "Send Enquiry";
            }
        }
    };

    const renderProgrammeCard = (programme) => {
        const id = String(programme.id);
        const providerName = programme.providerName || "Institution";
        const providerInitials = getProviderInitials(providerName);

        const imageUrl = safeExternalUrl(programme.imageUrl || programme.image);

        const imageMarkup = imageUrl
            ? `
                <img
                    class="oe-programme-image oe-course-card-image"
                    src="${escapeHTML(imageUrl)}"
                    alt="${escapeHTML(programme.imageAlt || `${providerName} illustrative programme image`)}"
                    loading="lazy"
                    onerror="this.hidden=true;this.nextElementSibling.hidden=false"
                >

                <div
                    class="oe-course-card-monogram"
                    hidden
                    aria-hidden="true"
                >${escapeHTML(providerInitials)}</div>
            `
            : `
                <div
                    class="oe-course-card-monogram"
                    aria-hidden="true"
                >${escapeHTML(providerInitials)}</div>
            `;

        const country = programme.country || "Country not specified";
        const duration = programme.duration || "Duration not listed";
        const studyMode = programme.studyMode || "Online";
        const qualification = programme.qualificationType || "Qualification not listed";
        const fee = formatTuition(programme);
        const eligibility = programme.eligibility || "Check official provider";

        return `
            <article
                class="oe-programme-card oe-course-card oe-reveal"
                data-programme-card="${escapeHTML(id)}"
            >
                <div class="oe-course-card-main">
                    <div class="oe-course-card-media">
                        ${imageMarkup}
                    </div>

                    <div class="oe-course-card-content">
                  <p class="oe-course-card-location">
                      ${escapeHTML(programme.providerType || "INSTITUTION")}${country && !["not specified", "country not specified", "n/a", "unknown"].includes(country.trim().toLowerCase()) ? ` · ${escapeHTML(country.trim())}` : ""}
                  </p>


                        <h3 class="oe-course-card-title">
                            ${escapeHTML(programme.title || "Programme title")}
                        </h3>

                        <p class="oe-course-card-provider">
                            ${escapeHTML(providerName)}
                        </p>

                    <div class="oe-course-card-tags">
                        ${[studyMode, duration, qualification]
                            .filter(
                                (value) =>
                                    value &&
                                    !["not listed", "not specified", "n/a", "unknown"].includes(
                                        value.trim().toLowerCase(),
                                    ),
                            )
                            .map((value) => `<span>${escapeHTML(value.trim())}</span>`)
                            .join("")}
                    </div>


                    </div>
                </div>

                <div class="oe-course-card-footer">
                    <div class="oe-course-card-actions">
                        <button
                            type="button"
                            class="oe-button oe-outline"
                            data-view-details="${escapeHTML(id)}"
                        >View Details</button>

                        <button
                            type="button"
                            class="oe-button oe-primary"
                            data-enquire-programme="${escapeHTML(id)}"
                        >Enquire Now</button>

                        <button
                            type="button"
                            class="oe-button oe-outline"
                            data-compare-programme="${escapeHTML(id)}"
                            aria-pressed="${compared.includes(String(id))}"
                            ${!compared.includes(String(id)) && compared.length >= 4 ? "disabled" : ""}
                        >${compared.includes(String(id)) ? "Added to compare" : "Compare"}</button>
                    </div>
                </div>
            </article>
        `;
    };

    const render = () => {
        const state = getState();
        const sort = byId("oe-sort")?.value || "";

        const filtered = programmes.filter((programme) => matches(programme, state));

        if (sort === "name") {
            filtered.sort((a, b) => String(a.title || "").localeCompare(String(b.title || "")));
        }

        if (sort === "lowest") {
            filtered.sort((a, b) => (a.tuitionAmount ?? Infinity) - (b.tuitionAmount ?? Infinity));
        }

        if (sort === "highest") {
            filtered.sort(
                (a, b) => (b.tuitionAmount ?? -Infinity) - (a.tuitionAmount ?? -Infinity),
            );
        }

        if (sort === "shortest" || sort === "longest") {
            filtered.sort((a, b) => {
                const aDuration = Number.parseFloat(a.duration) || Infinity;
                const bDuration = Number.parseFloat(b.duration) || Infinity;

                return sort === "shortest" ? aDuration - bDuration : bDuration - aDuration;
            });
        }

        const resultCount = byId("oe-result-count");
        const empty = byId("oe-empty");

        if (resultCount) {
            resultCount.textContent =
                `${filtered.length} ` +
                `${filtered.length === 1 ? "discovery option" : "discovery options"} · illustrative sample`;
        }

        if (empty) empty.hidden = filtered.length !== 0;

        results.innerHTML = filtered.slice(0, visibleLimit).map(renderProgrammeCard).join("");

        const pathNote = root.querySelector(".oe-path-country-note");
        if (pathNote) {
            const country = byId("oe-filter-country")?.value || "";
            const unspecified = country
                ? programmes.filter((programme) => programme.country === "Not specified").length
                : 0;
            pathNote.textContent = country
                ? `${country}: showing catalogue entries for this destination and entries with no verified country (${unspecified} not specified). Verify eligibility and delivery options with each institution.`
                : "Choose a destination to see the programmes in this catalogue for that country. If a programme has no verified destination, it remains labelled as not specified.";
        }

        observeCards();

        const loadMore = byId("oe-load-more");

        if (loadMore) {
            loadMore.hidden = filtered.length <= visibleLimit;
        }

        const chips = [];

        for (const key of filters) {
            const value = state[key];

            if (value) {
                const displayValue = value === "10000" ? "Under ₹10,000" : value;

                chips.push(`
                    <button type="button" data-clear-filter="${escapeHTML(key)}">
                        ${escapeHTML(displayValue)}
                        <span aria-hidden="true">×</span>
                    </button>
                `);
            }
        }

        const activeFilters = byId("oe-active-filters");

        if (activeDegree) {
            chips.unshift(
                `<button type="button" data-clear-degree>Degree: ${escapeHTML(activeDegree)} <span aria-hidden="true">×</span></button>`,
            );
        }

        if (activeFilters) {
            activeFilters.innerHTML = chips.join("");
        }

        updateCompareBar();
    };

    const updateCompareBar = () => {
        let bar = byId("oe-compare-bar");

        if (!bar) {
            bar = document.createElement("div");
            bar.id = "oe-compare-bar";
            bar.className = "oe-compare-bar";
            bar.setAttribute("aria-live", "polite");
            root.append(bar);
        }

        const names = compared
            .map((id) => programmes.find((programme) => String(programme.id) === String(id)))
            .filter(Boolean)
            .map((programme) => programme.title);

        bar.hidden = compared.length === 0;

        bar.innerHTML = `
            <span>
                <b>${compared.length} of 4</b> selected to compare
                ${names.length ? `: ${names.map(escapeHTML).join(", ")}` : ""}
            </span>

            <div>
                <button
                    type="button"
                    class="oe-button oe-outline"
                    id="oe-clear-compare"
                >Clear comparison</button>

                <button
                    type="button"
                    class="oe-button oe-primary"
                    id="oe-show-compare"
                    ${compared.length < 2 ? "disabled" : ""}
                >Compare selected</button>
            </div>
        `;
    };

    const compareView = () => {
        const selected = compared
            .map((id) => programmes.find((programme) => String(programme.id) === String(id)))
            .filter(Boolean);

        let dialog = byId("oe-compare-dialog");

        if (!dialog) {
            dialog = document.createElement("dialog");
            dialog.id = "oe-compare-dialog";
            dialog.className = "oe-compare-dialog";
            root.append(dialog);
        }

        const rows = [
            ["Provider", (p) => p.providerName],
            ["Country", (p) => p.country],
            ["Qualification", (p) => p.qualificationType],
            ["Subject", (p) => p.subject],
            ["Study mode", (p) => p.studyMode],
            ["Duration", (p) => p.duration],
            ["Tuition", (p) => formatTuition(p)],
            ["Entry requirements", () => "Check provider website"],
            ["Recognition", () => "Verify with official regulator"],
        ];

        dialog.innerHTML = `
            <div class="oe-dialog-head">
                <div>
                    <p class="oe-eyebrow">YOUR SHORTLIST</p>
                    <h2>Compare programmes</h2>
                </div>

                <button
                    type="button"
                    class="oe-icon-button"
                    data-close-dialog
                    aria-label="Close comparison"
                >×</button>
            </div>

            <div class="oe-table-wrap">
                <table class="oe-compare-table">
                    <thead>
                        <tr>
                            <th scope="col">Programme detail</th>
                            ${selected
                                .map(
                                    (p) => `
                                <th scope="col">
                                    ${escapeHTML(p.title)}
                                    <button
                                        type="button"
                                        class="oe-remove-compare"
                                        data-remove-compare="${escapeHTML(p.id)}"
                                    >Remove</button>
                                </th>
                            `,
                                )
                                .join("")}
                        </tr>
                    </thead>

                    <tbody>
                        ${rows
                            .map(
                                ([label, get]) => `
                            <tr>
                                <th scope="row">${escapeHTML(label)}</th>
                                ${selected
                                    .map(
                                        (p) => `
                                    <td>${escapeHTML(get(p) || "Not specified")}</td>
                                `,
                                    )
                                    .join("")}
                            </tr>
                        `,
                            )
                            .join("")}

                    </tbody>
                </table>
            </div>

            <p class="oe-dialog-note">
                Illustrative sample data. Verify programme details, fees,
                admission requirements and recognition with the provider.
            </p>

            <div class="oe-dialog-actions">
                <button
                    type="button"
                    class="oe-button oe-outline"
                    id="oe-dialog-clear"
                >Clear comparison</button>

                <button
                    type="button"
                    class="oe-button oe-primary"
                    data-close-dialog
                >Done</button>
            </div>
        `;

        if (!dialog.open) dialog.showModal();
    };

    const openProgrammePicker = () => {
        if (!programmePickerDialog?.isConnected) {
            programmePickerDialog = document.createElement("dialog");
            programmePickerDialog.id = "oe-programme-picker";
            programmePickerDialog.className = "oe-compare-dialog oe-programme-picker";
            root.append(programmePickerDialog);
        }

        // Build combined list of programmes and institutions for comparison
        const pickerItems = [
            ...programmes.map((programme) => ({
                id: String(programme.id),
                type: "programme",
                title: programme.title,
                subtitle: programme.providerName,
                meta: `${programme.country || "Destination not listed"} · ${programme.educationLevel || "Level not listed"}`,
                searchText: `${programme.title} ${programme.providerName} ${programme.subject} ${programme.country} ${programme.qualificationType}`,
            })),
            ...ALL_DISCOVERY_INSTITUTIONS.map((institution) => ({
                id: String(institution.id),
                type: "institution",
                title: institution.name,
                subtitle: institution.type,
                meta: `${institution.city || ""}${institution.city && institution.country ? " · " : ""}${institution.country || ""}`,
                searchText: `${institution.name} ${institution.city || ""} ${institution.country || ""} ${(institution.subjects || []).join(" ")} ${(institution.levels || []).join(" ")}`,
            })),
        ];

        programmePickerDialog.innerHTML = `
          <div class="oe-dialog-head"><div><p class="oe-eyebrow">COMPARE PROGRAMMES & INSTITUTIONS</p><h2>Choose up to 4 options to compare</h2></div>
            <button type="button" class="oe-icon-button" data-close-picker aria-label="Close">×</button></div>
          <label class="oe-picker-search"><span class="oe-visually-hidden">Search programmes and institutions</span>
            <input type="search" id="oe-picker-query" placeholder="Search by name, subject, or destination…" autocomplete="off" role="combobox" aria-autocomplete="list" aria-controls="oe-picker-results"></label>
          <p class="oe-picker-count" aria-live="polite"></p>
          <div class="oe-picker-results" id="oe-picker-results" role="listbox"></div>
          <div class="oe-dialog-actions"><button type="button" class="oe-button oe-outline" data-clear-picker>Clear selections</button>
            <button type="button" class="oe-button oe-primary" id="oe-picker-compare" ${compared.length < 2 ? "disabled" : ""}>Compare selected (${compared.length}/4)</button></div>`;

        const query = programmePickerDialog.querySelector("#oe-picker-query");
        const drawPicker = () => {
            const term = query.value.trim().toLocaleLowerCase();
            const available = pickerItems.filter((item) => !term || item.searchText.toLocaleLowerCase().includes(term));
            programmePickerDialog.querySelector(".oe-picker-count").textContent = `${available.length} options${term ? " match your search" : " available"}.`;
            programmePickerDialog.querySelector("#oe-picker-results").innerHTML = available.slice(0, 60).map((item) => {
                const id = item.id;
                const selected = compared.includes(id);
                const isInstitution = item.type === "institution";
                return `<label class="oe-picker-option"><input type="checkbox" data-picker-programme="${escapeHTML(id)}" data-picker-type="${item.type}" ${selected ? "checked" : ""} ${!selected && compared.length >= 4 ? "disabled" : ""}><span><b>${escapeHTML(item.title)}</b><small>${escapeHTML(item.subtitle)} · ${escapeHTML(item.meta || "Not specified")}</small></span></label>`;
            }).join("") || `<p class="oe-picker-empty">No programmes or institutions match. Try a different name, subject, or destination.</p>`;
            programmePickerDialog.querySelector("#oe-picker-compare").textContent = `Compare selected (${compared.length}/4)`;
            programmePickerDialog.querySelector("#oe-picker-compare").disabled = compared.length < 2;
        };
        query.addEventListener("input", drawPicker);
        drawPicker();
        if (!programmePickerDialog.open) programmePickerDialog.showModal();
        query.focus();
    };

    const renderStudyGuide = (country = studyGuideCountry) => {
        const content = byId("oe-study-guide-content");
        if (!content) return;
        const selected = careerStudyPaths.find((item) => item.country === country) || careerStudyPaths[0];
        studyGuideCountry = selected.country;
        content.innerHTML = `
          <div class="oe-career-path-heading"><div><p class="oe-eyebrow">${escapeHTML(selected.country.toUpperCase())} · STEP-BY-STEP</p><h2>${selected.country === "India" ? "Online study path for India" : `Online study path for ${escapeHTML(selected.country)}`}</h2></div></div>
          <ol class="oe-career-step-list">${selected.steps.map((step, index) => `<li class="oe-career-step-item"><span class="oe-career-step-number">${String(index + 1).padStart(2, "0")}</span><p>${escapeHTML(step)}</p></li>`).join("")}</ol>
         `;
        const sidebar = root.querySelector(".oe-study-guide-sidebar");
        if (sidebar) sidebar.innerHTML = careerStudyPaths.map((item) => `<button type="button" class="oe-study-guide-country${item.country === selected.country ? " is-active" : ""}" data-study-guide-select="${escapeHTML(item.country)}" aria-pressed="${item.country === selected.country}">${escapeHTML(item.country)}<span aria-hidden="true">→</span></button>`).join("");
    };

    const openStudyGuide = (country = studyGuideCountry) => {
        const guide = byId("oe-study-guide");
        if (!guide) return;
        guide.hidden = false;
        renderStudyGuide(country);
    };

    const populateUniversityMenu = () => {
        const menu = byId("oe-university-menu");
        if (!menu) return;
        const results = byId("oe-university-menu-results");
        const institutions = [...new Map(ALL_DISCOVERY_INSTITUTIONS
            .filter((item) => item?.name)
            .map((item) => [String(item.name).trim().toLocaleLowerCase(), item])).values()]
            .sort((a, b) => String(a.name).localeCompare(String(b.name)));
        if (!results) return;
        const draw = () => {
            const query = byId("oe-university-search")?.value.trim().toLocaleLowerCase() || "";
            const matches = institutions.filter((item) => `${item.name} ${item.country || ""} ${item.city || ""}`.toLocaleLowerCase().includes(query));
            results.innerHTML = matches.length
                ? matches.map((item) => `<button type="button" class="oe-university-menu-item" data-university-menu-id="${escapeHTML(item.id)}"><span>${escapeHTML(item.name)}</span><small>${escapeHTML(item.country || "Country not listed")}</small></button>`).join("")
                : '<span class="oe-university-menu-empty">No universities match your search.</span>';
        };
        const search = byId("oe-university-search");
        if (search && search.dataset.bound !== "true") {
            search.dataset.bound = "true";
            search.addEventListener("input", draw);
        }
        draw();
    };

    const populateCourseMenu = () => {
        const results = byId("oe-course-menu-results");
        if (!results) return;
        const draw = () => {
            const query = byId("oe-course-search")?.value.trim().toLocaleLowerCase() || "";
            const matches = programmes.filter((programme) => `${programme.title || ""} ${programme.providerName || ""} ${programme.subject || ""} ${programme.educationLevel || ""} ${programme.country || ""}`.toLocaleLowerCase().includes(query));
            results.innerHTML = matches.length
                ? matches.map((programme) => `<button type="button" class="oe-university-menu-item" data-course-menu-id="${escapeHTML(programme.id)}"><span>${escapeHTML(programme.title || "Untitled programme")}</span><small>${escapeHTML([programme.providerName, programme.subject, programme.country].filter(Boolean).join(" · ") || "Programme details not specified")}</small></button>`).join("")
                : '<span class="oe-university-menu-empty">No courses match your search.</span>';
        };
        const search = byId("oe-course-search");
        if (search && search.dataset.bound !== "true") {
            search.dataset.bound = "true";
            search.addEventListener("input", draw);
        }
        draw();
    };

    const clearAll = () => {
        for (const key of filters) {
            const input = byId(`oe-filter-${key}`);
            if (input) input.value = "";
        }

        const query = byId("oe-hero-query");

        if (query) query.value = "";

        visibleLimit = 6;
        setActiveDegree("");
        const heroLevel = byId("oe-hero-level");
        const heroDestination = byId("oe-hero-destination");
        if (heroLevel) heroLevel.value = "";
        if (heroDestination) heroDestination.value = "";
        render();
    };

    const updateInstitutionCompare = () => {
        const bar = byId("oe-institution-compare-bar");
        const count = byId("oe-institution-compare-count");
        const showButton = byId("oe-inst-compare-show");

        if (bar) bar.hidden = institutionCompared.length === 0;

        if (count) {
            count.textContent = `${institutionCompared.length} selected`;
        }

        if (showButton) {
            showButton.disabled = institutionCompared.length < 2;
        }

        root.querySelectorAll("[data-institution-compare-toggle]").forEach((button) => {
            const selected = institutionCompared.includes(button.dataset.institutionCompareToggle);
            button.textContent = selected ? "Added to compare" : "Compare";
            button.setAttribute("aria-pressed", String(selected));
            button.disabled = !selected && institutionCompared.length >= 3;
        });
    };

    const filterInstitutions = () => {
        const country = byId("oe-inst-country")?.value || "";
        const level = byId("oe-inst-level")?.value || "";
        const subject = byId("oe-inst-subject")?.value || "";
        const mode = byId("oe-inst-mode")?.value || "";

        const cards = [...root.querySelectorAll(".oe-institution-card")];

        const matchingCards = cards.filter(
            (card) =>
                (!country || card.dataset.country === country) &&
                (!level || (card.dataset.levels || "").split("|").includes(level)) &&
                (!subject || (card.dataset.subjects || "").split("|").includes(subject)) &&
                (!mode || (card.dataset.modes || "").split("|").includes(mode)),
        );

        cards.forEach((card) => {
            const index = matchingCards.indexOf(card);

            card.hidden = index < 0 || (!institutionsExpanded && index >= 4);
        });

        const empty = byId("oe-institution-empty");
        const more = byId("oe-institution-more");
        const toggle = byId("oe-institution-toggle");

        if (empty) empty.hidden = matchingCards.length !== 0;
        if (more) more.hidden = matchingCards.length <= 4;

        if (toggle) {
            toggle.textContent = institutionsExpanded
                ? "Show fewer institutions"
                : `Show all ${matchingCards.length} matching institutions`;
        }
    };

    byId("oe-institution-toggle")?.addEventListener("click", () => {
        institutionsExpanded = !institutionsExpanded;
        filterInstitutions();
    });

    ["oe-inst-country", "oe-inst-level", "oe-inst-subject", "oe-inst-mode"].forEach((id) => {
        byId(id)?.addEventListener("change", () => {
            institutionsExpanded = false;
            filterInstitutions();
        });
    });

    byId("oe-inst-clear")?.addEventListener("click", () => {
        ["oe-inst-country", "oe-inst-level", "oe-inst-subject", "oe-inst-mode"].forEach((id) => {
            const input = byId(id);
            if (input) input.value = "";
        });

        institutionsExpanded = false;
        filterInstitutions();
    });

    filterInstitutions();
    updateInstitutionCompare();

    root.addEventListener("click", (event) => {
        const courseMenuItem = event.target.closest("[data-course-menu-id]");
        if (courseMenuItem) {
            event.preventDefault();
            openProgrammeDetails(courseMenuItem.dataset.courseMenuId);
            courseMenuItem.closest("details")?.removeAttribute("open");
            byId("oe-nav-links")?.classList.remove("is-open");
            byId("oe-menu-toggle")?.setAttribute("aria-expanded", "false");
            return;
        }
        const universityMenuItem = event.target.closest("[data-university-menu-id]");
        if (universityMenuItem) {
            event.preventDefault();
            const institution = ALL_DISCOVERY_INSTITUTIONS.find((item) => String(item.id) === universityMenuItem.dataset.universityMenuId);
            if (institution) openInstitutionDetails(institution.id);
            universityMenuItem.closest("details")?.removeAttribute("open");
            byId("oe-nav-links")?.classList.remove("is-open");
            byId("oe-menu-toggle")?.setAttribute("aria-expanded", "false");
            return;
        }
        const openGuideLink = event.target.closest("[data-open-study-guide]");
        if (openGuideLink) {
            event.preventDefault();
            if (openGuideLink.tagName === "SUMMARY") {
                const studyDropdown = openGuideLink.closest("details");
                if (studyDropdown) studyDropdown.open = false;
            }
            if (programmes.length) openStudyGuide(studyGuideCountry);
            else {
                const studyGuide = byId("oe-study-guide");
                if (studyGuide) studyGuide.hidden = false;
                byId("oe-study-guide-content")?.scrollIntoView({ behavior: "smooth", block: "center" });
            }
            byId("oe-nav-links")?.classList.remove("is-open");
            byId("oe-menu-toggle")?.setAttribute("aria-expanded", "false");
            return;
        }
        const guideCountryButton = event.target.closest("[data-study-guide-select]");
        if (guideCountryButton) {
            renderStudyGuide(guideCountryButton.dataset.studyGuideSelect);
            return;
        }
        if (event.target.closest("[data-close-study-guide]")) {
            const guide = byId("oe-study-guide");
            if (guide) guide.hidden = true;
            return;
        }
        const guideProgrammes = event.target.closest("[data-study-guide-open-programme]");
        if (guideProgrammes) {
            const programme = programmes.find((item) => String(item.id) === guideProgrammes.dataset.studyGuideOpenProgramme);
            if (programme) openProgrammeDetails(programme.id);
            return;
        }
        const guideInstitution = event.target.closest("[data-study-guide-open-institution]");
        if (guideInstitution) {
            const institution = ALL_DISCOVERY_INSTITUTIONS.find((item) => String(item.id) === guideInstitution.dataset.studyGuideOpenInstitution);
            if (institution) openInstitutionDetails(institution.id);
            return;
        }
        if (event.target.closest("[data-study-guide-all]")) {
            byId("oe-programmes")?.scrollIntoView({ behavior: "smooth", block: "start" });
            return;
        }
        if (event.target.closest("[data-open-programme-picker]")) {
            event.preventDefault();
            openProgrammePicker();
            return;
        }
        if (event.target.closest("[data-close-picker]")) {
            programmePickerDialog?.close();
            return;
        }
        if (event.target.closest("[data-clear-picker]")) {
            compared = [];
            syncStorage();
            render();
            openProgrammePicker();
            return;
        }
        if (event.target.closest("#oe-picker-compare")) {
            programmePickerDialog?.close();
            compareView();
            return;
        }
        const menu = event.target.closest(".oe-menu-toggle");

        if (menu) {
            const expanded = menu.getAttribute("aria-expanded") === "true";

            menu.setAttribute("aria-expanded", String(!expanded));
            byId("oe-nav-links")?.classList.toggle("is-open", !expanded);
        }

        const filterToggle = event.target.closest(".oe-filter-toggle");

        if (filterToggle) {
            const expanded = filterToggle.getAttribute("aria-expanded") === "true";

            filterToggle.setAttribute("aria-expanded", String(!expanded));
            byId("oe-filters")?.classList.toggle("is-open", !expanded);
        }

        const degreeCard = event.target.closest("[data-degree-filter]");

        if (degreeCard) {
            setActiveDegree(degreeCard.dataset.degreeFilter || "");
            const queryInput = byId("oe-hero-query");
            if (queryInput) queryInput.value = "";
            for (const key of filters) {
                const input = byId(`oe-filter-${key}`);
                if (input) input.value = "";
            }
            const heroLevel = byId("oe-hero-level");
            const heroDestination = byId("oe-hero-destination");
            if (heroLevel) heroLevel.value = "";
            if (heroDestination) heroDestination.value = "";
            visibleLimit = 6;
            render();
            byId("oe-programmes")?.scrollIntoView({ behavior: "smooth", block: "start" });
            return;
        }

        const subject = event.target.closest("[data-subject]");

        if (subject) {
            setActiveDegree("");
            const aliases = {
                "Computer Science": "Computer Science & IT",
                "AI & Machine Learning": "Artificial Intelligence",
                "Data Science": "Data Science",
                Business: "Business & Management",
                Engineering: "Engineering & Technology",
                Healthcare: "Medicine & Healthcare",
                Finance: "Finance & Accounting",
                "Digital Marketing": "Marketing",
                Cybersecurity: "Cybersecurity",
                Design: "Design & Media",
                Psychology: "Psychology",
                Education: "Education",
            };

            const subjectFilter = byId("oe-filter-subject");

            if (subjectFilter) {
                subjectFilter.value = aliases[subject.dataset.subject] || subject.dataset.subject;
            }

            render();

            byId("oe-programmes")?.scrollIntoView({
                behavior: "smooth",
                block: "start",
            });
        }

        const level = event.target.closest("[data-level]");

        if (level) {
            setActiveDegree("");
            const levelFilter = byId("oe-filter-level");

            if (levelFilter) {
                levelFilter.value = level.dataset.level;
            }

            render();

            byId("oe-programmes")?.scrollIntoView({
                behavior: "smooth",
                block: "start",
            });
        }

        const similarLink = event.target.closest("[data-find-similar]");

        if (similarLink) {
            for (const key of filters) {
                const input = byId(`oe-filter-${key}`);
                if (input) input.value = "";
            }

            const queryInput = byId("oe-hero-query");
            if (queryInput) queryInput.value = similarLink.dataset.findSimilar;

            visibleLimit = 6;
            render();
            byId("oe-programmes")?.scrollIntoView({
                behavior: "smooth",
                block: "start",
            });
            return;
        }

        const queryLink = event.target.closest("[data-query]");

        if (queryLink) {
            setActiveDegree("");
            const queryInput = byId("oe-hero-query");

            if (queryInput) {
                queryInput.value = queryLink.dataset.query;
            }

            render();

            byId("oe-programmes")?.scrollIntoView({
                behavior: "smooth",
                block: "start",
            });
        }

        // Programme card: View Details
        const viewDetails = event.target.closest("[data-view-details]");

        if (viewDetails) {
            openProgrammeDetails(viewDetails.dataset.viewDetails);
            return;
        }

        // Programme card / popup: Enquire Now
        const enquireButton = event.target.closest("[data-enquire-programme]");

        if (enquireButton) {
            openEnquiry("programme", enquireButton.dataset.enquireProgramme);
            return;
        }

        const compareProgrammeButton = event.target.closest("[data-compare-programme]");

        if (compareProgrammeButton) {
            const id = compareProgrammeButton.dataset.compareProgramme;
            const isAddingSelection = !compared.includes(String(id));
            if (compared.includes(id)) {
                compared = compared.filter((item) => item !== id);
            } else if (compared.length < 4) {
                compared = [...compared, id];
            }
            syncStorage();
            render();
            if (isAddingSelection && compared.length === 2) compareView();
            return;
        }

        // Institution card / popup: Enquire Now
        const institutionCompareButton = event.target.closest("[data-institution-compare-toggle]");

        if (institutionCompareButton) {
            const id = institutionCompareButton.dataset.institutionCompareToggle;
            institutionCompared = institutionCompared.includes(id)
                ? institutionCompared.filter((item) => item !== id)
                : institutionCompared.length < 3
                  ? [...institutionCompared, id]
                  : institutionCompared;
            updateInstitutionCompare();
            return;
        }

        const institutionEnquiryButton = event.target.closest("[data-enquire-institution]");

        if (institutionEnquiryButton) {
            openEnquiry("institution", institutionEnquiryButton.dataset.enquireInstitution);
            return;
        }

        const favouriteButton = event.target.closest("[data-favourite]");

        if (favouriteButton) {
            const id = favouriteButton.dataset.favourite;

            favourites = favourites.includes(id)
                ? favourites.filter((item) => item !== id)
                : [...favourites, id];

            syncStorage();
            render();
            return;
        }

        if (event.target.closest("[data-clear-degree]")) {
            setActiveDegree("");
            render();
            return;
        }

        const clearChip = event.target.closest("[data-clear-filter]");

        if (clearChip) {
            const input = byId(`oe-filter-${clearChip.dataset.clearFilter}`);

            if (input) input.value = "";

            render();
        }

        if (event.target.closest("#oe-clear, #oe-clear-mobile, #oe-empty-reset")) {
            clearAll();
        }

        if (event.target.closest("#oe-load-more")) {
            visibleLimit += 6;
            render();
        }

        if (event.target.closest("#oe-show-compare")) {
            compareView();
        }

        if (event.target.closest("#oe-clear-compare, #oe-dialog-clear")) {
            compared = [];
            syncStorage();
            render();
            byId("oe-compare-dialog")?.close();
        }

        const remove = event.target.closest("[data-remove-compare]");

        if (remove) {
            compared = compared.filter((id) => id !== remove.dataset.removeCompare);

            syncStorage();
            render();

            if (compared.length < 2) {
                byId("oe-compare-dialog")?.close();
            } else {
                compareView();
            }
        }

        if (event.target.closest("[data-close-dialog]")) {
            byId("oe-compare-dialog")?.close();
        }

        // Close the details popup or the enquiry popup
        if (event.target.closest("[data-close-details]")) {
            event.target.closest("dialog")?.close();
        }

        if (event.target.closest("#oe-inst-compare-clear")) {
            institutionCompared = [];

            root.querySelectorAll("[data-institution-compare]").forEach((input) => {
                input.checked = false;
            });

            updateInstitutionCompare();
        }

        if (event.target.closest("#oe-inst-compare-show")) {
            const selected = institutionCompared
                .map((id) =>
                    ALL_DISCOVERY_INSTITUTIONS.find((item) => String(item.id) === String(id)),
                )
                .filter(Boolean);

            let dialog = byId("oe-institution-dialog");

            if (!dialog) {
                dialog = document.createElement("dialog");
                dialog.id = "oe-institution-dialog";
                dialog.className = "oe-compare-dialog";
                root.append(dialog);
            }

            const institutionRows = [
                ["Country / city", (item) => `${item.city}, ${item.country}`],
                ["Institution type", (item) => item.type],
                ["Programme levels listed", (item) => (item.levels || []).join(", ")],
                ["Subjects shown", (item) => (item.subjects || []).join(", ")],
                ["Delivery modes", (item) => (item.modes || []).join(", ")],
                ["Online programme information", (item) => item.programmeNote],
                ["Source checked", (item) => item.lastVerifiedAt],
            ];

            dialog.innerHTML = `
                <div class="oe-dialog-head">
                    <div>
                        <p class="oe-eyebrow">INSTITUTION SHORTLIST</p>
                        <h2>Compare institutions</h2>
                    </div>

                    <button
                        type="button"
                        class="oe-icon-button"
                        data-close-institution-dialog
                        aria-label="Close comparison"
                    >×</button>
                </div>

                <div class="oe-table-wrap">
                    <table class="oe-compare-table">
                        <thead>
                            <tr>
                                <th scope="col">Institution detail</th>
                                ${selected
                                    .map(
                                        (item) => `
                                    <th scope="col">${escapeHTML(item.name)}</th>
                                `,
                                    )
                                    .join("")}
                            </tr>
                        </thead>

                        <tbody>
                            ${institutionRows
                                .map(
                                    ([label, get]) => `
                                <tr>
                                    <th scope="row">${escapeHTML(label)}</th>
                                    ${selected
                                        .map(
                                            (item) => `
                                        <td>${escapeHTML(get(item) || "Not specified")}</td>
                                    `,
                                        )
                                        .join("")}
                                </tr>
                            `,
                                )
                                .join("")}

                            <tr>
                                <th scope="row">Official institution page</th>
                                ${selected
                                    .map((item) => {
                                        const url = safeExternalUrl(item.url);

                                        return `
                                        <td>
                                            ${
                                                url
                                                    ? `<a href="#online-education-lead-form" data-oe-lead-institution="${escapeHTML(item.name)}" data-oe-lead-topic="Institution information request">Request institution details</a>`
                                                    : "Not provided"
                                            }
                                        </td>
                                    `;
                                    })
                                    .join("")}
                            </tr>
                        </tbody>
                    </table>
                </div>

                <p class="oe-dialog-note">
                    Programme details, admissions, delivery, fees and
                    recognition may change. Confirm them with the institution.
                </p>

                <div class="oe-dialog-actions">
                    <button
                        type="button"
                        class="oe-button oe-outline"
                        id="oe-inst-dialog-clear"
                    >Clear comparison</button>

                    <button
                        type="button"
                        class="oe-button oe-primary"
                        data-close-institution-dialog
                    >Done</button>
                </div>
            `;

            if (!dialog.open) dialog.showModal();
        }

        if (event.target.closest("#oe-inst-dialog-clear")) {
            institutionCompared = [];

            root.querySelectorAll("[data-institution-compare]").forEach((input) => {
                input.checked = false;
            });

            updateInstitutionCompare();
            byId("oe-institution-dialog")?.close();
        }

        if (event.target.closest("[data-close-institution-dialog]")) {
            byId("oe-institution-dialog")?.close();
        }

        if (event.target.closest(".oe-nav-links a")) {
            byId("oe-nav-links")?.classList.remove("is-open");
            byId("oe-menu-toggle")?.setAttribute("aria-expanded", "false");
        }
    });

    root.addEventListener(
        "click",
        (event) => {
            const button = event.target.closest("[data-view-institution-details]");
            if (!button) return;
            event.preventDefault();
            event.stopPropagation();
            openInstitutionDetails(button.dataset.viewInstitutionDetails, button);
        },
        true,
    );

    root.addEventListener("submit", (event) => {
        const form = event.target.closest("[data-oe-enquiry-form]");

        if (!form) return;

        event.preventDefault();
        handleEnquirySubmit(form);
    });

    results.addEventListener("change", (event) => {
        const checkbox = event.target.closest("[data-compare]");

        if (!checkbox) return;

        const id = checkbox.dataset.compare;

        if (checkbox.checked && compared.length >= 4) {
            checkbox.checked = false;
            return;
        }

        const isAddingSelection = checkbox.checked;
        compared = checkbox.checked ? [...compared, id] : compared.filter((item) => item !== id);

        syncStorage();
        render();
        if (isAddingSelection && compared.length === 2) compareView();
    });

    for (const key of filters) {
        byId(`oe-filter-${key}`)?.addEventListener("change", render);
    }

    byId("oe-filter-degree")?.addEventListener("change", (event) => {
        setActiveDegree(event.currentTarget.value);
        render();
    });

    byId("oe-sort")?.addEventListener("change", render);

    root.addEventListener("change", (event) => {
        const pickerCheckbox = event.target.closest("[data-picker-programme]");
        if (pickerCheckbox) {
            const id = pickerCheckbox.dataset.pickerProgramme;
            compared = pickerCheckbox.checked
                ? [...compared.filter((item) => String(item) !== id), id].slice(0, 4)
                : compared.filter((item) => String(item) !== id);
            syncStorage();
            updateCompareBar();
            openProgrammePicker();
            return;
        }
        const checkbox = event.target.closest("[data-institution-compare]");

        if (!checkbox) return;

        const id = checkbox.dataset.institutionCompare;

        if (checkbox.checked && institutionCompared.length >= 3) {
            checkbox.checked = false;
            return;
        }

        institutionCompared = checkbox.checked
            ? [...institutionCompared, id]
            : institutionCompared.filter((item) => item !== id);

        updateInstitutionCompare();
    });

    byId("oe-hero-search-form")?.addEventListener("submit", (event) => {
        event.preventDefault();

        for (const key of filters) {
            const input = byId(`oe-filter-${key}`);
            if (input) input.value = "";
        }

        const levelFilter = byId("oe-filter-level");
        const countryFilter = byId("oe-filter-country");
        if (levelFilter) levelFilter.value = byId("oe-hero-level")?.value || "";
        if (countryFilter) countryFilter.value = byId("oe-hero-destination")?.value || "";

        setActiveDegree("");
        visibleLimit = 6;
        render();

        byId("oe-programmes")?.scrollIntoView({
            behavior: "smooth",
            block: "start",
        });
    });

    byId("oe-hero-query")?.addEventListener("input", render);

    try {
        // Assign image URLs to every programme before filtering or rendering.
        programmes = addProgrammeImages(await getOnlineEducationProgrammes());
        removeEmptyLevelCards();
        populateUniversityMenu();
        populateCourseMenu();

        const populateProgrammeSelect = (selectId, values, label) => {
            const select = byId(selectId);
            if (!select) return;
            const existing = [...select.options].slice(1).map((option) => option.value);
            const available = [...new Set([...values, ...existing])]
                .map((value) => String(value || "").trim())
                .filter(
                    (value) =>
                        value &&
                        !["not specified", "not listed", "n/a", "unknown"].includes(
                            value.toLowerCase(),
                        ),
                )
                .sort((a, b) => a.localeCompare(b));
            select.innerHTML =
                `<option value="">${label}</option>` +
                available
                    .map(
                        (value) =>
                            `<option value="${escapeHTML(value)}">${escapeHTML(value)}</option>`,
                    )
                    .join("");
        };
        const programmeLevels = programmes.map((programme) => programme.educationLevel);
        const programmeCountries = programmes.map((programme) => programme.country);
        populateProgrammeSelect("oe-hero-level", programmeLevels, "All Levels");
        populateProgrammeSelect("oe-filter-level", programmeLevels, "Levels");
        populateProgrammeSelect("oe-hero-destination", programmeCountries, "All Destinations");
        populateProgrammeSelect("oe-filter-country", programmeCountries, "Destinations");

        const availableIds = new Set(programmes.map((programme) => String(programme.id)));

        compared = compared.filter((id) => availableIds.has(String(id)));

        favourites = favourites.filter((id) => availableIds.has(String(id)));

        syncStorage();
        const initialQuery = new URLSearchParams(location.search).get("q");
        if (initialQuery && byId("oe-hero-query")) {
            byId("oe-hero-query").value = initialQuery;
        }
        render();
        if (compared.length >= 2) compareView();

        const programmeQuery = new URLSearchParams(location.search);
        const enquiryProgramme = programmeQuery.get("enquireProgramme");
        const detailsProgramme = programmeQuery.get("viewProgramme");

        if (enquiryProgramme) {
            openEnquiry("programme", enquiryProgramme);
        } else if (detailsProgramme) {
            openProgrammeDetails(detailsProgramme);
        }
    } catch (error) {
        console.error("Unable to load online education programmes.", error);

        const resultCount = byId("oe-result-count");

        if (resultCount) {
            resultCount.textContent = "Programme listings are temporarily unavailable.";
        }

        results.innerHTML = `
            <div class="oe-load-error" role="status" aria-live="polite">
                <p>Programme listings are temporarily unavailable. You can still use the comparison guide and learning resources on this page. Please try again later or check current programme information directly with the provider.</p>
                <p>For Indian online and Open and Distance Learning higher-education programmes, request help checking the institution, programme, mode and admission session against the official <a href="#online-education-lead-form" data-oe-lead-topic="UGC-DEB recognition check" data-oe-lead-programme="UGC-DEB recognition and admission-session check" data-oe-lead-provider="UGC Distance Education Bureau">UGC-DEB information</a>.</p>
            </div>
        `;
    }
}

