import StudyAbroadHero from "../components/studyAbroad/StudyAbroadHero.js";
import StudyAbroadDestinations from "../components/studyAbroad/StudyAbroadDestinations.js";
import StudyAbroadCourseExplorer from "../components/studyAbroad/CourseExplorer.js";

import { loadStudyAbroadInstitutions } from "../assets/js/institutionSearch.js";

import StudyAbroadLeadForm, {
    bindStudyAbroadLeadForm,
} from "../components/StudyAbroadLeadForm.js";

import CountryComparison from "../components/studyAbroad/CountryComparison.js";
import Intakes from "../components/studyAbroad/Intakes.js";
import AbroadScholarships from "../components/studyAbroad/AbroadScholarships.js";
import StudyAbroadCost from "../components/studyAbroad/StudyAbroadCost.js";
import AbroadStudentReviews from "../components/studyAbroad/AbroadStudentReviews.js";
import StudyAbroadFAQ from "../components/studyAbroad/StudyAbroadFAQ.js";
import StudyAbroadCTA from "../components/studyAbroad/StudyAbroadCTA.js";


function bindStudyAbroadCourseSearch(root = document) {
    const form = root.querySelector("#study-abroad-course-search");

    if (!form || form.dataset.courseSearchBound === "true") {
        return;
    }

    form.dataset.courseSearchBound = "true";

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const fieldIds = [
            "study-level",
            "study-subject",
            "study-country",
        ];

        const selectedValues = fieldIds
            .map((id) => {
                const field = root.querySelector(`#${id}`);

                if (!field || !field.value) {
                    return "";
                }

                return (
                    field.options[field.selectedIndex]?.textContent?.trim() ||
                    field.value
                );
            })
            .filter(Boolean);

        const message = root.querySelector(
            "#study-abroad-course-search-message"
        );

        if (selectedValues.length === 0) {
            if (message) {
                message.textContent =
                    "Please select a study level, subject or destination before searching.";
            }

            root.querySelector("#study-level")?.focus();
            return;
        }

        if (message) {
            message.textContent = "Finding matching study options...";
        }

        const params = new URLSearchParams({
            q: selectedValues.join(" "),
        });

        window.location.assign(
            `/study-abroad/search-results/?${params.toString()}`
        );
    });
}


export default function StudyAbroadPage() {
    setTimeout(() => {
        bindStudyAbroadLeadForm(document);

        bindStudyAbroadCourseSearch(document);

        loadStudyAbroadInstitutions().catch((error) => {
            console.error(
                "Unable to load Study Abroad institution cards.",
                error
            );
        });
    }, 0);

    return `
        <div
            id="study-abroad-content"
            class="study-abroad-page-content"
        >

            ${StudyAbroadHero()}

            ${StudyAbroadDestinations()}

            ${StudyAbroadCourseExplorer()}

            ${StudyAbroadLeadForm()}

            ${CountryComparison()}

            ${Intakes()}

            ${AbroadScholarships()}

            ${StudyAbroadCost()}

            ${AbroadStudentReviews()}

            ${StudyAbroadFAQ()}

            ${StudyAbroadCTA()}

        </div>
    `;
}
