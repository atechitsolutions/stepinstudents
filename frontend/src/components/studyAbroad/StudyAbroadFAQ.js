
export default function StudyAbroadFaq() {
    const faqs = [
        {
            question: "How can I study abroad from India?",

            answer: `
                Start by deciding which course and qualification you want
                to pursue. Shortlist countries and universities based on
                academic eligibility, programme quality, tuition fees,
                living expenses, scholarships and admission deadlines.
                Prepare the required academic documents and language-test
                results, submit university applications, and arrange
                funding and visa documentation. Requirements differ by
                institution and destination.
            `,
        },

        {
            question: "Can I study abroad after completing Class 12 in India?",

            answer: `
                Yes. Indian students can apply for undergraduate
                programmes abroad after Class 12, subject to the
                admission requirements of the university and course.
                Universities may consider your academic subjects,
                board examination results, minimum grades, English
                proficiency and additional entrance requirements.
                Check whether your chosen programme accepts your
                qualification before applying.
            `,
        },

        {
            question: "Can I study abroad after graduation from India?",

            answer: `
                Yes. Graduates can explore postgraduate programmes,
                including master's degrees, specialised qualifications
                and research pathways. Depending on the course, universities
                may require a recognised bachelor's degree, relevant
                academic subjects, minimum grades, a statement of purpose,
                recommendation letters, English-language evidence and
                sometimes professional experience or standardised tests.
            `,
        },

        {
            question: "How do I choose the best country and university for studying abroad?",

            answer: `
                Begin with your intended course and academic goals rather
                than choosing a destination only because it is popular.
                Compare university recognition, course curriculum, entry
                requirements, tuition fees, living expenses, scholarships,
                location, application deadlines and student support.
                If you plan to use your qualification in India, also
                check the relevant recognition and equivalence requirements.
                Verify programme details directly with the university.
            `,
        },

        {
            question: "What are the eligibility requirements for studying abroad?",

            answer: `
                Eligibility depends on your destination, university,
                qualification and selected programme. Common requirements
                include previous academic qualifications, minimum grades,
                subject prerequisites, English-language proficiency and
                supporting documents. Some programmes may additionally
                require entrance examinations, portfolios, auditions,
                interviews or relevant work experience.
            `,
        },

        {
            question: "What documents are required for study abroad admission?",

            answer: `
                Commonly requested documents include a valid passport,
                academic transcripts, certificates, degree documents,
                English-language test results where applicable,
                a statement of purpose, letters of recommendation
                and an updated CV or resume. Certain courses may require
                portfolios or additional test scores. Financial documents
                and other supporting evidence may also be needed for
                visa applications. Always follow the university's
                official document checklist.
            `,
        },

        {
            question: "Do Indian students need IELTS or TOEFL to study abroad?",

            answer: `
                Not every university or programme requires IELTS or TOEFL.
                Some institutions accept other English-language tests,
                previous English-medium education or an approved
                exemption. Accepted evidence and minimum scores vary
                by university, course and destination. Check the
                language requirements for your exact programme before
                booking a test.
            `,
        },

        {
            question: "How much does it cost to study abroad from India?",

            answer: `
                The total budget depends on the country, university,
                programme, city and duration of study. Include tuition
                fees, accommodation, food, local transport, health
                insurance, travel, visa charges, deposits and other
                personal expenses. Also distinguish the actual cost
                of studying from the financial evidence required for
                a student visa. Compare the official fee schedule and
                living-cost guidance before preparing your budget.
                <a class="study-abroad-faq-inline-link"
                   href="#study-abroad-cost">
                    Compare study abroad costs and living expenses.
                </a>
            `,
        },

        {
            question: "Are scholarships available for Indian students who want to study abroad?",

            answer: `
                Yes. Universities, governments, foundations and
                international organisations offer different types
                of scholarships and funding opportunities. Eligibility
                may depend on nationality, academic performance,
                selected subject, destination, financial need and
                professional or research experience. Check what
                expenses the award covers, whether it is renewable,
                and the actual application deadline on the official
                scholarship website.
                <a class="study-abroad-faq-inline-link"
                   href="#abroad-scholarships">
                    Explore international scholarship information.
                </a>
            `,
        },

        {
            question: "What is the process for applying to universities abroad?",

            answer: `
                The process usually involves researching programmes,
                checking eligibility, preparing documents, submitting
                applications, responding to admission decisions,
                meeting any offer conditions and arranging funding.
                After accepting an offer, follow the destination's
                official student visa process. Application platforms,
                deadlines and required steps differ between universities
                and countries.
            `,
        },

        {
            question: "How do I apply for a student visa after receiving university admission?",

            answer: `
                First, review the official immigration requirements
                for your destination. Depending on the country, you
                may need an admission confirmation, proof of funds,
                passport, health or insurance documents, biometrics
                and other supporting evidence. Follow the current
                government instructions and submit the correct
                application. A university offer does not guarantee
                student visa approval.
            `,
        },

        {
            question: "Can international students work while studying abroad?",

            answer: `
                Work permissions depend on the destination, student
                visa conditions, course type, institution and current
                immigration rules. Some countries permit eligible
                international students to undertake limited work
                during their studies, while restrictions and conditions
                can differ. Check the official government immigration
                website and your individual visa conditions before
                accepting employment.
            `,
        },

        {
            question: "How early should I start planning my study abroad application?",

            answer: `
                Start as early as practical before your intended intake.
                Allow time to research universities, compare programmes,
                prepare for required language tests, collect academic
                documents, apply for scholarships, submit applications
                and arrange your visa. There is no single suitable
                timeline for every student, so work backwards from
                the official application and scholarship deadlines.
            `,
        },
    ];

    return `
        <section
            class="study-abroad-faq-section"
            id="study-abroad-faq"
            aria-labelledby="study-abroad-faq-title"
        >

            <div class="study-abroad-container">

                <!-- FAQ HEADER -->

                <div class="study-abroad-faq-header">

                    <div>

                        <span class="study-abroad-section-eyebrow">
                            FREQUENTLY ASKED QUESTIONS
                        </span>

                        <h2 id="study-abroad-faq-title">
                            Study Abroad FAQs for Indian Students
                        </h2>

                        <p>
                            Find practical answers about studying abroad
                            from India, including university admissions,
                            eligibility, courses, scholarships, tuition
                            costs, student visas and application planning.
                        </p>

                    </div>

                    <a
                        href="#study-abroad-lead-form"
                        class="study-abroad-primary-button"
                    >
                        Talk to a counsellor
                        <span aria-hidden="true">→</span>
                    </a>

                </div>


                <!-- FAQ QUESTIONS -->

                <div
                    class="study-abroad-faq-list"
                    id="study-abroad-faq-list"
                >

                    ${faqs.map((faq, index) => `
                        <details
                            class="study-abroad-faq-item"
                            data-faq-index="${index}"
                        >

                            <summary>

                                <span>
                                    ${faq.question}
                                </span>

                                <span
                                    class="study-abroad-faq-icon"
                                    aria-hidden="true"
                                >
                                    +
                                </span>

                            </summary>

                            <div class="study-abroad-faq-answer">

                                <p>
                                    ${faq.answer}
                                </p>

                            </div>

                        </details>
                    `).join("")}

                </div>


                <!-- COUNSELLING CTA -->

                <div class="study-abroad-faq-cta">

                    <div>

                        <span class="study-abroad-section-eyebrow">
                            PLAN YOUR NEXT STEP
                        </span>

                        <h3>
                            Need help planning your study abroad journey?
                        </h3>

                        <p>
                            Share your academic background, preferred
                            course and destination to discuss university
                            options, admission requirements and
                            application planning.
                        </p>

                    </div>

                    <div class="study-abroad-faq-actions">

                        <a
                            href="#study-abroad-lead-form"
                            class="study-abroad-primary-button"
                        >
                            Get study abroad guidance
                            <span aria-hidden="true">→</span>
                        </a>

                        <a
                            href="#study-abroad-destination-explorer"
                            class="study-abroad-secondary-button"
                        >
                            Explore destinations
                        </a>

                    </div>

                </div>


                <!-- SUPPORTING CONTENT -->

                <div class="study-abroad-faq-seo">

                    <h2>
                        Planning higher studies abroad from India
                    </h2>

                    <p>
                        Choosing an international university involves
                        more than selecting a country. Compare study
                        abroad courses, undergraduate and postgraduate
                        programmes, university admission requirements,
                        scholarship eligibility, tuition fees and
                        student visa conditions before making your
                        application decisions.
                    </p>

                    <p>
                        StepInStudents helps students discover
                        international study options, explore universities
                        and destinations, compare programmes and understand
                        the different stages of planning an overseas
                        education journey.
                    </p>

                    <p>
                        Always verify admission, funding and immigration
                        information directly with the relevant university,
                        scholarship provider or government authority.
                    </p>

                </div>

            </div>

        </section>
    `;
}
