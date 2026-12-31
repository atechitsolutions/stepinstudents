
import "../../assets/js/studyAbroadEnquiry.js";

/* =========================================================
   SCHOLARSHIP DATA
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


const scholarships = [
    {
        id: "inlaks-2027",
        name: "Inlaks Scholarship",
        country: "UK, Europe and USA",
        destination: "not-sure",
        flag: "🌍",
        level: "Masters • MPhil • Doctoral",
        coverage: "Funding up to USD 120,000, subject to award terms",
        type: "2027 Application Information",
        status: "2027 instructions published",
        statusType: "active",

        description:
            "Funding opportunity for eligible Indian graduates seeking postgraduate study at selected institutions in the UK, Europe and USA.",

        eligibility:
            "Indian passport holders must satisfy the current residency, academic, admission and subject-specific conditions. Some subjects are excluded.",

        applicationNote:
            "The 2027 application instructions list 31 March 2027, 12 noon, as the submission deadline. Review the complete instructions before applying.",

        officialLabel: "2027 application instructions",

        message:
            "I am interested in the Inlaks Scholarship for postgraduate study. Please guide me about its 2027 eligibility requirements, participating institutions, eligible courses, funding coverage, documents and application deadline.",
    },
    {
        id: "erasmus-mundus",
        name: "Erasmus Mundus Joint Masters",
        country: "Europe and partner countries",
        destination: "not-sure",
        flag: "🇪🇺",
        level: "Masters",
        coverage:
            "Selected scholarships contribute to participation costs, travel, visa and living expenses",
        type: "International Joint Master's",
        status: "Programme-specific deadlines",
        statusType: "check",

        description:
            "Joint master's programmes delivered by groups of higher education institutions in multiple countries. Students worldwide can apply.",

        eligibility:
            "Applicants generally need a bachelor's degree or must be in their final year and graduate before the master's programme starts.",

        applicationNote:
            "Many programme applications take place between October and January, but each master's programme sets its own deadline and scholarship selection rules.",

        officialLabel: "European Commission programme details",

        message:
            "I am interested in Erasmus Mundus Joint Master's scholarships. Please guide me about suitable programmes, participating European universities, eligibility, scholarship coverage, application documents and programme-specific deadlines.",
    },
    {
        id: "chevening",
        name: "Chevening Scholarship",
        country: "United Kingdom",
        destination: "uk",
        flag: "🇬🇧",
        level: "Masters",
        coverage:
            "Funding benefits depend on the official Chevening award terms",
        type: "UK Government Scholarship",
        status: "2027–2028 applications closed",
        statusType: "closed",

        description:
            "UK Government scholarship programme for eligible applicants pursuing an eligible master's course in the United Kingdom.",

        eligibility:
            "Criteria include citizenship of an eligible country, an undergraduate degree, qualifying work experience and a commitment to return home for two years.",

        applicationNote:
            "The official India programme page currently confirms that the 2027–2028 application cycle is closed. Check for the next application cycle.",

        officialLabel: "Chevening India official page",

        message:
            "I am interested in the Chevening Scholarship for studying in the United Kingdom. Please guide me about eligibility, work-experience requirements, eligible master's courses, scholarship coverage and the next application cycle.",
    },
    {
        id: "daad",
        name: "DAAD Scholarships",
        country: "Germany",
        destination: "germany",
        flag: "🇩🇪",
        level: "Postgraduate • Doctoral • Research",
        coverage:
            "Funding varies by individual scholarship programme",
        type: "German Academic Exchange Service",
        status: "Search current funding options",
        statusType: "check",

        description:
            "DAAD provides a searchable database of scholarship and funding opportunities for students, graduates and researchers.",

        eligibility:
            "Nationality, academic background, work experience, subject and language requirements depend on the individual funding programme.",

        applicationNote:
            "Select India as your country of origin and review the specific programme requirements and application deadline.",

        officialLabel: "DAAD scholarship database",

        message:
            "I am interested in DAAD scholarships for studying in Germany. Please help me identify suitable scholarships, postgraduate or doctoral programmes, eligibility criteria, funding coverage, language requirements and application deadlines.",
    },
    {
        id: "fulbright-nehru",
        name: "Fulbright-Nehru Master's Fellowships",
        country: "United States",
        destination: "usa",
        flag: "🇺🇸",
        level: "Masters",
        coverage:
            "The published fellowship includes tuition and fees, travel, living-related support and insurance, subject to its terms",
        type: "US–India Fellowship",
        status: "Previous published cycle: 2026–2027",
        statusType: "closed",

        description:
            "Fellowship for eligible Indian professionals demonstrating leadership and community involvement who want to pursue a master's degree in the United States.",

        eligibility:
            "The 2026–2027 master's call specified at least three years of relevant full-time professional experience, along with degree and academic requirements.",

        applicationNote:
            "The published 2026–2027 application deadline was 14 May 2025. This is not a currently open call; check USIEF for the next cycle.",

        officialLabel: "USIEF official fellowship information",

        message:
            "I am interested in Fulbright-Nehru Master's Fellowships for studying in the United States. Please guide me about eligibility, professional experience requirements, eligible subjects, funding coverage, supporting documents and the next application cycle.",
    },
    {
        id: "charpak-master",
        name: "France Excellence Charpak Master's Scholarship",
        country: "France",
        destination: "france",
        flag: "🇫🇷",
        level: "Masters",
        coverage:
            "The programme page lists a monthly allowance and specified student benefits; conditions apply",
        type: "France–India Scholarship",
        status: "Verify the next application cycle",
        statusType: "check",

        description:
            "French government scholarship opportunity for eligible Indian applicants pursuing full-time master's study at a French higher education institution.",

        eligibility:
            "The published programme conditions include Indian citizenship or OCI status, an age limit and prior application for admission to a French institution.",

        applicationNote:
            "Check the Campus France India page for the latest application timeline, eligible programmes and required documents.",

        officialLabel: "Campus France India scholarship details",

        message:
            "I am interested in the France Excellence Charpak Master's Scholarship. Please guide me about eligibility, French university admission, scholarship coverage, required documents, application dates and studying in France.",
    },
];


/* =========================================================
   SCHOLARSHIP ENQUIRY MESSAGE
========================================================= */

function getScholarshipMessage(scholarship, requestType) {
    return (
        `I am interested in the ${scholarship.name}. ` +
        `${scholarship.message} ` +
        `My study level: ${scholarship.level}. ` +
        `Funding information: ${scholarship.coverage}. ` +
        `Application status shown on StepInStudents: ${scholarship.status}. ` +
        `I clicked: ${requestType}. Please contact me to discuss my scholarship options.`
    );
}


/* =========================================================
   SCHOLARSHIP CARD
========================================================= */

export default function AbroadScholarships() {
    return `
        <section
            class="study-abroad-scholarships"
            id="abroad-scholarships"
            aria-labelledby="abroad-scholarships-title"
        >

            <div class="study-abroad-scholarships-container">

                <header class="study-abroad-scholarships-header">

                    <div class="study-abroad-section-eyebrow">
                        FUND YOUR EDUCATION
                    </div>

                    <h2 id="abroad-scholarships-title">
                        Study Abroad Scholarships
                        <span>for Indian Students</span>
                    </h2>

                    <p>
                        Explore international scholarships and funding
                        opportunities for Indian students. Compare study
                        levels, eligibility conditions, funding information
                        and application requirements. Request guidance
                        to understand suitable scholarship options.
                    </p>

                </header>


                <div class="study-abroad-scholarship-grid">

                    ${scholarships.map((scholarship) => `
                        <article class="study-abroad-scholarship-card">

                            <div class="scholarship-card-top">

                                <div class="scholarship-country">
                                    <span>${scholarship.flag}</span>
                                    ${escapeHtml(scholarship.country)}
                                </div>

                            </div>


                            <div class="scholarship-card-icon">
                                🎓
                            </div>


                            <div class="scholarship-card-content">

                                <span class="scholarship-card-label">
                                    ${escapeHtml(scholarship.type)}
                                </span>


                                <h3>
                                    ${escapeHtml(scholarship.name)}
                                </h3>


                                <p>
                                    ${escapeHtml(scholarship.description)}
                                </p>


                                <div class="scholarship-card-status scholarship-status--${escapeHtml(scholarship.statusType)}">
                                    ${escapeHtml(scholarship.status)}
                                </div>


                                <div class="scholarship-card-details">

                                    <div class="scholarship-detail">

                                        <span class="scholarship-detail-icon">
                                            📚
                                        </span>

                                        <div>
                                            <span>Study Level</span>

                                            <strong>
                                                ${escapeHtml(scholarship.level)}
                                            </strong>
                                        </div>

                                    </div>


                                    <div class="scholarship-detail">

                                        <span class="scholarship-detail-icon">
                                            💰
                                        </span>

                                        <div>
                                            <span>Funding Information</span>

                                            <strong>
                                                ${escapeHtml(scholarship.coverage)}
                                            </strong>
                                        </div>

                                    </div>


                                    <div class="scholarship-detail">

                                        <span class="scholarship-detail-icon">
                                            ✅
                                        </span>

                                        <div>
                                            <span>Eligibility</span>

                                            <strong>
                                                ${escapeHtml(scholarship.eligibility)}
                                            </strong>
                                        </div>

                                    </div>

                                </div>


                                <p class="scholarship-card-application-note">
                                    ${escapeHtml(scholarship.applicationNote)}
                                </p>


                                <a
                                    class="scholarship-official-link"
                                    href="#study-abroad-lead-form"
                                    data-study-abroad-enquiry
                                    data-enquiry-destination="${scholarship.destination}"
                                    data-enquiry-title="${escapeHtml(scholarship.name)} — Information Request"
                                    data-enquiry-message="${escapeHtml(getScholarshipMessage(scholarship, scholarship.officialLabel))}"
                                >
                                    Request guidance about ${escapeHtml(scholarship.officialLabel)}
                                    <span aria-hidden="true">→</span>
                                </a>


                                <button
                                    type="button"
                                    class="scholarship-explore-button"
                                    data-study-abroad-enquiry
                                    data-enquiry-destination="${scholarship.destination}"
                                    data-enquiry-title="${escapeHtml(scholarship.name)} — Scholarship Guidance"
                                    data-enquiry-message="${escapeHtml(getScholarshipMessage(scholarship, "Request guidance button"))}"
                                >
                                    Request Guidance
                                    <span aria-hidden="true">→</span>
                                </button>

                            </div>

                        </article>
                    `).join("")}

                </div>


                <div class="study-abroad-scholarships-footer">

                    <div class="study-abroad-scholarships-footer-content">

                        <span
                            class="study-abroad-scholarships-footer-icon"
                            aria-hidden="true"
                        >
                            💡
                        </span>

                        <div>

                            <strong>
                                Looking for the right scholarship?
                            </strong>

                            <span>
                                Tell us about your academic plans to
                                discuss suitable funding opportunities
                                and application preparation.
                            </span>

                        </div>

                    </div>

                </div>


                <p class="scholarship-last-verified">
                    Programme information checked on ${LAST_VERIFIED}.
                    Application dates, eligibility and funding terms
                    can change. Final scholarship decisions are
                    made by the official scholarship provider.
                </p>

            </div>

        </section>
    `;
}
