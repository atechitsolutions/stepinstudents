import Section from "../common/Section.js";
import InstitutionCard from "../common/InstitutionCard.js";
import {
    getLegacyEarlyLearningImage,
    getProvidedEarlyLearningListings,
} from "../../data/earlyLearningListings.js";

const featuredPreSchoolListings = [
    {
        rank: "01",
        name: "Happy Kids Pre School",
        category: "Pre School",
        location: "Rohini, New Delhi",

        program: "Playgroup • Nursery • LKG • UKG",

        rating: "4.8",
        reviews: "1,240",
        score: "9.2",

        ranking: "Popular early-learning preschool in New Delhi",

        highlight:
            "Activity-based learning, early childhood education & child-friendly environment",

        image:
            "https://images.unsplash.com/photo-158765" +
            "4780291-39c9404d746b?auto=format&fit=cro" +
            "p&w=1200&q=85",
    },

    {
        rank: "02",
        name: "Little Angels Pre School",
        category: "Pre School",
        location: "Bandra, Mumbai",

        program: "Playgroup • Nursery • LKG • UKG",

        rating: "4.7",
        reviews: "1,080",
        score: "9.0",

        ranking: "Well-known preschool and early-learning centre in Mumbai",

        highlight: "Creative learning, foundational education & child development",

        image:
            "https://images.unsplash.com/photo-150345" +
            "4537195-1dcabb73ffb9?auto=format&fit=cro" +
            "p&w=1200&q=85",
    },

    {
        rank: "03",
        name: "Sunshine Pre School",
        category: "Pre School",
        location: "Indiranagar, Bengaluru",

        program: "Nursery • LKG • UKG",

        rating: "4.6",
        reviews: "940",
        score: "8.8",

        ranking: "Popular preschool focused on foundational education",

        highlight: "Play-based learning, early education & social development",

        image:
            "https://images.unsplash.com/photo-159646" +
            "4716127-f2a82984de30?auto=format&fit=cro" +
            "p&w=1200&q=85",
    },

    {
        rank: "04",
        name: "Growing Minds Pre School",
        category: "Pre School",
        location: "Kothrud, Pune",

        program: "Playgroup • Nursery • LKG • UKG",

        rating: "4.5",
        reviews: "860",
        score: "8.7",

        ranking: "Growing early-learning preschool network in Pune",

        highlight: "Child-focused curriculum, early learning & engaging activities",

        image:
            "https://images.unsplash.com/photo-150345" +
            "4537195-1dcabb73ffb9?auto=format&fit=cro" +
            "p&w=1200&q=85",
    },

    {
        rank: "05",
        name: "Smart Kids Pre School",
        category: "Pre School",
        location: "Gurugram, Haryana",

        program: "Playgroup • Nursery • LKG • UKG",

        rating: "4.7",
        reviews: "790",
        score: "8.9",

        ranking: "Popular preschool option in the NCR region",

        highlight: "Early academics, creativity, foundational learning & confidence building",

        image:
            "https://images.unsplash.com/photo-150906" +
            "2522246-3755977927d7?auto=format&fit=cro" +
            "p&w=1200&q=85",
    },

    {
        rank: "06",
        name: "Rainbow Pre School",
        category: "Pre School",
        location: "Jaipur, Rajasthan",

        program: "Nursery • LKG • UKG",

        rating: "4.6",
        reviews: "720",
        score: "8.6",

        ranking: "Child-friendly early education preschool in Jaipur",

        highlight: "Foundational learning, early childhood education & all-round development",

        image:
            "https://images.unsplash.com/photo-157789" +
            "6851231-70ef18881754?auto=format&fit=cro" +
            "p&w=1200&q=85",
    },
].map((school) => {
    const id =
        school.name === "Growing Minds Pre School"
            ? "home-preschool-growing-minds"
            : `home-preschool-${school.name
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, "-")
                  .replace(/^-|-$/g, "")}`;
    return {
        ...school,
        id,
        imageLabel: "Representative photo - not this institution's campus",
        ...getLegacyEarlyLearningImage(id),
    };
});

export const preSchoolListings = [
    ...featuredPreSchoolListings,
    ...getProvidedEarlyLearningListings("preschool"),
];

export function PreSchoolSection() {
    const preSchools = getProvidedEarlyLearningListings("preschool");

    function createCard(school) {
        return InstitutionCard({
            item: {
                rank: school.rank,

                name: school.name,

                category: school.category,

                location: school.location,

                program: school.program,

                rating: school.rating,

                reviews: school.reviews,

                score: school.score,

                ranking: school.ranking,

                highlight: school.highlight,

                image: school.image,

                imageSource: school.imageSource || "",
                imageLabel: school.imageLabel || "",
                imageAttribution: school.imageAttribution || "",
                imageLicense: school.imageLicense || "",
                imageFallback: school.imageFallback || "",
                detailsOnCard: false,
                actionLayout: "home-directory-actions",
                actionHref: `/schools?category=preschool&q=${encodeURIComponent(school.name)}&institution=${encodeURIComponent(school.name)}&location=${encodeURIComponent(school.location || "")}`,
                enquiryHref: `/schools?category=preschool&q=${encodeURIComponent(school.name)}&institution=${encodeURIComponent(school.name)}&location=${encodeURIComponent(school.location || "")}&enquire=1`,
                overview: school.rankingNote || /\b(top|rank(?:ed|ing)?|rated|best|leading)\b/i.test(school.highlight || "")
                    ? "Directory listing. Confirm centre-specific programmes, fees and facilities with the provider."
                    : school.highlight || school.program || "",

                actionLabel: "Explore Pre School",
            },

            type: "pre-school",
        });
    }

    const visibleSchools = preSchools;

    const hiddenSchools = [];

    const schoolCards = visibleSchools.map(createCard).join("");

    const schoolCardsDuplicate = "";

    const content = `

        <div class="early-learning-section">



            <div class="early-learning-intro">

                <div class="early-learning-intro-content">

                    <span class="early-learning-label">
                        🎈 EARLY LEARNING
                    </span>


                    <h2>
                        Pre-Schools in India
                    </h2>


                    <p>
                        Browse preschool listings by location and learning stage.
                        Confirm the current programme, facilities, fees and
                        admission requirements with the individual centre.
                    </p>

                </div>


                <div class="early-learning-badge">

                    <strong>
                        ${preSchools.length}
                    </strong>

                    <span>
                        Listed<br>
                        Pre Schools
                    </span>

                </div>

            </div>



            <div class="early-learning-carousel" aria-label="All preschool listings"><div class="early-learning-track institution-carousel-track">${schoolCards}${schoolCardsDuplicate}</div></div>



            <div
                class="early-learning-all"
                hidden
            >

                <div class="early-learning-all-grid">

                    ${hiddenSchools.map(createCard).join("")}

                </div>

            </div>



            <div class="early-learning-bottom">

                <div>

                    <span>
                        Looking for a preschool?
                    </span>


                    <strong>
                        Find a preschool near you.
                    </strong>

                </div>


                <a
                    href="/schools?category=preschool"
                    class="early-learning-explore-btn"
                >

                    <span class="early-learning-view-all-text">
                        View All Pre Schools
                    </span>


                    <span>
                        →
                    </span>

                </a>

            </div>

        </div>

    `;

    return Section({
        id: "pre-school",

        title: "",

        subtitle: "",

        content,
    });
}

export default PreSchoolSection;
