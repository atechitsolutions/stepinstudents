import Section from "../common/Section.js";
import InstitutionCard from "../common/InstitutionCard.js";

export function TopListsSection() {
    const educationLists = [
        {
            rank: "01",

            name: "Schools in India",

            category: "School Directory",

            program: "Schools & K-12 Education",

            location: "India",

            highlight:
                "Browse schools by curriculum, location and school type, including " +
                "CBSE, ICSE and other school options.",

            image:
                "https://images.unsplash.com/photo-150906" +
                "2522246-3755977927d7?auto=format&fit=cro" +
                "p&w=1200&q=85",

            actionLabel: "Explore Schools",
        },

        {
            rank: "02",

            name: "Colleges in India",

            category: "College Directory",

            program: "UG & PG Programs",

            location: "India",

            highlight:
                "Browse colleges in India across " +
                "streams, UG courses, PG courses and " +
                "academic disciplines.",

            image:
                "https://digitallearning.eletsonline.com/" +
                "wp-content/uploads/2020/06/infrastructur" +
                "e.jpg",

            actionLabel: "Explore Colleges",
        },

        {
            rank: "03",

            name: "Universities in India",

            category: "University Directory",

            program: "UG • PG • Research",

            location: "India",

            highlight:
                "Browse universities in India " +
                "offering undergraduate, postgraduate, " +
                "research and professional degree " +
                "programs.",

            image:
                "https://images.unsplash.com/photo-156277" +
                "4053-701939374585?auto=format&fit=crop&w" +
                "=1200&q=85",

            actionLabel: "Explore Universities",
        },
    ];

    const careerLists = [
        {
            rank: "04",

            name: "Engineering Colleges in India",

            category: "Engineering",

            program: "B.Tech • M.Tech • Research",

            location: "India",

            highlight:
                "Browse engineering colleges in " +
                "India through academics, B.Tech and " +
                "M.Tech courses, placements, " +
                "infrastructure and programs.",

            image:
                "https://images.unsplash.com/photo-158109" +
                "1226825-a6a2a5aee158?auto=format&fit=cro" +
                "p&w=1200&q=85",

            actionLabel: "Explore Engineering",
        },

        {
            rank: "05",

            name: "Management Colleges in India",

            category: "MBA & Management",

            program: "BBA • MBA • Management",

            location: "India",

            highlight:
                "Browse management colleges and " +
                "business schools in India offering BBA, " +
                "MBA and management programs.",

            image:
                "https://images.unsplash.com/photo-145416" +
                "5804606-c3d57bc86b40?auto=format&fit=cro" +
                "p&w=1200&q=85",

            actionLabel: "Explore Management",
        },

        {
            rank: "06",

            name: "Medical Colleges in India",

            category: "Medical Education",

            program: "MBBS • MD • Healthcare",

            location: "India",

            highlight:
                "Browse medical colleges in India " +
                "offering MBBS, MD and healthcare " +
                "education programs.",

            image:
                "https://images.unsplash.com/photo-157609" +
                "1160399-112ba8d25d1d?auto=format&fit=cro" +
                "p&w=1200&q=85",

            actionLabel: "Explore Medical",
        },
    ];

    const allLists = [...educationLists, ...careerLists];

    function createTopListCard(item) {
        return InstitutionCard({
            item: {
                rank: item.rank,

                name: item.name,

                category: item.category,

                program: item.program,

                location: item.location,

                highlight: item.highlight,

                image: item.image,

                actionLabel: item.actionLabel,
            },

            type: "top-list",
        });
    }

    const listCards = allLists.map(createTopListCard).join("");

    const content = `

        <div class="top-lists-section">



            <div class="top-lists-intro">

                <div class="top-lists-intro-content">

                    <span class="top-lists-eyebrow">
                        ⭐ EDUCATION DISCOVERY
                    </span>


                    <h2>
                        Education Directories in India
                    </h2>


                    <p>
                        Browse schools, colleges, universities,
                        engineering colleges, management institutions
                        and medical colleges in India across
                        different education categories.
                    </p>

                </div>


                <div class="top-lists-stat">

                    <strong>
                        ${allLists.length}
                    </strong>

                    <span>
                        Directory<br>
                        Guides
                    </span>

                </div>

            </div>



            <div class="top-lists-carousel">

                <div class="top-lists-viewport">

                    <div class="top-lists-track">

                        ${listCards}

                    </div>

                </div>



                <button
                    type="button"
                    class="top-lists-next"
                    aria-label="Show next top education lists in India"
                >

                    <span>
                        →
                    </span>

                </button>

            </div>


        </div>

    `;

    return Section({
        id: "top-lists",

        title: "",

        subtitle: "",

        content,
    });
}

export default TopListsSection;
