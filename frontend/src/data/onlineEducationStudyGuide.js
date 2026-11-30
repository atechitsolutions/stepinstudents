const makeSource = (label, url) => ({ label, url });

// Destination-level references come from official government and education
// information services. Each guide is general orientation, not a promise of
// admission or visa eligibility.
export const ONLINE_EDUCATION_STUDY_GUIDE_COUNTRIES = [
    {
        key: "USA", country: "United States",
        study: makeSource("EducationUSA · study in the United States", "https://educationusa.state.gov/your-5-steps-us-study"),
        visa: makeSource("U.S. Department of State · student visas", "https://travel.state.gov/content/travel/en/us-visas/study/student-visa.html"),
        columns: [
            { title: "Study in United States", links: [["Explore universities and courses", "https://educationusa.state.gov/your-5-steps-us-study"], ["Review intake planning", "https://educationusa.state.gov/your-5-steps-us-study"]] },
            { title: "Visa and residence", links: [["Student visa guidance", "https://travel.state.gov/content/travel/en/us-visas/study/student-visa.html"], ["Plan tuition and living costs", "https://educationusa.state.gov/your-5-steps-us-study"], ["Explore scholarships", "https://educationusa.state.gov/your-5-steps-us-study"]] },
            { title: "Application preparation", links: [["Check course requirements", "https://educationusa.state.gov/your-5-steps-us-study"], ["Prepare your application", "https://educationusa.state.gov/your-5-steps-us-study"], ["Review official guidance", "https://travel.state.gov/content/travel/en/us-visas/study/student-visa.html"]] },
        ],
        steps: ["Choose an SEVP-certified school and eligible programme.", "Check academic, English-language and course test requirements.", "Submit the application and supporting documents before the deadline.", "After admission, receive your I-20 and pay the SEVIS fee.", "Complete the DS-160 and attend the student visa interview."],
    },
    {
        key: "Germany", country: "Germany",
        study: makeSource("DAAD · study and research in Germany", "https://www.daad.de/en/study-and-research-in-germany/"),
        visa: makeSource("Make it in Germany · studying visa", "https://www.make-it-in-germany.com/en/visa-recognition/visa-types/studying"),
        columns: [
            { title: "Study in Germany", links: [["DAAD study information", "https://www.daad.de/en/study-and-research-in-germany/"], ["Find degree programmes", "https://www.daad.de/en/study-and-research-in-germany/"]] },
            { title: "Visa and residence", links: [["Study visa guidance", "https://www.make-it-in-germany.com/en/visa-recognition/visa-types/studying"], ["Funding and living information", "https://www.daad.de/en/study-and-research-in-germany/"], ["Scholarship information", "https://www.daad.de/en/study-and-research-in-germany/"]] },
            { title: "Application preparation", links: [["Check qualification recognition", "https://www.daad.de/en/study-and-research-in-germany/"], ["Review language requirements", "https://www.daad.de/en/study-and-research-in-germany/"], ["Check application route", "https://www.daad.de/en/study-and-research-in-germany/"]] },
        ],
        steps: ["Check that your school qualification is recognised for the chosen degree.", "Find a programme and confirm its language, subject and test requirements.", "Apply directly or through uni-assist, as the university specifies.", "After admission, arrange funding, health insurance and required documents.", "Apply for the student visa and complete local registration after arrival."],
    },
    {
        key: "France", country: "France",
        study: makeSource("Campus France · study in France", "https://www.campusfrance.org/en"),
        visa: makeSource("France-Visas · student visa", "https://france-visas.gouv.fr/en/student"),
        columns: [
            { title: "Study in France", links: [["Campus France study information", "https://www.campusfrance.org/en"], ["Explore programmes", "https://www.campusfrance.org/en"]] },
            { title: "Visa and residence", links: [["Student visa information", "https://france-visas.gouv.fr/en/student"], ["Review study planning", "https://www.campusfrance.org/en"], ["Explore funding information", "https://www.campusfrance.org/en"]] },
            { title: "Application preparation", links: [["Check course requirements", "https://www.campusfrance.org/en"], ["Review Études en France procedure", "https://www.campusfrance.org/en/student-visas"], ["Prepare visa application", "https://france-visas.gouv.fr/en/student"]] },
        ],
        steps: ["Choose a recognised programme and check its language and entry conditions.", "Confirm whether your application uses Études en France, Parcoursup or the institution.", "Submit qualifications, language evidence and any required interview or test.", "Accept the offer and complete any Campus France procedure for your country.", "Apply for the student visa through France-Visas and the consulate."],
    },
    {
        key: "UK", country: "United Kingdom",
        study: makeSource("UCAS · explore courses", "https://www.ucas.com/undergraduate/what-and-where-study"),
        visa: makeSource("GOV.UK · Student visa", "https://www.gov.uk/student-visa"),
        columns: [
            { title: "Study in United Kingdom", links: [["Explore undergraduate courses", "https://www.ucas.com/undergraduate/what-and-where-study"], ["Review course choices", "https://www.ucas.com/undergraduate/what-and-where-study"]] },
            { title: "Visa and residence", links: [["Student visa guidance", "https://www.gov.uk/student-visa"], ["English language requirements", "https://www.gov.uk/student-visa/knowledge-of-english"], ["Review official guidance", "https://www.gov.uk/student-visa"]] },
            { title: "Application preparation", links: [["Check university course requirements", "https://www.ucas.com/undergraduate/what-and-where-study"], ["Prepare your application", "https://www.ucas.com/undergraduate"], ["Review visa steps", "https://www.gov.uk/student-visa"]] },
        ],
        steps: ["Choose a licensed student sponsor and check the course entry requirements.", "Apply through UCAS for most undergraduate courses or directly for postgraduate study.", "Provide transcripts, references, English evidence and any required admissions test.", "Accept your offer and receive the Confirmation of Acceptance for Studies (CAS).", "Apply for a Student visa with the CAS and required financial evidence."],
    },
    {
        key: "Australia", country: "Australia",
        study: makeSource("Study Australia · international students", "https://www.studyaustralia.gov.au/"),
        visa: makeSource("Australian Government · Student visa subclass 500", "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/student-500"),
        columns: [
            { title: "Study in Australia", links: [["Study Australia information", "https://www.studyaustralia.gov.au/"], ["Explore courses and providers", "https://www.studyaustralia.gov.au/"]] },
            { title: "Visa and residence", links: [["Student visa guidance", "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/student-500"], ["Review English evidence rules", "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/student-500"], ["Plan study costs", "https://www.studyaustralia.gov.au/"]] },
            { title: "Application preparation", links: [["Check CRICOS course details", "https://cricos.education.gov.au/"], ["Prepare an application", "https://www.studyaustralia.gov.au/"], ["Review current visa guidance", "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/student-500"]] },
        ],
        steps: ["Choose a CRICOS-registered course and check its entry requirements.", "Apply to the provider with academic records and English-language evidence.", "Accept the offer and meet the provider’s payment and document conditions.", "Receive your Confirmation of Enrolment (CoE).", "Apply for the Student visa (subclass 500) with the required evidence."],
    },
    {
        key: "Finland", country: "Finland",
        study: makeSource("Studyinfo · Finnish study programmes", "https://studyinfo.fi/"),
        visa: makeSource("Study in Finland · student residence permit", "https://www.studyinfinland.fi/admissions/student-residence-permit"),
        columns: [
            { title: "Study in Finland", links: [["Find programmes on Studyinfo", "https://studyinfo.fi/"], ["Review admissions information", "https://www.studyinfinland.fi/admissions"]] },
            { title: "Visa and residence", links: [["Student residence permit", "https://www.studyinfinland.fi/admissions/student-residence-permit"], ["Review official study guidance", "https://www.studyinfinland.fi/"], ["Plan your study route", "https://www.studyinfinland.fi/admissions"]] },
            { title: "Application preparation", links: [["Check application periods", "https://studyinfo.fi/"], ["Review entrance exam information", "https://www.studyinfinland.fi/admissions"], ["Check programme requirements", "https://studyinfo.fi/"]] },
        ],
        steps: ["Find an eligible programme and note its application period on Studyinfo.", "Apply through the stated joint or separate application route.", "Submit certificates and language evidence; take an entrance exam if required.", "Accept the place and arrange tuition payment or scholarship confirmation.", "Apply for a residence permit for studies before travelling."],
    },
    {
        key: "UAE", country: "United Arab Emirates",
        study: makeSource("UAE Government · higher education", "https://u.ae/en/information-and-services/education/higher-education"),
        visa: makeSource("UAE Government · residence visa for studying", "https://u.ae/en/information-and-services/visa-and-emirates-id/residence-visas/residence-visa-for-studying-in-the-uae"),
        columns: [
            { title: "Study in United Arab Emirates", links: [["Higher education information", "https://u.ae/en/information-and-services/education/higher-education"], ["Explore institutions and courses", "https://u.ae/en/information-and-services/education/higher-education"]] },
            { title: "Visa and residence", links: [["Student residence visa", "https://u.ae/en/information-and-services/visa-and-emirates-id/residence-visas/residence-visa-for-studying-in-the-uae"], ["Review official guidance", "https://u.ae/en/information-and-services/visa-and-emirates-id/residence-visas/residence-visa-for-studying-in-the-uae"], ["Check sponsor instructions", "https://u.ae/"]] },
            { title: "Application preparation", links: [["Check institution licensing", "https://u.ae/en/information-and-services/education/higher-education"], ["Confirm admission requirements", "https://u.ae/en/information-and-services/education/higher-education"], ["Review visa process", "https://u.ae/en/information-and-services/visa-and-emirates-id/residence-visas/residence-visa-for-studying-in-the-uae"]] },
        ],
        steps: ["Choose a licensed institution and confirm the programme is accredited.", "Check the institution’s academic, subject and English-language requirements.", "Apply directly and provide certificates, transcripts and identity documents.", "Receive the offer and complete the institution’s enrolment requirements.", "Arrange the student residence visa with the institution or relevant sponsor."],
    },
    {
        key: "Canada", country: "Canada",
        study: makeSource("EduCanada · study plan", "https://www.educanada.ca/study-plan-etudes/index.aspx?lang=eng"),
        visa: makeSource("Canada · study permit", "https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit.html"),
        columns: [
            { title: "Study in Canada", links: [["EduCanada study planning", "https://www.educanada.ca/study-plan-etudes/index.aspx?lang=eng"], ["Explore study options", "https://www.educanada.ca/study-plan-etudes/index.aspx?lang=eng"]] },
            { title: "Visa and residence", links: [["Study permit guidance", "https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit.html"], ["Prepare to study", "https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/prepare.html"], ["Review official requirements", "https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit.html"]] },
            { title: "Application preparation", links: [["Choose a designated learning institution", "https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/prepare/designated-learning-institutions-list.html"], ["Check programme requirements", "https://www.educanada.ca/study-plan-etudes/index.aspx?lang=eng"], ["Prepare study permit documents", "https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/prepare.html"]] },
        ],
        steps: ["Choose a Designated Learning Institution (DLI) and eligible programme.", "Check admission, language and programme-specific test requirements.", "Apply to the institution with transcripts and all required supporting documents.", "After acceptance, obtain the letter of acceptance and any required PAL/TAL.", "Apply for a study permit with proof of funds and required biometrics/documents."],
    },
    {
        key: "Hungary", country: "Hungary",
        study: makeSource("Study in Hungary · official study information", "https://studyinhungary.hu/"),
        visa: makeSource("Enter Hungary · residence information", "https://enterhungary.gov.hu/eh/tajekoztato/en"),
        columns: [
            { title: "Study in Hungary", links: [["Official study information", "https://studyinhungary.hu/"], ["Explore study options", "https://studyinhungary.hu/"]] },
            { title: "Visa and residence", links: [["Residence permit information", "https://enterhungary.gov.hu/eh/tajekoztato/en"], ["Review application guidance", "https://enterhungary.gov.hu/eh/tajekoztato/en"], ["Check current requirements", "https://enterhungary.gov.hu/eh/tajekoztato/en"]] },
            { title: "Application preparation", links: [["Check university requirements", "https://studyinhungary.hu/"], ["Prepare documents and tests", "https://studyinhungary.hu/"], ["Review official study information", "https://studyinhungary.hu/"]] },
        ],
        steps: ["Choose a programme and check its academic, language and entrance exam rules.", "Apply to the university or the relevant scholarship route by its deadline.", "Submit documents and complete any university entrance examination or interview.", "Receive the admission decision and confirm your place or scholarship.", "Apply for the residence permit for studies and prepare for enrolment."],
    },
    {
        key: "Ireland", country: "Ireland",
        study: makeSource("Irish Immigration · eligible study options", "https://www.irishimmigration.ie/coming-to-study-in-ireland/what-are-my-study-options/a-third-level-course-or-a-language-course/"),
        visa: makeSource("Irish Immigration · study visa options", "https://www.irishimmigration.ie/coming-to-study-in-ireland/what-are-my-study-visa-options/"),
        columns: [
            { title: "Study in Ireland", links: [["Eligible third-level courses", "https://www.irishimmigration.ie/coming-to-study-in-ireland/what-are-my-study-options/a-third-level-course-or-a-language-course/"], ["Review study options", "https://www.irishimmigration.ie/coming-to-study-in-ireland/what-are-my-study-options/"]] },
            { title: "Visa and residence", links: [["Study visa options", "https://www.irishimmigration.ie/coming-to-study-in-ireland/what-are-my-study-visa-options/"], ["Long-term study visa requirements", "https://www.irishimmigration.ie/coming-to-study-in-ireland/what-are-my-study-visa-options/how-to-apply-for-long-term-study-visa/"], ["Review official instructions", "https://www.irishimmigration.ie/"]] },
            { title: "Application preparation", links: [["Check eligible programmes", "https://www.irishimmigration.ie/coming-to-study-in-ireland/what-are-my-study-options/a-third-level-course-or-a-language-course/"], ["Confirm institution requirements", "https://www.irishimmigration.ie/"], ["Prepare visa documents", "https://www.irishimmigration.ie/coming-to-study-in-ireland/what-are-my-study-visa-options/how-to-apply-for-long-term-study-visa/"]] },
        ],
        steps: ["Choose an eligible full-time programme and check academic and English requirements.", "Apply through the institution or the required undergraduate application route.", "Submit documents and complete any course-specific test or interview.", "Accept the offer and pay the required tuition deposit or fees.", "If visa-required, apply for a study visa; register immigration permission after arrival."],
    },
    {
        key: "Netherlands", country: "Netherlands",
        study: makeSource("Study in NL · official study information", "https://www.studyinnl.org/"),
        visa: makeSource("IND · student residence permit", "https://ind.nl/en/residence-permits/study/student-residence-permit"),
        columns: [
            { title: "Study in Netherlands", links: [["Official Study in NL information", "https://www.studyinnl.org/"], ["Explore study programmes", "https://www.studyinnl.org/"]] },
            { title: "Visa and residence", links: [["Student residence permit", "https://ind.nl/en/residence-permits/study/student-residence-permit"], ["Check visa guidance", "https://www.studyinnl.org/plan-your-stay/do-you-need-a-visa"], ["Review recognised sponsor rules", "https://ind.nl/en/residence-permits/study/student-residence-permit"]] },
            { title: "Application preparation", links: [["Check programme requirements", "https://www.studyinnl.org/"], ["Review application routes", "https://www.studyinnl.org/"], ["Check visa requirements", "https://www.studyinnl.org/plan-your-stay/do-you-need-a-visa"]] },
        ],
        steps: ["Choose an accredited programme at an institution recognised as a visa sponsor.", "Register through Studielink where required, then follow the institution’s application steps.", "Provide prior education, language evidence and any selection or entrance assessment.", "Accept the offer and meet enrolment and tuition payment conditions.", "Your institution normally applies for the study residence permit; complete its instructions."],
    },
    {
        key: "Italy", country: "Italy",
        study: makeSource("Universitaly · course and pre-enrolment portal", "https://www.universitaly.it/"),
        visa: makeSource("Study in Italy · visa information", "https://studyinitaly.esteri.it/Static/Visto"),
        columns: [
            { title: "Study in Italy", links: [["Explore through Universitaly", "https://www.universitaly.it/"], ["Review study and pre-enrolment", "https://www.universitaly.it/"]] },
            { title: "Visa and residence", links: [["Study visa information", "https://studyinitaly.esteri.it/Static/Visto"], ["Review consular guidance", "https://studyinitaly.esteri.it/Static/Visto"], ["Check current steps", "https://studyinitaly.esteri.it/Static/Visto"]] },
            { title: "Application preparation", links: [["Check course requirements", "https://www.universitaly.it/"], ["Review pre-enrolment process", "https://www.universitaly.it/"], ["Check visa documents", "https://studyinitaly.esteri.it/Static/Visto"]] },
        ],
        steps: ["Choose a degree and check its entry conditions, language and any admission test.", "Apply to the university and complete Universitaly pre-enrolment if required.", "Submit qualification documents and take the course entrance test where applicable.", "After university validation, request the study visa through the Italian consulate.", "Complete enrolment and apply for a residence permit after arriving in Italy."],
    },
    {
        key: "India", country: "India",
        study: makeSource("UGC · higher education information", "https://www.ugc.gov.in/"),
        visa: makeSource("Study in India · official portal", "https://studyinindia.gov.in/"),
        columns: [
            { title: "Study in India", links: [["Study in India portal", "https://studyinindia.gov.in/"], ["Explore higher education information", "https://www.ugc.gov.in/"]] },
            { title: "International student guidance", links: [["Study in India information", "https://studyinindia.gov.in/"], ["Check institution information", "https://www.ugc.gov.in/"], ["Review official portal", "https://studyinindia.gov.in/"]] },
            { title: "Application preparation", links: [["Check institution admissions", "https://studyinindia.gov.in/"], ["Review course requirements", "https://www.ugc.gov.in/"], ["Explore current offerings", "https://studyinindia.gov.in/"]] },
        ],
        steps: ["Choose an institution and programme; confirm recognition and delivery mode.", "Check academic eligibility, language and any entrance examination requirements.", "Apply through the institution or the official route listed for the programme.", "Review the offer, fee schedule and any scholarship terms directly with the institution.", "Complete enrolment steps and confirm required documents before the intake."],
    },
];
