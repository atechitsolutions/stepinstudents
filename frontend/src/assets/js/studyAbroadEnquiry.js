
/* =========================================================
   STEPINSTUDENTS — STUDY ABROAD ENQUIRY HELPER
   All Study Abroad CTAs use the existing lead form.
========================================================= */

const VALID_DESTINATIONS = new Set([
    "",
    "usa",
    "uk",
    "canada",
    "australia",
    "germany",
    "ireland",
    "new-zealand",
    "france",
    "not-sure",
]);

function normalizeDestination(value) {
    const normalized = String(value || "not-sure")
        .trim()
        .toLowerCase();

    const aliases = {
        "united kingdom": "uk",
        "great britain": "uk",
        "united states": "usa",
        "united states of america": "usa",
        "europe": "not-sure",
        "uk, europe and usa": "not-sure",
        "europe and partner countries": "not-sure",
    };

    const result = aliases[normalized] || normalized;

    return VALID_DESTINATIONS.has(result)
        ? result
        : "not-sure";
}

export function openStudyAbroadEnquiry({
    destination = "not-sure",
    title = "Study Abroad enquiry",
    message = "",
} = {}) {
    const section = document.getElementById(
        "study-abroad-lead-form"
    );

    const form = document.getElementById(
        "study-abroad-lead-form-element"
    );

    const destinationField = document.getElementById(
        "study-abroad-destination"
    );

    const messageField = document.getElementById(
        "study-abroad-message"
    );

    const nameField = document.getElementById(
        "study-abroad-name"
    );

    const selectedNote = document.querySelector(
        "[data-selected-institution-note]"
    );

    const messageCount = document.getElementById(
        "study-abroad-message-count"
    );

    if (
        !section ||
        !form ||
        !destinationField ||
        !messageField
    ) {
        console.error(
            "StepInStudents Study Abroad enquiry form could not be found."
        );

        return false;
    }

    /* Set preferred destination */
    const selectedDestination = normalizeDestination(destination);

    destinationField.value = selectedDestination;

    destinationField.dispatchEvent(
        new Event("change", { bubbles: true })
    );

    /* Fill enquiry message */
    const enquiryMessage = String(message || "").trim().slice(0, 1000);

    messageField.value = enquiryMessage;

    messageField.dispatchEvent(
        new Event("input", { bubbles: true })
    );

    /* Update character counter */
    if (messageCount) {
        messageCount.textContent = String(enquiryMessage.length);
    }

    /* Show the prefilled-enquiry notice */
    if (selectedNote) {
        selectedNote.hidden = false;

        selectedNote.textContent =
            `${title}. Your destination and enquiry message have been ` +
            "filled in. Please complete your contact details and submit the form.";
    }

    /* Set the form URL hash without reloading */
    const targetUrl =
        window.location.pathname +
        window.location.search +
        "#study-abroad-lead-form";

    window.history.replaceState(
        {},
        "",
        targetUrl
    );

    /* Scroll to the existing form */
    section.scrollIntoView({
        behavior: "smooth",
        block: "start",
    });

    /* Focus name field after scrolling */
    window.setTimeout(() => {
        nameField?.focus({ preventScroll: true });
    }, 650);

    return true;
}


/* =========================================================
   DELEGATED CLICK HANDLER
========================================================= */

function bindStudyAbroadEnquiryLinks() {
    if (
        typeof document === "undefined" ||
        window.__studyAbroadCommonEnquiryBound
    ) {
        return;
    }

    window.__studyAbroadCommonEnquiryBound = true;

    document.addEventListener("click", (event) => {
        const trigger = event.target.closest(
            "[data-study-abroad-enquiry]"
        );

        if (!trigger) {
            return;
        }

        event.preventDefault();

        const destination =
            trigger.dataset.enquiryDestination || "not-sure";

        const title =
            trigger.dataset.enquiryTitle || "Study Abroad enquiry";

        const message =
            trigger.dataset.enquiryMessage ||
            `I would like guidance regarding ${title}. Please contact me to discuss suitable study options and the next steps.`;

        openStudyAbroadEnquiry({
            destination,
            title,
            message,
        });
    });
}

if (
    typeof window !== "undefined" &&
    typeof document !== "undefined"
) {
    bindStudyAbroadEnquiryLinks();
}
