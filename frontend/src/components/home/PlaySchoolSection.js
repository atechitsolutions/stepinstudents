import Section from "../common/Section.js";
import InstitutionCard from "../common/InstitutionCard.js";
import {
    getLegacyEarlyLearningImage,
    getProvidedEarlyLearningListings,
} from "../../data/earlyLearningListings.js";

const featuredPlaySchoolListings = [
    {
        rank: "01",
        name: "Little Stars Play School",
        category: "Play School",
        location: "Dwarka, New Delhi",

        program: "Playgroup • Nursery • Early Learning",

        rating: "4.7",
        reviews: "1,180",
        score: "9.1",

        ranking: "Popular early-learning option in New Delhi",

        highlight: "Creative learning, play activities & social development",

        image:
            "https://images.unsplash.com/photo-150345" +
            "4537195-1dcabb73ffb9?auto=format&fit=cro" +
            "p&w=1200&q=85",
    },

    {
        rank: "02",
        name: "Bright Kids Play School",
        category: "Play School",
        location: "Andheri, Mumbai",

        program: "Playgroup • Nursery • Early Learning",

        rating: "4.6",
        reviews: "1,020",
        score: "8.9",

        ranking: "Popular play-school choice in Mumbai",

        highlight: "Activity-based learning & child-focused environment",

        image:
            "https://images.unsplash.com/photo-158765" +
            "4780291-39c9404d746b?auto=format&fit=cro" +
            "p&w=1200&q=85",
    },

    {
        rank: "03",
        name: "Happy Hearts Play School",
        category: "Play School",
        location: "Whitefield, Bengaluru",

        program: "Playgroup • Nursery • Kindergarten",

        rating: "4.8",
        reviews: "940",
        score: "9.2",

        ranking: "Highly rated early-learning centre in Bengaluru",

        highlight: "Play-based learning & holistic child development",

        image:
            "https://images.unsplash.com/photo-159646" +
            "4716127-f2a82984de30?auto=format&fit=cro" +
            "p&w=1200&q=85",
    },

    {
        rank: "04",
        name: "Tiny Tots Play School",
        category: "Play School",
        location: "Baner, Pune",

        program: "Playgroup • Nursery • Kindergarten",

        rating: "4.5",
        reviews: "830",
        score: "8.7",

        ranking: "Child-friendly early education centre in Pune",

        highlight: "Foundational learning & engaging activities",

        image:
            "https://images.unsplash.com/photo-150345" +
            "4537195-1dcabb73ffb9?auto=format&fit=cro" +
            "p&w=1200&q=85",
    },

    {
        rank: "05",
        name: "Growing Stars Play School",
        category: "Play School",
        location: "Gurugram, Haryana",

        program: "Playgroup • Nursery • Early Learning",

        rating: "4.6",
        reviews: "760",
        score: "8.8",

        ranking: "Growing early-learning option in the NCR region",

        highlight: "Early skills, creativity & confidence building",

        image:
            "https://images.unsplash.com/photo-150906" +
            "2522246-3755977927d7?auto=format&fit=cro" +
            "p&w=1200&q=85",
    },

    {
        rank: "06",
        name: "Little Angels Play School",
        category: "Play School",
        location: "Bandra, Mumbai",

        program: "Playgroup • Nursery • Early Learning",

        rating: "4.7",
        reviews: "690",
        score: "8.9",

        ranking: "Popular early-learning centre in Mumbai",

        highlight: "Child-friendly learning & social development",

        image:
            "https://images.unsplash.com/photo-157789" +
            "6851231-70ef18881754?auto=format&fit=cro" +
            "p&w=1200&q=85",
    },
].map((school) => {
    const ids = {
        "Little Stars Play School": "home-playschool-little-stars",
        "Bright Kids Play School": "home-playschool-bright-kids",
        "Happy Hearts Play School": "home-playschool-happy-hearts",
        "Tiny Tots Play School": "home-playschool-tiny-tots",
        "Growing Stars Play School": "home-playschool-growing-stars",
        "Little Angels Play School": "home-playschool-little-angels",
    };
    const id = ids[school.name];
    return {
        ...school,
        id,
        imageLabel: "Representative photo - not this institution's campus",
        ...getLegacyEarlyLearningImage(id),
    };
});

export const playSchoolListings = [
    ...featuredPlaySchoolListings,
    ...getProvidedEarlyLearningListings("playschool"),
];

export function PlaySchoolSection() {
    const playSchools = getProvidedEarlyLearningListings("playschool");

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
                actionHref: `/schools?category=playschool&q=${encodeURIComponent(school.name)}&institution=${encodeURIComponent(school.name)}&location=${encodeURIComponent(school.location || "")}`,
                enquiryHref: `/schools?category=playschool&q=${encodeURIComponent(school.name)}&institution=${encodeURIComponent(school.name)}&location=${encodeURIComponent(school.location || "")}&enquire=1`,
                overview: school.rankingNote || /\b(top|rank(?:ed|ing)?|rated|best|leading)\b/i.test(school.highlight || "")
                    ? "Directory listing. Confirm centre-specific programmes, fees and facilities with the provider."
                    : school.highlight || school.program || "",

                actionLabel: "Explore Play School",
            },

            type: "play-school",
        });
    }

    const visibleSchools = playSchools;

    const hiddenSchools = [];

    const schoolCards = visibleSchools.map(createCard).join("");

    const schoolCardsDuplicate = "";

    const content = `

        <div class="early-learning-section">



            <div class="early-learning-intro">

                <div class="early-learning-intro-content">

                    <span class="early-learning-label">
                        🧸 EARLY CHILDHOOD EDUCATION
                    </span>


                    <h2>
                        Play Schools in India
                    </h2>


                    <p>
                        Browse play school listings by location and learning stage.
                        Confirm the current programme, safety practices, fees and
                        admission requirements with the individual centre.
                    </p>

                </div>


                <div class="early-learning-badge">

                    <strong>
                        ${playSchools.length}
                    </strong>

                    <span>
                        Listed<br>
                        Play Schools
                    </span>

                </div>

            </div>



            <div class="early-learning-carousel" aria-label="All play school listings"><div class="early-learning-track institution-carousel-track">${schoolCards}${schoolCardsDuplicate}</div></div>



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
                        Looking for a play school?
                    </span>


                    <strong>
                        Find a play school near you.
                    </strong>

                </div>


                <a
                    href="/schools?category=playschool"
                    class="early-learning-explore-btn"
                    aria-label="View all play schools"
                >

                    <span class="early-learning-view-all-text">
                        View All Play Schools
                    </span>


                    <span aria-hidden="true">
                        →
                    </span>

                </a>

            </div>

        </div>

    `;

    return Section({
        id: "play-school",

        title: "",

        subtitle: "",

        content,
    });
}

export default PlaySchoolSection;
