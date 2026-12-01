import institutionOverviews from "../../data/institution-overviews.json";
import { recordCollegeEvent } from "../../services/collegePartnerService.js";

function escapeHtml(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function normalizeMatch(value) {
    return String(value ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/&/g, " and ")
        .replace(/[^a-z0-9]+/g, " ")
        .trim()
        .replace(/\s+/g, " ");
}

function getSuppliedOverview(institution) {
    const name = normalizeMatch(institution.name);
    const country = normalizeMatch(institution.country);
    return institutionOverviews.find(
        (entry) => normalizeMatch(entry.name) === name && normalizeMatch(entry.country) === country,
    );
}
function displayValue(value) {
    return value == null || String(value).trim() === "" ? "" : String(value).trim();
}

function field(label, value, className = "") {
    const content = displayValue(value);
    if (!content) return "";
    return `
        <div class="study-abroad-details-field ${className}">
            <strong>${escapeHtml(label)}</strong>
            <span>${escapeHtml(content)}</span>
        </div>
    `;
}

function listField(label, value) {
    const items = String(value ?? "")
        .split(";")
        .map((item) => item.trim())
        .filter(Boolean);
    if (!items.length) return "";
    return `
        <section class="study-abroad-details-section">
            <h3>${escapeHtml(label)}</h3>
            <ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
        </section>
    `;
}

function section(title, content) {
    if (!content.trim()) return "";
    return `
        <section class="study-abroad-details-section">
            <h3>${escapeHtml(title)}</h3>
            ${content}
        </section>
    `;
}

function slug(value) {
    return String(value || "institution")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
}

function createModalMarkup(institution) {
    const location = [institution.city, institution.state, institution.country]
        .filter(Boolean)
        .filter((value, index, values) => values.indexOf(value) === index)
        .join(", ");
    const image = displayValue(institution.coverImageUrl);
    const imageSource = displayValue(institution.imageSourceUrl);
    const licenseUrl = displayValue(institution.imageLicenseUrl);
    const imageName = `${slug(institution.name)}-campus${image.match(/\.(jpg|jpeg|png|webp)(?:$|\?)/i)?.[0]?.replace(/\?.*$/, "") || ".jpg"}`;
    const suppliedOverview = getSuppliedOverview(institution);
    const partnerRecordId = Number(institution.id);

    const academic = [
        listField("Popular courses in the supplied directory", institution.popularCourses),
        field("Directory ranking examples", institution.rankings),
    ].join("");
    const admissions = [
        field("Typical intakes", institution.intakes),
        field("English test examples", institution.englishTests),
    ].join("");
    const costs = [
        field("Tuition range listed", institution.tuition),
        field("Estimated living costs", institution.livingCost),
    ].join("");
    const scholarships = listField("Scholarships listed", institution.scholarships);
    const imageCredit = image
        ? `
            <div class="study-abroad-details-image-credit">
                <span>Photo: ${escapeHtml(institution.imageAttribution || "Wikimedia Commons contributor")}</span>
                ${
                    institution.imageLicense
                        ? `<span>License: ${escapeHtml(institution.imageLicense)}${licenseUrl ? ` · <a href="${escapeHtml(licenseUrl)}" target="_blank" rel="noopener noreferrer">license terms</a>` : ""}</span>`
                        : ""
                }
                ${imageSource ? `<a href="${escapeHtml(imageSource)}" target="_blank" rel="noopener noreferrer">Photo source ↗</a>` : ""}
            </div>
        `
        : `<div class="study-abroad-details-image-placeholder"><span>Campus photo not verified yet</span></div>`;

    return `
        <div class="study-abroad-details-overlay" data-study-abroad-details-overlay aria-hidden="false">
            <div class="study-abroad-details-backdrop" data-study-abroad-details-close></div>
            <article class="study-abroad-details-modal" role="dialog" aria-modal="true" aria-labelledby="study-abroad-details-title">
                <button type="button" class="study-abroad-details-close" data-study-abroad-details-close aria-label="Close institution details">×</button>
                ${image ? `<div class="study-abroad-details-image"><img src="${escapeHtml(image)}" alt="${escapeHtml(institution.name)} campus" loading="lazy">${imageCredit}</div>` : imageCredit}
                <div class="study-abroad-details-body">
                    <span class="study-abroad-details-type">${escapeHtml(institution.type || "Institution")}</span>
                    <h2 id="study-abroad-details-title">${escapeHtml(institution.name || "Institution")}</h2>
                    ${location ? `<p class="study-abroad-details-location">📍 ${escapeHtml(location)}</p>` : ""}
                    ${
                        suppliedOverview
                            ? section(
                                  "Institution overview",
                                  `<p class="study-abroad-details-overview-copy">${escapeHtml(suppliedOverview.overview)}</p><span class="study-abroad-details-confidence">Source confidence: ${escapeHtml(suppliedOverview.confidence)}</span>`,
                              )
                            : institution.description
                              ? section(
                                    "Institution overview",
                                    `<p class="study-abroad-details-overview-copy">${escapeHtml(institution.description)}</p>`,
                                )
                              : ""
                    }
                    ${section("Academics", academic)}
                    ${section("Admissions", admissions)}
                    ${section("Costs", costs)}
                    ${section("Scholarships", scholarships)}
                    ${institution.postStudyWork ? section("Post-study work (country guidance)", field("Directory note", institution.postStudyWork)) : ""}

                    <div class="study-abroad-details-actions">
                        <a class="study-abroad-details-button" href="#study-abroad-counselling" data-study-abroad-consultation>Free consulting ↗</a>
                        ${Number.isInteger(partnerRecordId) && partnerRecordId > 0 ? `<a class="study-abroad-details-button secondary" href="/college/enquire?institutionId=${partnerRecordId}" data-college-enquiry-link>Enquire with this college</a>` : ""}
                        <button type="button" class="study-abroad-details-button secondary" data-study-abroad-details-close>Close</button>
                    </div>
                </div>
            </article>
        </div>
    `;
}

export function openInstitutionDetails(institution) {
    closeInstitutionDetails();
    document.body.insertAdjacentHTML("beforeend", createModalMarkup(institution));
    const overlay = document.querySelector("[data-study-abroad-details-overlay]");
    if (!overlay) return;
    if (Number.isInteger(Number(institution.id)) && Number(institution.id) > 0) {
        // Card launches are tracked by the single delegated click handler.
        // Direct programmatic opens still count as profile views.
        const openedFromCard = Boolean(document.activeElement?.closest?.(".institution-card"));
        if (!openedFromCard)
            recordCollegeEvent(Number(institution.id), "PROFILE_VIEW").catch(() => {});
    }
    overlay.querySelector("[data-college-enquiry-link]")?.addEventListener("click", (event) => {
        event.preventDefault();
        const destination = event.currentTarget.href;
        recordCollegeEvent(Number(institution.id), "ENQUIRY_CLICK")
            .catch(() => {})
            .finally(() => window.location.assign(destination));
    });
    overlay.querySelectorAll("[data-study-abroad-details-close]").forEach((element) => {
        element.addEventListener("click", closeInstitutionDetails);
    });
    document.body.classList.add("study-abroad-details-open");
    overlay
        .querySelector("[data-study-abroad-consultation]")
        ?.addEventListener("click", (event) => {
            event.preventDefault();
            closeInstitutionDetails();
            window.location.hash = "study-abroad-counselling";
            requestAnimationFrame(() =>
                document
                    .getElementById("study-abroad-counselling")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" }),
            );
        });
    overlay.querySelector(".study-abroad-details-close")?.focus();
}

export function closeInstitutionDetails() {
    const overlay = document.querySelector("[data-study-abroad-details-overlay]");
    if (overlay) overlay.remove();
    document.body.classList.remove("study-abroad-details-open");
}

export function bindInstitutionDetailButtons(container, institutionMap) {
    if (!container || container.dataset.detailsBound === "true") return;
    container.dataset.detailsBound = "true";
    container.addEventListener("click", (event) => {
        const button = event.target.closest(".institution-card-action[data-action='details']");
        if (!button || !container.contains(button)) return;
        const card = button.closest(".institution-card");
        const id = card?.dataset.institutionId;
        if (!id) return;
        const institution = institutionMap.get(String(id));
        if (!institution) return;
        event.preventDefault();
        openInstitutionDetails(institution);
    });
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeInstitutionDetails();
    });
}
