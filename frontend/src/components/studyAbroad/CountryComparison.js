
import "../../assets/js/studyAbroadEnquiry.js";

/* =========================================================
   COUNTRY DATA
========================================================= */

const countries = [
    {
        id: "usa",
        name: "USA",
        destination: "usa",
        flag: "🇺🇸",
        institutions:
            "Compare SEVP-certified institutions and their programmes.",
        tuition:
            "Varies by university, programme, study level and location.",
        courseFit:
            "Explore STEM, business, technology, humanities and research programmes.",
        duration:
            "Depends on the qualification and individual programme.",
        workRules:
            "F-1 students need the applicable authorisation before undertaking practical training.",
        officialGuidance:
            "USCIS — Optional Practical Training",
        enquiryMessage:
            "I am interested in studying in the USA. Please guide me about universities, courses, tuition fees, F-1 student visa requirements, OPT and the overall study abroad application process.",
    },
    {
        id: "uk",
        name: "United Kingdom",
        destination: "uk",
        flag: "🇬🇧",
        institutions:
            "Compare universities and their course-specific entry requirements.",
        tuition:
            "Varies by institution, course, qualification and location.",
        courseFit:
            "Explore business, law, healthcare, arts, sciences and technology.",
        duration:
            "Check the duration published for each degree programme.",
        workRules:
            "Graduate visa eligibility and duration depend on qualification and application date.",
        officialGuidance:
            "GOV.UK — Graduate Visa",
        enquiryMessage:
            "I am interested in studying in the United Kingdom. Please guide me about universities, courses, tuition fees, admission requirements, student visa requirements and post-study options.",
    },
    {
        id: "canada",
        name: "Canada",
        destination: "canada",
        flag: "🇨🇦",
        institutions:
            "Check designated learning institutions and eligible programmes.",
        tuition:
            "Varies by institution, programme, level and province.",
        courseFit:
            "Explore technology, business, engineering, health and other fields.",
        duration:
            "Depends on the institution and programme structure.",
        workRules:
            "A PGWP is available only to graduates meeting the applicable eligibility requirements.",
        officialGuidance:
            "IRCC — Post-Graduation Work Permit",
        enquiryMessage:
            "I am interested in studying in Canada. Please guide me about designated learning institutions, courses, tuition fees, student visa requirements, financial proof and post-graduation work permit eligibility.",
    },
    {
        id: "australia",
        name: "Australia",
        destination: "australia",
        flag: "🇦🇺",
        institutions:
            "Compare institutions and courses registered for international students.",
        tuition:
            "Depends on the university, qualification and programme.",
        courseFit:
            "Explore business, information technology, engineering and health sciences.",
        duration:
            "Check the official course duration and study requirements.",
        workRules:
            "Temporary Graduate visa eligibility depends on the applicable stream and requirements.",
        officialGuidance:
            "Australian Home Affairs — Temporary Graduate Visa",
        enquiryMessage:
            "I am interested in studying in Australia. Please guide me about universities, registered courses, tuition fees, admission requirements, student visa and post-study options.",
    },
    {
        id: "germany",
        name: "Germany",
        destination: "germany",
        flag: "🇩🇪",
        institutions:
            "Compare public universities, private universities and other higher education institutions.",
        tuition:
            "Fees vary by institution, programme and state. Additional semester contributions may apply.",
        courseFit:
            "Explore engineering, technology, natural sciences, business and humanities.",
        duration:
            "Depends on the degree, course structure and university.",
        workRules:
            "Residence and employment permissions depend on your qualification and applicable immigration rules.",
        officialGuidance:
            "DAAD — Studying in Germany",
        enquiryMessage:
            "I am interested in studying in Germany. Please guide me about public and private universities, tuition fees, semester contributions, English-taught courses, admission requirements and student visa financial requirements.",
    },
    {
        id: "france",
        name: "France",
        destination: "france",
        flag: "🇫🇷",
        institutions:
            "Compare universities, specialised institutions and recognised programmes.",
        tuition:
            "Varies by institution, programme and applicable fee category.",
        courseFit:
            "Explore business, arts, design, engineering, sciences and humanities.",
        duration:
            "Depends on the degree level and individual programme.",
        workRules:
            "Visa and residence permissions depend on your qualification and current regulations.",
        officialGuidance:
            "France-Visas — Student Visa",
        enquiryMessage:
            "I am interested in studying in France. Please guide me about universities, courses, tuition fees, scholarships, admission requirements, student visa financial requirements and application steps.",
    },
];


/* =========================================================
   HTML ESCAPING
========================================================= */

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
    })[char]);
}


/* =========================================================
   COUNTRY COMPARISON COMPONENT
========================================================= */

export default function CountryComparison() {
    return `
        <section
            class="study-abroad-country-comparison"
            id="study-abroad-country-comparison"
            aria-labelledby="study-abroad-country-comparison-title"
        >

            <div class="study-abroad-country-comparison-container">

                <header class="study-abroad-country-comparison-header">

                    <div class="study-abroad-section-eyebrow">
                        COMPARE DESTINATIONS
                    </div>

                    <h2 id="study-abroad-country-comparison-title">
                        Compare Study Abroad
                        <span>Destinations</span>
                    </h2>

                    <p>
                        Compare study destinations for Indian students
                        by institution type, tuition considerations,
                        course options, programme duration and
                        visa requirements.
                    </p>

                </header>


                <div
                    class="study-abroad-country-selector"
                    role="tablist"
                    aria-label="Select a study destination"
                >
                    ${countries.map((country, index) => `
                        <button
                            type="button"
                            class="country-selector-button ${
                                index === 0 ? "active" : ""
                            }"
                            data-country-select="${country.id}"
                            aria-selected="${index === 0}"
                            role="tab"
                        >
                            ${country.flag}
                            ${country.id === "uk" ? "UK" : escapeHtml(country.name)}
                        </button>
                    `).join("")}
                </div>


                <div
                    class="study-abroad-country-comparison-grid"
                    data-country-comparison-grid
                >

                    ${countries.map((country) => `
                        <article
                            class="study-abroad-country-comparison-card"
                            data-country-comparison-card
                            data-country="${country.id}"
                        >

                            <div class="country-comparison-card-header">

                                <div class="country-comparison-country">

                                    <span class="country-comparison-flag">
                                        ${country.flag}
                                    </span>

                                    <div>
                                        <span>STUDY DESTINATION</span>
                                        <h3>${escapeHtml(country.name)}</h3>
                                    </div>

                                </div>

                                <button
                                    type="button"
                                    class="country-comparison-save"
                                    aria-label="Save ${escapeHtml(country.name)}"
                                    aria-pressed="false"
                                >
                                    ♡
                                </button>

                            </div>


                            <div class="country-comparison-details">

                                <div class="country-comparison-detail">
                                    <span aria-hidden="true">🎓</span>

                                    <div>
                                        <span>Institutions</span>
                                        <strong>
                                            ${escapeHtml(country.institutions)}
                                        </strong>
                                    </div>
                                </div>


                                <div class="country-comparison-detail">
                                    <span aria-hidden="true">💰</span>

                                    <div>
                                        <span>Tuition and Fees</span>
                                        <strong>
                                            ${escapeHtml(country.tuition)}
                                        </strong>
                                    </div>
                                </div>


                                <div class="country-comparison-detail">
                                    <span aria-hidden="true">📚</span>

                                    <div>
                                        <span>Course Options</span>
                                        <strong>
                                            ${escapeHtml(country.courseFit)}
                                        </strong>
                                    </div>
                                </div>


                                <div class="country-comparison-detail">
                                    <span aria-hidden="true">⏱</span>

                                    <div>
                                        <span>Programme Duration</span>
                                        <strong>
                                            ${escapeHtml(country.duration)}
                                        </strong>
                                    </div>
                                </div>


                                <div class="country-comparison-detail">
                                    <span aria-hidden="true">💼</span>

                                    <div>
                                        <span>Visa and Work Rules</span>
                                        <strong>
                                            ${escapeHtml(country.workRules)}
                                        </strong>
                                    </div>
                                </div>


                                <div class="country-comparison-detail">
                                    <span aria-hidden="true">🔗</span>

                                    <div>
                                        <span>Guidance Topic</span>

                                        <strong>
                                            <a
                                                href="#study-abroad-lead-form"
                                                data-study-abroad-enquiry
                                                data-enquiry-destination="${country.destination}"
                                                data-enquiry-title="${escapeHtml(country.officialGuidance)} — ${escapeHtml(country.name)}"
                                                data-enquiry-message="${escapeHtml(country.enquiryMessage + " I would also like help understanding " + country.officialGuidance + ". Please contact me to discuss my options.")}"
                                            >
                                                Request guidance about ${escapeHtml(country.officialGuidance)}
                                            </a>
                                        </strong>
                                    </div>
                                </div>

                            </div>


                            <a
                                href="#study-abroad-lead-form"
                                class="country-comparison-explore-button"
                                data-study-abroad-enquiry
                                data-enquiry-destination="${country.destination}"
                                data-enquiry-title="Study in ${escapeHtml(country.name)}"
                                data-enquiry-message="${escapeHtml(country.enquiryMessage)}"
                            >
                                Get ${escapeHtml(country.name)} Guidance
                                <span aria-hidden="true">→</span>
                            </a>

                        </article>
                    `).join("")}

                </div>


                <p class="country-comparison-disclaimer">
                    Information is provided as a starting point for
                    destination research. Tuition fees, course availability,
                    entry requirements and immigration rules can change.
                    Final eligibility and application decisions are made
                    by the relevant university and government authorities.
                </p>

            </div>

        </section>
    `;
}
