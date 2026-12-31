const SITE_ORIGIN = "https://stepinstudents.com";

const ROUTE_SEO = {
    "/admission-partners": {
        title: "Admission Referral Partners | StepInStudents",
        description:
            "Learn about referring prospective " +
            "students to education opportunities " +
            "with StepInStudents. Partner " +
            "applications are reviewed before " +
            "approval.",
        image: "/images/banner/education-banner.jpeg",
        indexable: true,
        primaryKeyword: "education admission referral partner",
        secondaryKeywords: [
            "become an admission partner",
            "university recruitment partner",
            "student referral programme",
        ],
    },
    "/admission-partners/dashboard": {
        title: "Admission Partner Dashboard | StepInStudents",
        description: "View your referred student leads and recorded commission ledger.",
        indexable: false,
    },
    "/partner-login": {
        title: "Partner Login | StepInStudents",
        description: "Sign in to the StepInStudents admission partner workspace.",
        indexable: false,
    },
    "/partner-dashboard": {
        title: "Admission Partner Dashboard | StepInStudents",
        description: "View your student referrals and partner activity.",
        indexable: false,
    },
    "/admin/admission-partners": {
        title: "Admission Partner Review | StepInStudents",
        description:
            "Administrator review of admission " +
            "referral partner applications, " +
            "admissions and commissions.",
        indexable: false,
    },
    "/": {
        title: "Education in India: Schools, Colleges & Courses | StepInStudents",
        description:
            "Explore education in India with school and " +
            "college directories, course options, " +
            "scholarships and study abroad guidance " +
            "on StepInStudents.",
        image: "/images/banner/education-banner.jpeg",
        indexable: true,
        primaryKeyword: "education in India",
        secondaryKeywords: [
            "schools in India",
            "colleges in India",
            "universities in India",
            "courses in India",
            "education scholarships",
            "study abroad options",
        ],
    },
    "/login": {
        title: "Sign In | StepInStudents",
        description: "Sign in or create your StepInStudents account.",
        indexable: false,
    },
    "/register": {
        title: "Create Your Student Account | StepInStudents",
        description:
            "Create a StepInStudents account to explore education opportunities, " +
            "connect with students and manage your learning interests.",
        indexable: false,
        robots: "noindex, nofollow",
    },
    "/study-abroad": {
        title: "Study Abroad from India: Courses & Universities | StepInStudents",
        description:
            "Compare study abroad destinations from " +
            "India. Explore universities, courses, " +
            "admissions, scholarships and estimated " +
            "tuition and living costs.",
        image: "/images/banner/study-abroad-banner.jpeg",
        indexable: true,
        primaryKeyword: "study abroad",
        secondaryKeywords: [
            "study abroad from India",
            "study abroad universities",
            "courses abroad",
            "study abroad scholarships",
            "international admissions",
            "tuition and living costs",
        ],
    },
    "/online-education": {
        title: "Online Education in India: Courses & Degrees | StepInStudents",
        description:
            "Explore online education in India. Compare " +
            "degree programmes and courses by subject, " +
            "eligibility, fees and study mode. Verify " +
            "recognition before applying.",
        image: "/images/online-education-footer.jpg",
        indexable: true,
        primaryKeyword: "online education",
        secondaryKeywords: [
            "online degree programmes in India",
            "online courses for students",
            "online universities in India",
            "compare online degree programmes",
            "distance learning",
            "online certificates",
        ],
    },
    "/community": {
        title: "Student Community & Study Partners | StepInStudents LinkUp",
        description:
            "Join LinkUp, the StepInStudents online student community. " +
            "Connect with peers, exchange study ideas, find study partners " +
            "and join academic discussions.",
        image: "/images/community/student-community-chat.jpg",
        indexable: true,
        primaryKeyword: "student community",
        secondaryKeywords: [
            "online student community",
            "student network",
            "connect with students",
            "study partners",
            "student groups",
            "academic discussions",
        ],
    },
    "/colleges": {
        title: "Colleges in India: Explore & Compare Institutions | StepInStudents",
        description:
            "Explore colleges in India by location and institution type. " +
            "Browse UG and PG directories, compare available details " +
            "and contact institutions.",
        image: "/images/banner/education-banner.jpeg",
        indexable: true,
        primaryKeyword: "colleges in India",
        secondaryKeywords: [
            "colleges and universities in India",
            "college directory",
            "compare colleges",
            "UG colleges in India",
            "PG colleges in India",
        ],
    },
    "/schools": {
        title: "Schools in India: Find & Compare Schools | StepInStudents",
        description:
            "Explore school listings in India by state, city, board and school type. " +
            "Search day schools, boarding schools, preschools and play schools, " +
            "then send an enquiry to a school.",
        image: "/images/banner/education-banner.jpeg",
        indexable: true,
        primaryKeyword: "schools in India",
        secondaryKeywords: [
            "school directory in India",
            "boarding schools in India",
            "day schools in India",
            "CBSE schools",
            "ICSE schools",
            "preschools and play schools",
        ],
    },
    "/colleges/ug": {
        title: "UG Colleges in India: Explore Undergraduate Options | StepInStudents",
        description:
            "Explore undergraduate colleges in India by name, state and type. " +
            "Check courses, eligibility, fees and admissions with each institution.",
        image: "/images/banner/education-banner.jpeg",
        indexable: true,
        primaryKeyword: "undergraduate colleges in India",
        secondaryKeywords: [
            "UG colleges in India",
            "undergraduate universities",
            "bachelor degree colleges",
            "undergraduate college directory",
        ],
    },
    "/colleges/pg": {
        title: "PG Colleges in India: Explore Postgraduate Options | StepInStudents",
        description:
            "Explore postgraduate colleges in India by name, state and type. " +
            "Check programme details, eligibility, fees and admissions with each institution.",
        image: "/images/banner/education-banner.jpeg",
        indexable: true,
        primaryKeyword: "postgraduate colleges in India",
        secondaryKeywords: [
            "PG colleges in India",
            "postgraduate universities",
            "master degree colleges",
            "postgraduate college directory",
        ],
    },
    "/study-abroad/search-results": {
        title: "Study Abroad Search Results | StepInStudents",
        description: "Search study abroad institutions and destinations on StepInStudents.",
        indexable: false,
    },
    "/admin/school-enquiries": {
        title: "Manage School Enquiries | StepInStudents Admin",
        description: "Review and manage private school enquiry submissions. Administrator access is required.",
        indexable: false,
        robots: "noindex, nofollow",
    },
    "/admin": {
        title: "Admin Dashboard | StepInStudents",
        description:
            "Manage StepInStudents education content " +
            "and platform tools. Administrator " +
            "access is required.",
        indexable: false,
    },
    "/admin/news": {
        title: "Manage Education News | StepInStudents Admin",
        description:
            "Review and manage education news " +
            "published on StepInStudents. " +
            "Administrator access is required.",
        indexable: false,
    },
    "/admin/current-affairs": {
        title: "Manage Current Affairs | StepInStudents Admin",
        description:
            "Manage current-affairs updates for the " +
            "StepInStudents education platform. " +
            "Administrator access is required.",
        indexable: false,
    },
    "/admin/study-abroad": {
        title: "Manage Study Abroad Listings | StepInStudents Admin",
        description:
            "Manage study abroad institution records " +
            "in StepInStudents. Administrator access " +
            "is required.",
        indexable: false,
    },
    "/admin/college-partners": {
        title: "Manage College Partners | StepInStudents Admin",
        description:
            "Manage college partner accounts and " +
            "access in StepInStudents. Administrator " +
            "access is required.",
        indexable: false,
    },
    "/online-education/admin": {
        title: "Manage Online Education | StepInStudents Admin",
        description:
            "Manage online education listings in " +
            "StepInStudents. Administrator access is " +
            "required.",
        indexable: false,
    },
    "/college": {
        title: "College Portal Access | StepInStudents",
        description:
            "Access the StepInStudents college " +
            "partner portal using credentials " +
            "provided by an administrator.",
        indexable: false,
    },
    "/college/login": {
        title: "College Partner Sign In | StepInStudents",
        description:
            "Sign in to the StepInStudents college " +
            "partner portal with your assigned " +
            "account credentials.",
        indexable: false,
    },
    "/college/dashboard": {
        title: "College Partner Dashboard | StepInStudents",
        description:
            "View institution-scoped student " +
            "interest and enquiry information in the " +
            "private StepInStudents partner " +
            "dashboard.",
        indexable: false,
    },
    "/college/enquire": {
        title: "College Enquiry | StepInStudents",
        description:
            "Submit an enquiry to the selected " +
            "college through the StepInStudents " +
            "student enquiry form.",
        indexable: false,
    },
};

function upsertMeta(selector, attribute, value) {
    let element = document.head.querySelector(selector);
    if (!element) {
        element = document.createElement("meta");
        const metaKey = selector.match(/\[(?:name|property)=["']?([^"'\]]+)/)?.[1];
        element.setAttribute(attribute, metaKey || attribute);
        document.head.append(element);
    }
    element.setAttribute("content", value);
}

function upsertCanonical(url) {
    let element = document.head.querySelector('link[rel="canonical"]');
    if (!url) {
        element?.remove();
        return;
    }
    if (!element) {
        element = document.createElement("link");
        element.rel = "canonical";
        document.head.append(element);
    }
    element.href = url;
}

function setRouteSchema(page, canonical, path) {
    document.getElementById("route-seo-page-schema")?.remove();
    if (!page.indexable || !canonical) return;

    const isCollegeCollection = ["/colleges", "/colleges/ug", "/colleges/pg"].includes(path);
    const isSchoolCollection = path === "/schools";
    const isCommunityPage = path === "/community";
    const breadcrumbItems = [{
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: `${SITE_ORIGIN}/`,
    }];

    if (isCollegeCollection) {
        breadcrumbItems.push({
            "@type": "ListItem",
            position: 2,
            name: "Colleges in India",
            item: `${SITE_ORIGIN}/colleges/`,
        });
        if (path === "/colleges/ug" || path === "/colleges/pg") {
            breadcrumbItems.push({
                "@type": "ListItem",
                position: 3,
                name: path === "/colleges/ug" ? "Undergraduate Colleges in India" : "Postgraduate Colleges in India",
                item: canonical,
            });
        }
    } else if (isSchoolCollection) {
        breadcrumbItems.push({
            "@type": "ListItem",
            position: 2,
            name: "Schools in India",
            item: canonical,
        });
    } else if (isCommunityPage) {
        breadcrumbItems.push({
            "@type": "ListItem",
            position: 2,
            name: "Student Community - LinkUp",
            item: canonical,
        });
    } else if (path === "/admission-partners") {
        breadcrumbItems.push({
            "@type": "ListItem",
            position: 2,
            name: "Admission Partners",
            item: canonical,
        });
    }

    const schema = {
        "@context": "https://schema.org",
        "@type": isCollegeCollection || isSchoolCollection ? "CollectionPage" : "WebPage",
        "@id": `${canonical}#webpage`,
        name: page.title,
        description: page.description,
        url: canonical,
        inLanguage: "en-IN",
        isPartOf: { "@type": "WebSite", name: "StepInStudents", url: `${SITE_ORIGIN}/` },
        ...(isCommunityPage ? { about: { "@type": "Thing", name: "Online student community and peer learning" } } : {}),
        breadcrumb: {
            "@type": "BreadcrumbList",
            itemListElement: breadcrumbItems,
        },
    };

    if (page.image) {
        schema.primaryImageOfPage = {
            "@type": "ImageObject",
            url: `${SITE_ORIGIN}${page.image}`,
        };
    }

    const script = document.createElement("script");
    script.id = "route-seo-page-schema";
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(schema);
    document.head.append(script);
}
export function applyRouteSEO(pathname = window.location.pathname) {
    const path = pathname.replace(/\/+$/, "") || "/";
    // These entry pages ship dedicated static metadata and own page helpers.
    // Avoid replacing their richer social/schema tags with generic metadata.
    if (path === "/study-abroad" || path === "/online-education") return;
    const collegeDetailRoute = /^\/colleges\/\d+$/.test(path);
    const page = collegeDetailRoute
        ? {
              title: "College Profile | StepInStudents",
              description:
                  "View institution information in the StepInStudents college directory. " +
                  "Confirm current programmes, eligibility, fees and admissions with the institution.",
              indexable: false,
              robots: "noindex, follow",
          }
        : ROUTE_SEO[path] || (path === "/index.html" ? ROUTE_SEO["/"] : null);
    if (!page) {
        document.title = "Page Not Found | StepInStudents";
        const description =
            "The requested StepInStudents page could " +
            "not be found. Return to education " +
            "discovery and browse available sections.";
        upsertMeta('meta[name="description"]', "name", description);
        upsertMeta('meta[name="robots"]', "name", "noindex, nofollow");
        upsertMeta('meta[property="og:title"]', "property", document.title);
        upsertMeta('meta[property="og:description"]', "property", description);
        upsertMeta('meta[property="og:url"]', "property", `${SITE_ORIGIN}${path}`);
        upsertMeta('meta[name="twitter:title"]', "name", document.title);
        upsertMeta('meta[name="twitter:description"]', "name", description);
        document.head.querySelector('meta[property="og:image"]')?.remove();
        document.head.querySelector('meta[property="og:image:alt"]')?.remove();
        document.head.querySelector('meta[name="twitter:image"]')?.remove();
        document.head.querySelector('meta[name="twitter:image:alt"]')?.remove();
        upsertCanonical(null);
        document.getElementById("route-seo-page-schema")?.remove();
        return;
    }

    document.title = page.title;
    upsertMeta(
        'meta[name="description"]',
        "name",
        page.description || "StepInStudents education information and services.",
    );
    upsertMeta(
        'meta[name="robots"]',
        "name",
        page.robots || (page.indexable ? "index, follow, max-image-preview:large" : "noindex, nofollow"),
    );
    upsertMeta('meta[property="og:type"]', "property", "website");
    upsertMeta('meta[property="og:site_name"]', "property", "StepInStudents");
    upsertMeta('meta[property="og:title"]', "property", page.title);
    upsertMeta(
        'meta[property="og:description"]',
        "property",
        page.description || "StepInStudents education information and services.",
    );
    upsertMeta('meta[property="og:locale"]', "property", "en_IN");
    upsertMeta('meta[name="twitter:card"]', "name", "summary_large_image");
    upsertMeta('meta[name="twitter:title"]', "name", page.title);
    upsertMeta(
        'meta[name="twitter:description"]',
        "name",
        page.description || "StepInStudents education information and services.",
    );

    const canonical = page.indexable ? `${SITE_ORIGIN}${path === "/" ? "/" : `${path}/`}` : null;
    upsertCanonical(canonical);
    upsertMeta('meta[property="og:url"]', "property", canonical || `${SITE_ORIGIN}${path}/`);
    if (page.image) {
        const imageUrl = `${SITE_ORIGIN}${page.image}`;
        upsertMeta('meta[property="og:image"]', "property", imageUrl);
        upsertMeta(
            'meta[property="og:image:alt"]',
            "property",
            `${page.primaryKeyword || "StepInStudents"} page image`,
        );
        upsertMeta('meta[name="twitter:image"]', "name", imageUrl);
        upsertMeta(
            'meta[name="twitter:image:alt"]',
            "name",
            `${page.primaryKeyword || "StepInStudents"} page image`,
        );
    } else {
        document.head.querySelector('meta[property="og:image"]')?.remove();
        document.head.querySelector('meta[property="og:image:alt"]')?.remove();
        document.head.querySelector('meta[name="twitter:image"]')?.remove();
        document.head.querySelector('meta[name="twitter:image:alt"]')?.remove();
    }
    setRouteSchema(page, canonical, path);
}

export const SEO_KEYWORD_MAP = ROUTE_SEO;

