
import "../../assets/js/studyAbroadEnquiry.js";

/* =========================================================
   STEPINSTUDENTS — STUDY ABROAD COST
========================================================= */

const LAST_VERIFIED = "28 December 2026";

const escapeHtml = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
    })[char]);


const costOptions = [
    {
        country: "USA",
        destination: "usa",
        flag: "🇺🇸",
        currency: "USD",

        tuition:
            "Tuition and mandatory fees depend on the university, programme and study level. Check the institution's annual cost-of-attendance estimate.",

        living:
            "Housing, food and other expenses vary considerably by campus location and lifestyle.",

        financialRequirement:
            "Use the financial estimate supplied by your institution for your admission and student visa documentation. There is no single nationwide student budget.",

        planning:
            "Compare undergraduate, graduate and programme-specific costs before selecting a university.",

        sources: [
            {
                label: "EducationUSA — Finance Your Studies",
                topic: "tuition fees and overall education expenses",
            },
        ],
    },

    {
        country: "United Kingdom",
        destination: "uk",
        flag: "🇬🇧",
        currency: "GBP",

        tuition:
            "Undergraduate: £11,400–£38,000 per year. Postgraduate: £9,000–£30,000 per year. Actual fees depend on the course and university.",

        living:
            "Study UK budgeting guidance: around £1,300–£1,400 per month in London and £900–£1,300 elsewhere in the UK.",

        financialRequirement:
            "Current Student visa maintenance requirement: £1,570 per month in London or £1,203 outside London, for up to nine months. Course fees are additional.",

        planning:
            "Check the course fees on your Confirmation of Acceptance for Studies (CAS) and the current GOV.UK financial requirements.",

        sources: [
            {
                label: "Study UK — Tuition and Living Costs",
                topic: "UK university tuition, accommodation and living expenses",
            },
            {
                label: "GOV.UK — Student Visa Financial Requirements",
                topic: "UK student visa funds and financial requirements",
            },
        ],
    },

    {
        country: "Canada",
        destination: "canada",
        flag: "🇨🇦",
        currency: "CAD",

        tuition:
            "2026 university tuition averages: CAD 41,746 per year for international undergraduates and CAD 24,028 for graduate students. College diploma programmes are approximately CAD 16,000–25,000 per year.",

        living:
            "IRCC financial-support requirement for one applicant outside Quebec: CAD 23,448 for the first year, for applications on or after September 1, 2026. This excludes tuition and transportation.",

        financialRequirement:
            "You must demonstrate sufficient funds for tuition, living expenses and transportation. Quebec has separate financial requirements.",

        planning:
            "Budget for your selected university, programme and province. The published figures are not a complete total-study-cost quotation.",

        sources: [
            {
                label: "EduCanada — Study Costs",
                topic: "Canadian university tuition and student living expenses",
            },
            {
                label: "IRCC — Proof of Financial Support",
                topic: "Canadian student visa funds and financial requirements",
            },
        ],
    },

    {
        country: "Australia",
        destination: "australia",
        flag: "🇦🇺",
        currency: "AUD",

        tuition:
            "Course fees vary by education provider, qualification and subject. Check the registered course and provider's published international student fees.",

        living:
            "The current student visa financial-capacity figure includes AUD 29,710 for 12 months of living costs for the primary student.",

        financialRequirement:
            "You must also account for the first 12 months of course fees and travel costs. Additional funds may be required for accompanying family members.",

        planning:
            "Compare the actual course fee, location and accommodation costs. Visa financial-capacity figures are not a guarantee that your full living budget will be sufficient.",

        sources: [
            {
                label: "Australian Home Affairs — Student Visa",
                topic: "Australian student visa finances and living costs",
            },
            {
                label: "CRICOS — Registered Courses and Providers",
                topic: "Australian institution and course fee information",
            },
        ],
    },

    {
        country: "Germany",
        destination: "germany",
        flag: "🇩🇪",
        currency: "EUR",

        tuition:
            "Fees depend on the university, state and programme. Many public universities have no general tuition fee for eligible programmes, but semester contributions and programme-specific charges may apply.",

        living:
            "DAAD estimates general student living expenses at approximately €900–€1,200 per month. Semester contributions commonly vary by institution.",

        financialRequirement:
            "The 2026 student visa financial reference includes at least €11,904 in a blocked account, or another accepted form of financial proof.",

        planning:
            "Check whether your chosen university charges tuition, semester contributions or additional programme fees.",

        sources: [
            {
                label: "DAAD — Costs of Education and Living",
                topic: "German university fees and student living costs",
            },
            {
                label: "Make it in Germany — Studying Visa",
                topic: "German student visa and blocked-account financial requirements",
            },
        ],
    },

    {
        country: "France",
        destination: "france",
        flag: "🇫🇷",
        currency: "EUR",

        tuition:
            "For 2026–2027, published differentiated public higher-education registration fees for non-EU students are €2,902 for Bachelor's, €3,950 for Master's and €398 for Doctoral studies, subject to applicable exemptions and institutional rules.",

        living:
            "Plan for accommodation, food, transport, insurance and other expenses. Paris and other major cities can have substantially different budgets from smaller university towns.",

        financialRequirement:
            "Check the current student visa financial-resource requirement through the official France-Visas assistant before submitting your application.",

        planning:
            "Confirm whether differentiated tuition applies to your institution and programme. Scholarships and exemptions may affect your final costs.",

        sources: [
            {
                label: "Campus France — 2026–2027 Tuition Fees",
                topic: "French university tuition fees and exemptions",
            },
            {
                label: "Campus France — Preparing Your Budget",
                topic: "French student accommodation and living expenses",
            },
            {
                label: "France-Visas — Visa Assistant",
                topic: "French student visa financial requirements",
            },
        ],
    },
];


/* =========================================================
   BUDGET ENQUIRY MESSAGE
========================================================= */

function getBudgetMessage(country, topic) {
    return (
        `I would like a detailed study abroad budget estimate for ${country}. ` +
        `Please help me understand tuition and course fees, accommodation, ` +
        `living expenses, student visa financial requirements, insurance, ` +
        `travel costs and other expected expenses. ` +
        `I am particularly interested in ${topic}. ` +
        `Please contact me to discuss the estimated budget and suitable ` +
        `study options for my plans.`
    );
}


/* =========================================================
   RENDER COST DETAILS
========================================================= */

function renderCostDetail(icon, label, value) {
    return `
        <div class="cost-card-detail">

            <span class="cost-detail-icon" aria-hidden="true">
                ${icon}
            </span>

            <div>
                <span>${escapeHtml(label)}</span>
                <strong>${escapeHtml(value)}</strong>
            </div>

        </div>
    `;
}


/* =========================================================
   RENDER BUDGET GUIDANCE LINKS
========================================================= */

function renderCostSources(sources, country, destination) {
    if (!sources?.length) {
        return "";
    }

    return `
        <div class="cost-card-sources">

            <span class="cost-card-sources-heading">
                REQUEST PERSONALIZED BUDGET GUIDANCE
            </span>

            ${sources.map((source) => `
                <a
                    href="#study-abroad-lead-form"
                    data-study-abroad-enquiry
                    data-enquiry-destination="${destination}"
                    data-enquiry-title="${escapeHtml(country)} — Budget Estimate"
                    data-enquiry-message="${escapeHtml(
                        getBudgetMessage(country, source.topic)
                    )}"
                    aria-label="Request a ${escapeHtml(country)} budget estimate"
                >
                    <strong>
                        Get budget help — ${escapeHtml(source.label)}
                    </strong>

                    <span aria-hidden="true">→</span>
                </a>
            `).join("")}

        </div>
    `;
}


/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function StudyAbroadCost() {

    return `
        <section
            class="study-abroad-cost"
            id="study-abroad-cost"
            aria-labelledby="study-abroad-cost-title"
        >

            <div class="study-abroad-cost-container">

                <header class="study-abroad-cost-header">

                    <div class="study-abroad-section-eyebrow">
                        PLAN YOUR BUDGET
                    </div>

                    <h2 id="study-abroad-cost-title">
                        Study Abroad Costs
                        <span>& Living Expenses</span>
                    </h2>

                    <p>
                        Planning to study abroad from India?
                        Compare tuition fees, living expenses and
                        financial requirements across popular study
                        destinations. Request personalized budget
                        guidance for your preferred country.
                    </p>

                </header>


                <div class="study-abroad-cost-grid">

                    ${costOptions.map((country) => `
                        <article class="study-abroad-cost-card">

                            <div class="cost-card-header">

                                <div class="cost-card-country">

                                    <span
                                        class="cost-card-flag"
                                        aria-hidden="true"
                                    >
                                        ${country.flag}
                                    </span>

                                    <div>
                                        <span>STUDY DESTINATION</span>

                                        <h3>
                                            ${escapeHtml(country.country)}
                                        </h3>
                                    </div>

                                </div>

                                <span
                                    class="cost-card-currency"
                                    aria-label="Currency ${country.currency}"
                                >
                                    ${country.currency}
                                </span>

                            </div>


                            <div class="cost-card-details">

                                ${renderCostDetail(
                                    "🎓",
                                    "Tuition and Course Fees",
                                    country.tuition
                                )}

                                ${renderCostDetail(
                                    "🏠",
                                    "Living Expenses",
                                    country.living
                                )}

                                ${renderCostDetail(
                                    "💳",
                                    "Visa Financial Requirements",
                                    country.financialRequirement
                                )}

                                ${renderCostDetail(
                                    "📋",
                                    "Budget Planning",
                                    country.planning
                                )}

                            </div>


                            ${renderCostSources(
                                country.sources,
                                country.country,
                                country.destination
                            )}


                            <button
                                type="button"
                                class="cost-explore-button"
                                data-study-abroad-enquiry
                                data-enquiry-destination="${country.destination}"
                                data-enquiry-title="${escapeHtml(country.country)} — Personalized Budget"
                                data-enquiry-message="${escapeHtml(
                                    getBudgetMessage(
                                        country.country,
                                        "a complete personalized cost estimate for tuition, living expenses, accommodation, travel, insurance and student visa financial requirements"
                                    )
                                )}"
                            >
                                Request Personalized Budget
                                <span aria-hidden="true">→</span>
                            </button>

                        </article>
                    `).join("")}

                </div>


                <div class="study-abroad-cost-note">

                    <span
                        class="study-abroad-cost-note-icon"
                        aria-hidden="true"
                    >
                        💡
                    </span>

                    <div>

                        <strong>
                            Understand the difference between study costs
                            and visa financial requirements
                        </strong>

                        <p>
                            Tuition fees, living expenses, accommodation
                            and visa proof-of-funds requirements are
                            different costs. Financial proof figures
                            are not necessarily the total amount you
                            will spend. Costs vary by university,
                            programme, city, academic session and
                            personal circumstances. Always verify
                            current details with the relevant university
                            and government authority before applying.
                        </p>

                    </div>

                </div>


                <p class="study-abroad-cost-last-verified">
                    Cost information reviewed on ${LAST_VERIFIED}.
                    Government requirements and university fees can
                    change. Confirm the latest information before
                    submitting an application.
                </p>

            </div>

        </section>
    `;
}
