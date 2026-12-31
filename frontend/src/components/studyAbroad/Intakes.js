
import "../../assets/js/studyAbroadEnquiry.js";

/* =========================================================
   STUDY ABROAD INTAKES
========================================================= */

const intakes = [
    {
        id: "fall",
        name: "Fall Intake",
        months: "September – November",
        icon: "🍂",
        status: "Most Popular",

        description:
            "The main intake for international students with the widest range of universities, courses and scholarship opportunities.",

        countries:
            "USA • Canada • UK • Australia • Europe",

        application:
            "Applications usually open several months before the intake.",

        enquiryMessage:
            "I am interested in applying for the Fall Intake (September–November). Please help me identify suitable universities, available courses, application opening dates, deadlines, admission requirements and scholarship opportunities for this intake.",
    },
    {
        id: "spring",
        name: "Spring Intake",
        months: "January – February",
        icon: "🌱",
        status: "Popular",

        description:
            "A useful alternative for students who miss the main fall intake and want to begin their studies early in the year.",

        countries:
            "USA • Canada • UK • Australia",

        application:
            "Application timelines vary by university and course.",

        enquiryMessage:
            "I am interested in applying for the Spring Intake (January–February). Please guide me about universities accepting applications, suitable courses, admission deadlines, eligibility, required documents and available scholarships.",
    },
    {
        id: "summer",
        name: "Summer Intake",
        months: "May – July",
        icon: "☀️",
        status: "Limited Programs",

        description:
            "A smaller intake with selected universities and programs available depending on the destination.",

        countries:
            "USA • UK • Australia • Selected Destinations",

        application:
            "Available programs and deadlines depend on the university.",

        enquiryMessage:
            "I am interested in the Summer Intake (May–July). Please help me find universities and courses offering summer admission, their eligibility requirements, available seats, application deadlines and estimated study costs.",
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
   INTAKES COMPONENT
========================================================= */

export default function Intakes() {
    return `
        <section
            class="study-abroad-intakes"
            id="study-abroad-intakes"
        >

            <div class="study-abroad-intakes-container">

                <div class="study-abroad-intakes-header">

                    <div class="study-abroad-section-eyebrow">
                        PLAN YOUR APPLICATION
                    </div>

                    <h2>
                        Study Abroad Intakes
                        <span> & Application Deadlines</span>
                    </h2>

                    <p>
                        Intake availability and deadlines vary by university,
                        course and destination. Compare common start periods,
                        then check each programme's application calendar so
                        you can plan tests, documents and funding.
                    </p>

                </div>


                <div class="study-abroad-intakes-timeline">

                    ${intakes.map((intake, index) => `
                        <article class="study-abroad-intake-card">

                            <div class="intake-card-header">

                                <div
                                    class="intake-card-icon"
                                    aria-hidden="true"
                                >
                                    ${intake.icon}
                                </div>

                                <span class="intake-card-status">
                                    ${escapeHtml(intake.status)}
                                </span>

                            </div>


                            <div class="intake-card-content">

                                <span class="intake-card-number">
                                    0${index + 1}
                                </span>

                                <h3>
                                    ${escapeHtml(intake.name)}
                                </h3>


                                <div class="intake-card-months">

                                    <span
                                        class="intake-months-icon"
                                        aria-hidden="true"
                                    >
                                        📅
                                    </span>

                                    <strong>
                                        ${escapeHtml(intake.months)}
                                    </strong>

                                </div>


                                <p>
                                    ${escapeHtml(intake.description)}
                                </p>


                                <div class="intake-card-details">

                                    <div class="intake-card-detail">

                                        <span
                                            class="intake-detail-icon"
                                            aria-hidden="true"
                                        >
                                            🌎
                                        </span>

                                        <div>
                                            <span>Popular Destinations</span>

                                            <strong>
                                                ${escapeHtml(intake.countries)}
                                            </strong>
                                        </div>

                                    </div>


                                    <div class="intake-card-detail">

                                        <span
                                            class="intake-detail-icon"
                                            aria-hidden="true"
                                        >
                                            📝
                                        </span>

                                        <div>
                                            <span>Application</span>

                                            <strong>
                                                ${escapeHtml(intake.application)}
                                            </strong>
                                        </div>

                                    </div>

                                </div>


                                <button
                                    type="button"
                                    class="intake-explore-button"
                                    data-study-abroad-enquiry
                                    data-enquiry-destination="not-sure"
                                    data-enquiry-title="${escapeHtml(intake.name)} guidance"
                                    data-enquiry-message="${escapeHtml(intake.enquiryMessage)}"
                                >
                                    Request Intake Guidance

                                    <span aria-hidden="true">
                                        →
                                    </span>

                                </button>

                            </div>

                        </article>
                    `).join("")}

                </div>


                <div class="study-abroad-intakes-cta">

                    <div class="study-abroad-intakes-cta-content">

                        <span
                            class="study-abroad-intakes-cta-icon"
                            aria-hidden="true"
                        >
                            📅
                        </span>

                        <div>

                            <strong>
                                Planning your study abroad application?
                            </strong>

                            <span>
                                Get help understanding university deadlines,
                                available intakes and application preparation.
                            </span>

                        </div>

                    </div>


                    <button
                        type="button"
                        class="study-abroad-intakes-cta-button"
                        data-study-abroad-enquiry
                        data-enquiry-destination="not-sure"
                        data-enquiry-title="Study Abroad Intake and Deadline Guidance"
                        data-enquiry-message="I would like help checking upcoming university application deadlines and available study abroad intakes. Please guide me about suitable universities, courses, application opening dates, deadlines, required documents and the preparation timeline."
                    >

                        Get Deadline Guidance

                        <span aria-hidden="true">
                            →
                        </span>

                    </button>

                </div>

            </div>

        </section>
    `;
}
