**Canonical site origin:** `https://stepinstudents.com`



| Route | Intended indexing | Primary keyword | Secondary keyword themes | Search intent | Sitemap |
|---|---|---|---|---|---|
| `/` | Index | education in India | schools in India; colleges in India; universities in India; courses; scholarships; education discovery platform | Broad discovery and comparison | Yes |
| `/study-abroad/` | Index | study abroad | study abroad from India; study abroad for Indian students; study abroad universities; courses abroad; overseas study; study abroad scholarships; international admissions; tuition and living costs | Research destinations, courses and planning | Yes |
| `/online-education/` | Index | online education | online courses; online degrees; distance learning; online certificates; compare online programmes; online MBA/MCA and other degree programmes | Compare flexible learning options | Yes |
| `/community/` | Index — public-facing route | student community | online student community; student network; connect with students; study partners; student groups; education discussions | Discover the public student network and join the community | Yes |
| `/colleges/` | Index | colleges in India | colleges and universities in India; college directory; compare colleges | Discover and compare institutions | Yes |
| `/colleges/ug/` | Index | undergraduate colleges in India | UG colleges; undergraduate universities; bachelor's degree colleges | Discover undergraduate institutions | Yes |
| `/colleges/pg/` | Index | postgraduate colleges in India | PG colleges; postgraduate universities; master's degree colleges | Discover postgraduate institutions | Yes |
| `/schools/` | Index | schools in India | school directory; CBSE schools; ICSE schools; boarding schools; day schools | Discover and compare schools | Yes |
| `/admission-partners/` | Index | education admission referral partner | become an admission partner; student referral programme; university recruitment partner | Public partner recruitment and registration | Yes |



| Route | Intended indexing | Keyword mapping | Conditions | Sitemap handling |
|---|---|---|---|---|
| `/latest-news/` | Conditional | latest education news; education updates; admissions news; scholarship updates | Index only when the listing has substantive, published articles available to visitors. Empty or failed API states should not be indexed. | Add when the live listing is populated and returns indexable metadata. |
| `/latest-news/{id}/` | Conditional | Derive from the actual article headline, category and article body | Index only when the article exists, is published, has substantive original content and is publicly accessible. Draft, deleted, empty or unpublished records must be `noindex`. | Generate article URLs dynamically from published backend records. Do not rely on the Vite build to enumerate the production database. |


| Route / route family | Indexing | Reason |
|---|---|---|
| `/study-abroad/search-results` | Noindex | Filtered and variable results; avoid thin or duplicate query pages. |
| `/login`, `/register` | Noindex | Account access and registration flows. |
| `/partner-login`, `/partner-dashboard`, `/admission-partners/dashboard` | Noindex | Private partner workspace and account functions. |
| `/admin/` and all `/admin/*` routes | Noindex | Administrative tools. |
| `/online-education/admin` | Noindex | Administrative tools. |
| `/college`, `/college/login`, `/college/dashboard`, `/college/enquire` | Noindex | Private college-partner access, dashboard and enquiry workflow. |
| URL variants with tracking or filter query parameters | Canonicalize to the clean public route where the page content is equivalent; do not add parameter variants to the sitemap. | Avoid duplicate URL variants. |



The current router renders `CommunityPage()` directly at `/community`. The page's initial public content includes a community introduction, a guest-access chat area, discovery controls and member-workspace panels. The community HTML and `routeSEO.js` currently both set it to `index, follow` / `indexable: true`.

Therefore, the previous statement that the entire `/community/` route requires sign-in is inaccurate. Some interactions and private features require authentication, but the route itself is publicly accessible. Since student-community discovery is an important SEO topic, this map keeps the public route indexable.

**Privacy and quality requirement:** Keep private messages, account information, personal profile fields and non-public student records behind server-side authentication. Public chat/feed content must be intentionally public, moderated, and suitable for search exposure. Do not treat `noindex` as an access-control or privacy mechanism. If the page is converted into a private-only dashboard, remove it from the sitemap and set `noindex`; create a separate substantial public community landing page for SEO.



`/admission-partners/` has a public explanation of the referral network and a partner registration form. `routeSEO.js` marks `/admission-partners` indexable, so it belongs in the keyword map and sitemap. Partner login, dashboards and admin review routes remain noindex.



The router and `routeSEO.js` provide public pages for `/colleges/`, `/colleges/ug/`, `/colleges/pg/` and `/schools/`. The live pages show actual institution listings. They are included as clean landing URLs; filtered query-string variants are not included.

Individual `/colleges/{id}/` profiles need a separate quality review. The current route SEO falls back to the generic college-directory metadata for numeric profile routes. Before adding individual college profiles to the sitemap, provide unique, accurate title, description, canonical and substantive profile content for each profile. Avoid indexing empty or unavailable profiles.



The current news system uses numeric article IDs and generates some metadata in JavaScript after the page loads. The static Vite build cannot know which production database articles are published. Add a backend-generated XML sitemap (or a generated static file on publish) that contains only current, published, substantive article URLs. Preserve existing numeric URLs during any future slug migration with permanent redirects or equivalent canonical handling.


Every URL in the sitemap must:
- Use `https://stepinstudents.com` (non-www HTTPS).
- Be the final URL after redirects.
- Return a successful response.
- Have a self-referencing canonical matching the sitemap URL.
- Be intended for indexing and not carry a `noindex` directive.
- Avoid query-string variants and duplicate URL forms.

Do not add `lastmod` dates unless they reflect a real significant page update. `changefreq` and `priority` are not needed.



- Homepage: one clear H1 focused on education discovery; keep title and description natural and accurate. Verify every institution, course, scholarship, destination count, rating and ranking claim before publishing it.
- Study Abroad: one H1 focused on study abroad; provide useful country, course, university, admission, scholarship, cost and visa information with primary-source references and dates checked.
- Online Education: one H1 focused on online education; make programme data reliable if catalogue APIs are slow or unavailable. Distinguish degrees from certificates and short courses. Verify recognition for the relevant institution, programme and academic session using official UGC-DEB information.
- Community: provide useful public explanatory content. Ensure private account features and private messages are not publicly returned by APIs or rendered into crawlable content.
- College/school directories: show real, maintained listings and helpful introductory copy. Avoid empty listings and thin filter pages.
- Admission Partners: explain the partner programme accurately; do not imply guaranteed admission, partner approval or earnings.
- News: use original, useful reporting; show accurate headline, author, publication date, update date and primary sources. Do not publish expired announcements as current.


- Keep Nginx redirects consolidating HTTP and www requests to `https://stepinstudents.com/`. This was verified on 28 December 2026.
- Submit `https://stepinstudents.com/sitemap.xml` in Google Search Console after deployment.
- Use URL Inspection to test each newly included canonical route and confirm the rendered content and selected canonical.
- Check the live robots meta directive for every public route and every private route.
- Use PageSpeed Insights/Lighthouse and Search Console field data for Core Web Vitals. A successful local Vite build does not establish field performance.
- Compare Search Console page/query performance using equivalent date ranges. These keyword mappings are hypotheses until validated by impressions, clicks and qualified user actions.
