# CMS audit — Solvix Group

> Historical pre-removal inventory: references to deleted editor files/routes are intentional, not a description of the current application. See [the code-only removal report](admin-removal-report.md); schema, seeds and migration history remain unchanged.

> The route/literal/media inventory is the **pre-migration Phase 1 baseline**. The **Implemented block registry (post-migration)** and **Baseline data-owner resolution** sections at the end give the current keys and consumers. This is not a production-database crawl.

## Scope and method

Source-level crawl of every public route and all source modules, including lazy pages, shared layouts, calculators, account flows, form messages, search and the rule-based assistant. The line-level inventory below deliberately includes technical strings as well as editorial content so omissions can be reviewed. Technical CSS classes, element IDs, API paths, validation contracts, formula units, storage keys and enum values are not editorial fields. Reusable UI primitives and the admin's own interface copy are outside the public-content migration. This is a source audit, not a claim that a production browser or remote database was accessed.

## Routes and layouts

| Route | Source / scope |
| --- | --- |
| / | HomePage; Header, Footer, AskSolvix; Hero, About, Film, Businesses, Impact, Future, Services, ServiceRequest, Pricing, Projects, Research, Updates, Clients, Careers, Investors |
| /contact | ContactPage; ContactSection form and contact details; shared layout |
| /login | LoginPage; registration, sign-in, error/help messages |
| /account | AccountPage; profile, trial and payment-status copy |
| /subscription | SubscriptionPage; pricing plans and upgrade dialog |
| /tools | ToolsPage; Solar/Wind/Battery calculators and PanelDesignerSection |
| /panel-designer | PanelDesignerPage; access/upgrade flow |
| * | NotFoundPage |
| /admin/* | AdminPage / Workspace, separate authenticated surface |

The homepage's About, Businesses, Sustainability, Research and Careers are anchor sections, not independent routes. No standalone legal, FAQ or testimonial pages/components were found; the footer contains copyright/legal copy. User account data, form submissions and calculated results remain dynamic/private data, never public CMS content.

## Existing systems and decision

Postgres currently holds keyed JSON in cms_blocks and append-only cms_revisions; saveContent snapshots the previous value, with optimistic locking and transactional audit events. There is no separate published snapshot, soft delete or public content API. Six seed keys exist: hero.slides, businesses.verticals, contact.details, navigation.links, navigation.megaMenus, navigation.mobileLinks (the latter is present in seed code even if not yet in the database). Retain these keys and their data/history; use their existing shapes rather than overwrite them with renamed duplicates.

Retire the Firebase editor as a writing surface. admin/index.html uses Firebase Auth/Firestore loaded from Google's CDN, plus local/browser fallback and admin/defaults.js. It is not imported by the React application. Postgres is the source of truth because it already provides sessions, roles, revisions, audit events and deployment integration. Preserve the legacy files as read-only reference; do not delete Firestore data. Remote Firebase content was not available in this workspace: no automatic claim of importing it. Any unique legacy edits must be exported, reviewed and saved as Postgres drafts before publishing. Disable the old hosted editor/Firestore write rules operationally when switching deployments.

## Proposed blocks

Keep the six existing keys above. Add page.section blocks below for inline copy, lists, captions, labels and destinations. Rich presentation remains React markup, not executable CMS HTML. Repeated data (slides, cards, links, publications) uses nested list/object fields; headings retain their styled text segments. Add seo.home/contact/login/account/subscription/tools/panelDesigner/notFound and site.settings for identity, favicon, canonical origin and structured data.

| Proposed block | Source scope |
| --- | --- |
| account.accountMenu | frontend/src/components/account/AccountMenu.tsx |
| account.page | frontend/src/pages/AccountPage.tsx |
| account.pricingPlans | frontend/src/components/account/PricingPlans.tsx |
| account.submitCalculation | frontend/src/components/account/SubmitCalculation.tsx |
| account.toolAccess | frontend/src/components/account/ToolAccess.tsx |
| contact.page | frontend/src/pages/ContactPage.tsx |
| designer.controls | frontend/src/components/panel-designer/controls.tsx |
| designer.feederRows | frontend/src/components/panel-designer/FeederRows.tsx |
| designer.proUpgrade | frontend/src/components/panel-designer/ProUpgrade.tsx |
| footer.content | frontend/src/components/layout/Footer.tsx |
| home.about | frontend/src/components/sections/AboutSection.tsx |
| home.businesses | frontend/src/components/sections/BusinessesSection.tsx |
| home.calculator | frontend/src/components/sections/CalculatorSection.tsx |
| home.careers | frontend/src/components/sections/CareersSection.tsx |
| home.clients | frontend/src/components/sections/ClientsSection.tsx |
| home.contact | frontend/src/components/sections/ContactSection.tsx |
| home.film | frontend/src/components/sections/FilmSection.tsx |
| home.future | frontend/src/components/sections/FutureSection.tsx |
| home.hero | frontend/src/components/sections/HeroSection.tsx |
| home.impact | frontend/src/components/sections/ImpactSection.tsx |
| home.investors | frontend/src/components/sections/InvestorsSection.tsx |
| home.page | frontend/src/pages/HomePage.tsx |
| home.panelDesigner | frontend/src/components/sections/PanelDesignerSection.tsx |
| home.pricing | frontend/src/components/sections/PricingSection.tsx |
| home.projects | frontend/src/components/sections/ProjectsSection.tsx |
| home.research | frontend/src/components/sections/ResearchSection.tsx |
| home.serviceRequest | frontend/src/components/sections/ServiceRequestSection.tsx |
| home.services | frontend/src/components/sections/ServicesSection.tsx |
| home.theme | frontend/src/components/sections/hero/theme.css |
| home.updates | frontend/src/components/sections/UpdatesSection.tsx |
| login.page | frontend/src/pages/LoginPage.tsx |
| navigation.labels | frontend/src/components/layout/Header.tsx, frontend/src/components/layout/MegaPanel.tsx |
| notFound.page | frontend/src/pages/NotFoundPage.tsx |
| panelDesigner.page | frontend/src/pages/PanelDesignerPage.tsx |
| site.app | frontend/src/App.tsx |
| site.assistant | frontend/src/components/layout/AskSolvix.tsx, frontend/src/data/askSolvix.ts |
| site.businesses | frontend/src/data/businesses.ts |
| site.formControls | frontend/src/components/forms/FormControls.tsx |
| site.heroSlides | frontend/src/data/heroSlides.ts |
| site.index | frontend/src/index.css |
| site.lazySection | frontend/src/components/common/LazySection.tsx |
| site.main | frontend/src/main.tsx |
| site.moreLink | frontend/src/components/common/MoreLink.tsx |
| site.navigation | frontend/src/data/navigation.ts |
| site.panelDesignerText | frontend/src/data/panelDesignerText.ts |
| site.picture | frontend/src/components/common/Picture.tsx |
| site.pricing | frontend/src/data/pricing.ts |
| site.reveal | frontend/src/components/common/Reveal.tsx |
| site.search | frontend/src/components/layout/SearchOverlay.tsx, frontend/src/data/searchIndex.ts |
| site.section | frontend/src/components/common/Section.tsx |
| site.sectionHeading | frontend/src/components/common/SectionHeading.tsx |
| site.serviceRequest | frontend/src/data/serviceRequest.ts |
| subscription.page | frontend/src/pages/SubscriptionPage.tsx |
| tools.battery | frontend/src/components/calculator/BatteryPanel.tsx |
| tools.controls | frontend/src/components/calculator/controls.tsx |
| tools.page | frontend/src/pages/ToolsPage.tsx |
| tools.solar | frontend/src/components/calculator/SolarPanel.tsx |
| tools.wind | frontend/src/components/calculator/WindPanel.tsx |

## Media inventory (96 files)

Includes originals and optimized variants, logos, favicons, video posters, videos, client composite, documents and OG images. Picture resolves /assets/web/{name}.{avif,webp,jpg}; business clips resolve /assets/optimized/{clip}.{webm,mp4} and {clip}-poster.jpg; project stills resolve /assets/{src}.jpg. References include dormant/legacy source to distinguish unused shipping files from current content. Vector interface icons supplied by lucide-react are code/UI controls rather than uploaded images. Brand logo images, composite customer logos and the footer SVG wordmark text are content.

| Asset | Referenced by / resolution |
| --- | --- |
| /assets/clients.png | frontend/src/components/sections/ClientsSection.tsx, frontend/src/components/sections/ImpactSection.tsx, frontend/src/components/sections/InvestorsSection.tsx, frontend/src/data/businesses.ts, frontend/src/data/navigation.ts, frontend/src/data/searchIndex.ts, admin/defaults.js, admin/index.html |
| /assets/cx_apfc.jpg | frontend/src/components/sections/ProjectsSection.tsx |
| /assets/cx_open.jpg | frontend/src/components/sections/ProjectsSection.tsx |
| /assets/cx_panel.jpg | frontend/src/components/sections/ProjectsSection.tsx, frontend/src/data/businesses.ts |
| /assets/cx_wiring.jpg | frontend/src/components/sections/ProjectsSection.tsx |
| /assets/dl_dg.jpg | frontend/src/components/sections/ProjectsSection.tsx |
| /assets/dl_worker.jpg | frontend/src/components/sections/ProjectsSection.tsx |
| /assets/el_mast.jpg | frontend/src/components/sections/ProjectsSection.tsx |
| /assets/el_night.jpg | frontend/src/components/sections/ProjectsSection.tsx |
| /assets/el_solarmast.jpg | frontend/src/components/sections/ProjectsSection.tsx |
| /assets/el_street.jpg | frontend/src/components/sections/ProjectsSection.tsx |
| /assets/logo/01_Symbol_S_WhiteBG_HQ.png | No literal reference; may be a generated variant (Picture/video base path) or unused legacy asset |
| /assets/logo/02_Wordmark_SOLVIX_GROUP_Transparent_HQ.png | No literal reference; may be a generated variant (Picture/video base path) or unused legacy asset |
| /assets/logo/02_Wordmark_SOLVIX_GROUP_WhiteBG_HQ.png | No literal reference; may be a generated variant (Picture/video base path) or unused legacy asset |
| /assets/logo/03_Complete_Logo_WhiteBG_HQ.png | No literal reference; may be a generated variant (Picture/video base path) or unused legacy asset |
| /assets/logo/favicon.png | frontend/index.html |
| /assets/logo/logo.png | frontend/src/components/account/AccountMenu.tsx, frontend/src/components/app-sidebar.tsx, frontend/src/components/layout/AskSolvix.tsx, frontend/src/components/layout/Header.tsx, frontend/src/components/panel-designer/ProUpgrade.tsx, frontend/src/components/sections/ClientsSection.tsx, frontend/src/data/searchIndex.ts, frontend/src/hooks/useAccount.ts, frontend/src/index.css, frontend/src/lib/admin-api.ts, frontend/src/pages/AccountPage.tsx, frontend/src/pages/AdminPage.tsx, frontend/src/pages/LoginPage.tsx, frontend/src/pages/PanelDesignerPage.tsx, frontend/src/pages/SubscriptionPage.tsx, frontend/index.html, admin/index.html, panel-designer/index.html |
| /assets/logo.png | frontend/src/components/account/AccountMenu.tsx, frontend/src/components/app-sidebar.tsx, frontend/src/components/layout/AskSolvix.tsx, frontend/src/components/layout/Header.tsx, frontend/src/components/panel-designer/ProUpgrade.tsx, frontend/src/components/sections/ClientsSection.tsx, frontend/src/data/searchIndex.ts, frontend/src/hooks/useAccount.ts, frontend/src/index.css, frontend/src/lib/admin-api.ts, frontend/src/pages/AccountPage.tsx, frontend/src/pages/AdminPage.tsx, frontend/src/pages/LoginPage.tsx, frontend/src/pages/PanelDesignerPage.tsx, frontend/src/pages/SubscriptionPage.tsx, frontend/index.html, admin/index.html, panel-designer/index.html |
| /assets/og-image.jpg | frontend/index.html |
| /assets/optimized/hero_sunrise-poster.jpg | frontend/src/data/heroSlides.ts |
| /assets/optimized/hero_sunrise.mp4 | frontend/src/data/heroSlides.ts |
| /assets/optimized/hero_sunrise.webm | frontend/src/data/heroSlides.ts |
| /assets/optimized/loader-poster.jpg | No literal reference; may be a generated variant (Picture/video base path) or unused legacy asset |
| /assets/optimized/loader.mp4 | No literal reference; may be a generated variant (Picture/video base path) or unused legacy asset |
| /assets/optimized/loader.webm | No literal reference; may be a generated variant (Picture/video base path) or unused legacy asset |
| /assets/optimized/video_bess-poster.jpg | frontend/src/data/businesses.ts, frontend/src/data/heroSlides.ts |
| /assets/optimized/video_bess.mp4 | frontend/src/data/businesses.ts, frontend/src/data/heroSlides.ts |
| /assets/optimized/video_bess.webm | frontend/src/data/businesses.ts, frontend/src/data/heroSlides.ts |
| /assets/optimized/video_hybrid-poster.jpg | frontend/src/components/sections/FilmSection.tsx, frontend/src/data/businesses.ts |
| /assets/optimized/video_hybrid.mp4 | frontend/src/components/sections/FilmSection.tsx, frontend/src/data/businesses.ts |
| /assets/optimized/video_hybrid.webm | frontend/src/components/sections/FilmSection.tsx, frontend/src/data/businesses.ts |
| /assets/optimized/video_night-poster.jpg | frontend/src/data/businesses.ts, frontend/src/data/heroSlides.ts |
| /assets/optimized/video_night.mp4 | frontend/src/data/businesses.ts, frontend/src/data/heroSlides.ts |
| /assets/optimized/video_night.webm | frontend/src/data/businesses.ts, frontend/src/data/heroSlides.ts |
| /assets/optimized/video_solar-poster.jpg | frontend/src/data/businesses.ts, frontend/src/data/heroSlides.ts |
| /assets/optimized/video_solar.mp4 | frontend/src/data/businesses.ts, frontend/src/data/heroSlides.ts |
| /assets/optimized/video_solar.webm | frontend/src/data/businesses.ts, frontend/src/data/heroSlides.ts |
| /assets/optimized/video_wind-poster.jpg | frontend/src/data/businesses.ts, frontend/src/data/heroSlides.ts |
| /assets/optimized/video_wind.mp4 | frontend/src/data/businesses.ts, frontend/src/data/heroSlides.ts |
| /assets/optimized/video_wind.webm | frontend/src/data/businesses.ts, frontend/src/data/heroSlides.ts |
| /assets/photos/bg_dark_grid_upscaled.jpg | No literal reference; may be a generated variant (Picture/video base path) or unused legacy asset |
| /assets/photos/cx_panel_upscaled.jpg | No literal reference; may be a generated variant (Picture/video base path) or unused legacy asset |
| /assets/photos/scene_bess_upscaled.jpg | No literal reference; may be a generated variant (Picture/video base path) or unused legacy asset |
| /assets/photos/scene_greencarb_upscaled.jpg | No literal reference; may be a generated variant (Picture/video base path) or unused legacy asset |
| /assets/photos/scene_hybrid_upscaled.jpg | No literal reference; may be a generated variant (Picture/video base path) or unused legacy asset |
| /assets/photos/scene_industrial_upscaled.jpeg | No literal reference; may be a generated variant (Picture/video base path) or unused legacy asset |
| /assets/photos/scene_night_upscaled.jpeg | No literal reference; may be a generated variant (Picture/video base path) or unused legacy asset |
| /assets/photos/scene_solar_upscaled.jpeg | No literal reference; may be a generated variant (Picture/video base path) or unused legacy asset |
| /assets/photos/scene_wind_upscaled.jpeg | No literal reference; may be a generated variant (Picture/video base path) or unused legacy asset |
| /assets/photos/team_install_upscaled.jpeg | No literal reference; may be a generated variant (Picture/video base path) or unused legacy asset |
| /assets/scene_bess.jpg | frontend/src/components/sections/CareersSection.tsx, frontend/src/components/sections/ImpactSection.tsx, frontend/src/data/businesses.ts |
| /assets/scene_greencarb.jpg | frontend/src/data/businesses.ts |
| /assets/scene_hybrid.jpg | frontend/src/data/navigation.ts |
| /assets/scene_industrial.jpg | frontend/src/components/sections/ImpactSection.tsx, frontend/src/data/businesses.ts |
| /assets/scene_night.jpg | frontend/src/data/businesses.ts |
| /assets/scene_solar.jpg | frontend/src/components/common/Picture.tsx, frontend/src/components/sections/CareersSection.tsx, frontend/src/components/sections/ImpactSection.tsx, frontend/src/data/businesses.ts, frontend/src/data/navigation.ts |
| /assets/scene_wind.jpg | frontend/src/components/sections/CareersSection.tsx, frontend/src/data/businesses.ts, frontend/src/data/navigation.ts |
| /assets/solar1.jpg | frontend/src/components/sections/ProjectsSection.tsx |
| /assets/solar2.jpg | frontend/src/components/sections/ProjectsSection.tsx |
| /assets/solvix-company-profile.pdf | frontend/src/components/sections/InvestorsSection.tsx |
| /assets/solvix_film.mp4 | frontend/src/components/sections/FilmSection.tsx |
| /assets/video_bess.mp4 | frontend/src/data/businesses.ts, frontend/src/data/heroSlides.ts |
| /assets/video_hybrid.mp4 | frontend/src/components/sections/FilmSection.tsx, frontend/src/data/businesses.ts |
| /assets/video_night.mp4 | frontend/src/data/businesses.ts, frontend/src/data/heroSlides.ts |
| /assets/video_solar.mp4 | frontend/src/data/businesses.ts, frontend/src/data/heroSlides.ts |
| /assets/video_wind.mp4 | frontend/src/data/businesses.ts, frontend/src/data/heroSlides.ts |
| /assets/web/bg_dark_grid.avif | frontend/src/components/sections/FilmSection.tsx, frontend/src/components/sections/FutureSection.tsx, frontend/src/components/sections/InvestorsSection.tsx |
| /assets/web/bg_dark_grid.jpg | frontend/src/components/sections/FilmSection.tsx, frontend/src/components/sections/FutureSection.tsx, frontend/src/components/sections/InvestorsSection.tsx |
| /assets/web/bg_dark_grid.webp | frontend/src/components/sections/FilmSection.tsx, frontend/src/components/sections/FutureSection.tsx, frontend/src/components/sections/InvestorsSection.tsx |
| /assets/web/cx_panel.avif | frontend/src/components/sections/ProjectsSection.tsx, frontend/src/data/businesses.ts |
| /assets/web/cx_panel.jpg | frontend/src/components/sections/ProjectsSection.tsx, frontend/src/data/businesses.ts |
| /assets/web/cx_panel.webp | frontend/src/components/sections/ProjectsSection.tsx, frontend/src/data/businesses.ts |
| /assets/web/scene_bess.avif | frontend/src/components/sections/CareersSection.tsx, frontend/src/components/sections/ImpactSection.tsx, frontend/src/data/businesses.ts |
| /assets/web/scene_bess.jpg | frontend/src/components/sections/CareersSection.tsx, frontend/src/components/sections/ImpactSection.tsx, frontend/src/data/businesses.ts |
| /assets/web/scene_bess.webp | frontend/src/components/sections/CareersSection.tsx, frontend/src/components/sections/ImpactSection.tsx, frontend/src/data/businesses.ts |
| /assets/web/scene_greencarb.avif | frontend/src/data/businesses.ts |
| /assets/web/scene_greencarb.jpg | frontend/src/data/businesses.ts |
| /assets/web/scene_greencarb.webp | frontend/src/data/businesses.ts |
| /assets/web/scene_hybrid.avif | frontend/src/data/navigation.ts |
| /assets/web/scene_hybrid.jpg | frontend/src/data/navigation.ts |
| /assets/web/scene_hybrid.webp | frontend/src/data/navigation.ts |
| /assets/web/scene_industrial.avif | frontend/src/components/sections/ImpactSection.tsx, frontend/src/data/businesses.ts |
| /assets/web/scene_industrial.jpg | frontend/src/components/sections/ImpactSection.tsx, frontend/src/data/businesses.ts |
| /assets/web/scene_industrial.webp | frontend/src/components/sections/ImpactSection.tsx, frontend/src/data/businesses.ts |
| /assets/web/scene_night.avif | frontend/src/data/businesses.ts |
| /assets/web/scene_night.jpg | frontend/src/data/businesses.ts |
| /assets/web/scene_night.webp | frontend/src/data/businesses.ts |
| /assets/web/scene_solar.avif | frontend/src/components/common/Picture.tsx, frontend/src/components/sections/CareersSection.tsx, frontend/src/components/sections/ImpactSection.tsx, frontend/src/data/businesses.ts, frontend/src/data/navigation.ts |
| /assets/web/scene_solar.jpg | frontend/src/components/common/Picture.tsx, frontend/src/components/sections/CareersSection.tsx, frontend/src/components/sections/ImpactSection.tsx, frontend/src/data/businesses.ts, frontend/src/data/navigation.ts |
| /assets/web/scene_solar.webp | frontend/src/components/common/Picture.tsx, frontend/src/components/sections/CareersSection.tsx, frontend/src/components/sections/ImpactSection.tsx, frontend/src/data/businesses.ts, frontend/src/data/navigation.ts |
| /assets/web/scene_wind.avif | frontend/src/components/sections/CareersSection.tsx, frontend/src/data/businesses.ts, frontend/src/data/navigation.ts |
| /assets/web/scene_wind.jpg | frontend/src/components/sections/CareersSection.tsx, frontend/src/data/businesses.ts, frontend/src/data/navigation.ts |
| /assets/web/scene_wind.webp | frontend/src/components/sections/CareersSection.tsx, frontend/src/data/businesses.ts, frontend/src/data/navigation.ts |
| /assets/web/team_install.avif | frontend/src/components/sections/CareersSection.tsx, frontend/src/data/businesses.ts |
| /assets/web/team_install.jpg | frontend/src/components/sections/CareersSection.tsx, frontend/src/data/businesses.ts |
| /assets/web/team_install.webp | frontend/src/components/sections/CareersSection.tsx, frontend/src/data/businesses.ts |

## Full literal content inventory (4781 occurrences)

Each occurrence has its source line, proposed owner and exact source value. Template fragments indicate dynamic content around an account value, reference, calculator result or repeated item; only the surrounding editorial wording should be editable, not the underlying computation/data. CSS and implementation literals are listed for audit completeness, not as a promise to expose unsafe code controls to editors. SEO and JSON-LD currently live in frontend/index.html (title, description, OG site name/title/description/url/image, canonical, favicon, LocalBusiness identity/address/contact).

| Source | Line | Proposed block | Kind | Current value |
| --- | --- | --- | --- | --- |
| frontend/src/App.tsx | 6 | site.app | StringLiteral | ./pages/AdminPage |
| frontend/src/App.tsx | 7 | site.app | StringLiteral | ./pages/LoginPage |
| frontend/src/App.tsx | 8 | site.app | StringLiteral | ./pages/AccountPage |
| frontend/src/App.tsx | 9 | site.app | StringLiteral | ./pages/ContactPage |
| frontend/src/App.tsx | 10 | site.app | StringLiteral | ./pages/PanelDesignerPage |
| frontend/src/App.tsx | 11 | site.app | StringLiteral | ./pages/SubscriptionPage |
| frontend/src/App.tsx | 12 | site.app | StringLiteral | ./pages/ToolsPage |
| frontend/src/App.tsx | 17 | site.app | StringLiteral | / |
| frontend/src/App.tsx | 18 | site.app | StringLiteral | /contact |
| frontend/src/App.tsx | 18 | site.app | StringLiteral | p-8 |
| frontend/src/App.tsx | 18 | site.app | JsxText | Loading contact… |
| frontend/src/App.tsx | 19 | site.app | StringLiteral | /login |
| frontend/src/App.tsx | 19 | site.app | StringLiteral | p-8 |
| frontend/src/App.tsx | 19 | site.app | JsxText | Loading sign-in… |
| frontend/src/App.tsx | 20 | site.app | StringLiteral | /account |
| frontend/src/App.tsx | 20 | site.app | StringLiteral | p-8 |
| frontend/src/App.tsx | 20 | site.app | JsxText | Loading account… |
| frontend/src/App.tsx | 21 | site.app | StringLiteral | /subscription |
| frontend/src/App.tsx | 21 | site.app | StringLiteral | p-8 |
| frontend/src/App.tsx | 21 | site.app | JsxText | Loading plan… |
| frontend/src/App.tsx | 22 | site.app | StringLiteral | /panel-designer |
| frontend/src/App.tsx | 22 | site.app | StringLiteral | p-8 |
| frontend/src/App.tsx | 22 | site.app | JsxText | Loading panel designer… |
| frontend/src/App.tsx | 23 | site.app | StringLiteral | /tools |
| frontend/src/App.tsx | 23 | site.app | StringLiteral | p-8 |
| frontend/src/App.tsx | 23 | site.app | JsxText | Loading tools… |
| frontend/src/App.tsx | 24 | site.app | StringLiteral | /admin/* |
| frontend/src/App.tsx | 24 | site.app | StringLiteral | p-8 text-sm text-sub |
| frontend/src/App.tsx | 24 | site.app | JsxText | Loading workspace… |
| frontend/src/App.tsx | 25 | site.app | StringLiteral | * |
| frontend/src/components/account/AccountMenu.tsx | 13 | account.accountMenu | StringLiteral | outline |
| frontend/src/components/account/AccountMenu.tsx | 13 | account.accountMenu | StringLiteral | shrink-0 rounded-full px-3 text-xs sm:px-4 sm:text-sm |
| frontend/src/components/account/AccountMenu.tsx | 13 | account.accountMenu | StringLiteral | /login |
| frontend/src/components/account/AccountMenu.tsx | 13 | account.accountMenu | JsxText | Register / Login |
| frontend/src/components/account/AccountMenu.tsx | 16 | account.accountMenu | StringLiteral | button |
| frontend/src/components/account/AccountMenu.tsx | 16 | account.accountMenu | TemplateHead | Account menu for |
| frontend/src/components/account/AccountMenu.tsx | 17 | account.accountMenu | StringLiteral | flex max-w-[132px] shrink-0 cursor-pointer items-center gap-2 rounded-full border border-line bg-white py-1.5 pr-2 pl-1.5 text-ink transition-colors hover:border-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue sm:max-w-[200px] |
| frontend/src/components/account/AccountMenu.tsx | 18 | account.accountMenu | StringLiteral | true |
| frontend/src/components/account/AccountMenu.tsx | 18 | account.accountMenu | StringLiteral | grid size-8 shrink-0 place-items-center rounded-full bg-blue font-display text-sm font-bold text-white |
| frontend/src/components/account/AccountMenu.tsx | 18 | account.accountMenu | StringLiteral | U |
| frontend/src/components/account/AccountMenu.tsx | 19 | account.accountMenu | StringLiteral | truncate text-left text-sm font-semibold |
| frontend/src/components/account/AccountMenu.tsx | 20 | account.accountMenu | StringLiteral | true |
| frontend/src/components/account/AccountMenu.tsx | 20 | account.accountMenu | StringLiteral | hidden size-3.5 shrink-0 sm:block |
| frontend/src/components/account/AccountMenu.tsx | 23 | account.accountMenu | StringLiteral | end |
| frontend/src/components/account/AccountMenu.tsx | 23 | account.accountMenu | StringLiteral | w-48 rounded-xl border-line p-2 |
| frontend/src/components/account/AccountMenu.tsx | 24 | account.accountMenu | StringLiteral | cursor-pointer rounded-lg py-2.5 |
| frontend/src/components/account/AccountMenu.tsx | 24 | account.accountMenu | StringLiteral | /account |
| frontend/src/components/account/AccountMenu.tsx | 24 | account.accountMenu | StringLiteral | true |
| frontend/src/components/account/AccountMenu.tsx | 24 | account.accountMenu | JsxText | My account |
| frontend/src/components/account/AccountMenu.tsx | 25 | account.accountMenu | StringLiteral | cursor-pointer rounded-lg py-2.5 |
| frontend/src/components/account/AccountMenu.tsx | 25 | account.accountMenu | StringLiteral | /tools |
| frontend/src/components/account/AccountMenu.tsx | 25 | account.accountMenu | StringLiteral | true |
| frontend/src/components/account/AccountMenu.tsx | 25 | account.accountMenu | JsxText | Engineering tools |
| frontend/src/components/account/AccountMenu.tsx | 26 | account.accountMenu | StringLiteral | cursor-pointer rounded-lg py-2.5 |
| frontend/src/components/account/AccountMenu.tsx | 26 | account.accountMenu | StringLiteral | /panel-designer |
| frontend/src/components/account/AccountMenu.tsx | 26 | account.accountMenu | StringLiteral | true |
| frontend/src/components/account/AccountMenu.tsx | 26 | account.accountMenu | JsxText | Panel designer |
| frontend/src/components/account/AccountMenu.tsx | 27 | account.accountMenu | StringLiteral | bg-line |
| frontend/src/components/account/AccountMenu.tsx | 28 | account.accountMenu | StringLiteral | destructive |
| frontend/src/components/account/AccountMenu.tsx | 28 | account.accountMenu | StringLiteral | cursor-pointer rounded-lg py-2.5 |
| frontend/src/components/account/AccountMenu.tsx | 28 | account.accountMenu | StringLiteral | Could not log out. Please try again. |
| frontend/src/components/account/AccountMenu.tsx | 28 | account.accountMenu | StringLiteral | true |
| frontend/src/components/account/AccountMenu.tsx | 28 | account.accountMenu | JsxText | Logout |
| frontend/src/components/account/PricingPlans.tsx | 15 | account.pricingPlans | StringLiteral | grid gap-5 lg:grid-cols-2 |
| frontend/src/components/account/PricingPlans.tsx | 15 | account.pricingPlans | StringLiteral | Premium pricing plans |
| frontend/src/components/account/PricingPlans.tsx | 16 | account.pricingPlans | StringLiteral | min-w-0 gap-7 rounded-2xl border-transparent bg-[#F5F7F8] py-7 shadow-none sm:py-8 |
| frontend/src/components/account/PricingPlans.tsx | 17 | account.pricingPlans | StringLiteral | gap-5 px-5 sm:px-7 lg:min-h-24 |
| frontend/src/components/account/PricingPlans.tsx | 18 | account.pricingPlans | StringLiteral | flex flex-wrap items-start justify-between gap-x-4 gap-y-5 |
| frontend/src/components/account/PricingPlans.tsx | 20 | account.pricingPlans | StringLiteral | flex flex-wrap items-center gap-2 |
| frontend/src/components/account/PricingPlans.tsx | 21 | account.pricingPlans | StringLiteral | heading |
| frontend/src/components/account/PricingPlans.tsx | 21 | account.pricingPlans | StringLiteral | font-display text-xl font-semibold text-ink |
| frontend/src/components/account/PricingPlans.tsx | 22 | account.pricingPlans | StringLiteral | yearly |
| frontend/src/components/account/PricingPlans.tsx | 22 | account.pricingPlans | StringLiteral | rounded-full bg-[#E4EDFF] text-[#2856A4] hover:bg-[#E4EDFF] |
| frontend/src/components/account/PricingPlans.tsx | 22 | account.pricingPlans | JsxText | Save |
| frontend/src/components/account/PricingPlans.tsx | 24 | account.pricingPlans | StringLiteral | mt-2 max-w-64 text-sm leading-relaxed text-sub |
| frontend/src/components/account/PricingPlans.tsx | 26 | account.pricingPlans | StringLiteral | flex items-baseline gap-1.5 whitespace-nowrap font-display text-ink |
| frontend/src/components/account/PricingPlans.tsx | 27 | account.pricingPlans | StringLiteral | text-[clamp(36px,3.5vw,48px)] leading-none font-bold tracking-tight |
| frontend/src/components/account/PricingPlans.tsx | 28 | account.pricingPlans | StringLiteral | text-sm font-normal text-sub |
| frontend/src/components/account/PricingPlans.tsx | 28 | account.pricingPlans | JsxText | / |
| frontend/src/components/account/PricingPlans.tsx | 32 | account.pricingPlans | StringLiteral | flex-1 px-5 sm:px-7 |
| frontend/src/components/account/PricingPlans.tsx | 33 | account.pricingPlans | StringLiteral | font-display text-sm font-semibold text-blue |
| frontend/src/components/account/PricingPlans.tsx | 33 | account.pricingPlans | JsxText | Planned Premium features |
| frontend/src/components/account/PricingPlans.tsx | 34 | account.pricingPlans | StringLiteral | mt-1 text-sm text-sub |
| frontend/src/components/account/PricingPlans.tsx | 34 | account.pricingPlans | JsxText | The same Premium roadmap, with your preferred billing period. |
| frontend/src/components/account/PricingPlans.tsx | 35 | account.pricingPlans | StringLiteral | mt-6 grid gap-x-5 gap-y-4 sm:grid-cols-2 |
| frontend/src/components/account/PricingPlans.tsx | 36 | account.pricingPlans | StringLiteral | flex items-start gap-2.5 text-sm leading-relaxed text-ink |
| frontend/src/components/account/PricingPlans.tsx | 37 | account.pricingPlans | StringLiteral | mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-[#819AE0] text-white |
| frontend/src/components/account/PricingPlans.tsx | 37 | account.pricingPlans | StringLiteral | size-3 |
| frontend/src/components/account/PricingPlans.tsx | 37 | account.pricingPlans | StringLiteral | true |
| frontend/src/components/account/PricingPlans.tsx | 41 | account.pricingPlans | StringLiteral | mt-6 text-xs leading-relaxed text-sub |
| frontend/src/components/account/PricingPlans.tsx | 41 | account.pricingPlans | StringLiteral | yearly |
| frontend/src/components/account/PricingPlans.tsx | 41 | account.pricingPlans | TemplateHead | Billed yearly at |
| frontend/src/components/account/PricingPlans.tsx | 41 | account.pricingPlans | TemplateMiddle | . Save |
| frontend/src/components/account/PricingPlans.tsx | 41 | account.pricingPlans | LastTemplateToken | compared with 12 monthly payments. |
| frontend/src/components/account/PricingPlans.tsx | 41 | account.pricingPlans | TemplateHead | Billed monthly at |
| frontend/src/components/account/PricingPlans.tsx | 41 | account.pricingPlans | LastTemplateToken | when subscriptions launch. |
| frontend/src/components/account/PricingPlans.tsx | 43 | account.pricingPlans | StringLiteral | px-5 sm:px-7 |
| frontend/src/components/account/PricingPlans.tsx | 44 | account.pricingPlans | StringLiteral | yearly |
| frontend/src/components/account/PricingPlans.tsx | 44 | account.pricingPlans | StringLiteral | default |
| frontend/src/components/account/PricingPlans.tsx | 44 | account.pricingPlans | StringLiteral | outline |
| frontend/src/components/account/PricingPlans.tsx | 44 | account.pricingPlans | StringLiteral | yearly |
| frontend/src/components/account/PricingPlans.tsx | 44 | account.pricingPlans | StringLiteral | h-11 w-full rounded-lg bg-ink text-white hover:bg-navy |
| frontend/src/components/account/PricingPlans.tsx | 44 | account.pricingPlans | StringLiteral | h-11 w-full rounded-lg bg-white |
| frontend/src/components/account/PricingPlans.tsx | 44 | account.pricingPlans | JsxText | Choose |
| frontend/src/components/account/PricingPlans.tsx | 44 | account.pricingPlans | StringLiteral | yearly |
| frontend/src/components/account/PricingPlans.tsx | 44 | account.pricingPlans | StringLiteral | default |
| frontend/src/components/account/PricingPlans.tsx | 44 | account.pricingPlans | StringLiteral | outline |
| frontend/src/components/account/PricingPlans.tsx | 44 | account.pricingPlans | StringLiteral | yearly |
| frontend/src/components/account/PricingPlans.tsx | 44 | account.pricingPlans | StringLiteral | h-11 w-full rounded-lg bg-ink text-white shadow-[0_5px_10px_-5px_rgba(10,27,51,0.5)] hover:bg-navy |
| frontend/src/components/account/PricingPlans.tsx | 44 | account.pricingPlans | StringLiteral | h-11 w-full rounded-lg bg-white |
| frontend/src/components/account/PricingPlans.tsx | 44 | account.pricingPlans | StringLiteral | /panel-designer |
| frontend/src/components/account/PricingPlans.tsx | 44 | account.pricingPlans | TemplateHead | Upgrade Now: |
| frontend/src/components/account/PricingPlans.tsx | 44 | account.pricingPlans | LastTemplateToken | plan |
| frontend/src/components/account/PricingPlans.tsx | 44 | account.pricingPlans | JsxText | Upgrade Now |
| frontend/src/components/account/PricingPlans.tsx | 48 | account.pricingPlans | StringLiteral | mt-5 flex items-start justify-center gap-2 text-center text-xs leading-relaxed text-sub |
| frontend/src/components/account/PricingPlans.tsx | 49 | account.pricingPlans | StringLiteral | mt-0.5 size-3.5 shrink-0 text-blue |
| frontend/src/components/account/PricingPlans.tsx | 49 | account.pricingPlans | StringLiteral | true |
| frontend/src/components/account/PricingPlans.tsx | 50 | account.pricingPlans | JsxText | Start with 20 free credits. Premium features and checkout are coming soon. No payment or automatic subscription is activated today. |
| frontend/src/components/account/PricingPlans.tsx | 55 | account.pricingPlans | JsxText | Premium plan |
| frontend/src/components/account/PricingPlans.tsx | 56 | account.pricingPlans | TemplateMiddle | per |
| frontend/src/components/account/PricingPlans.tsx | 56 | account.pricingPlans | LastTemplateToken | . |
| frontend/src/components/account/PricingPlans.tsx | 56 | account.pricingPlans | JsxText | Checkout is not available yet. No payment will be taken and no subscription will be activated. |
| frontend/src/components/account/PricingPlans.tsx | 58 | account.pricingPlans | StringLiteral | text-sm text-sub |
| frontend/src/components/account/PricingPlans.tsx | 58 | account.pricingPlans | JsxText | Premium features, credit allowances, payment terms and any applicable taxes will be confirmed before purchase. You can continue using your available trial credits. |
| frontend/src/components/account/PricingPlans.tsx | 59 | account.pricingPlans | JsxText | Checkout coming soon |
| frontend/src/components/account/PricingPlans.tsx | 60 | account.pricingPlans | StringLiteral | outline |
| frontend/src/components/account/PricingPlans.tsx | 60 | account.pricingPlans | StringLiteral | /tools |
| frontend/src/components/account/PricingPlans.tsx | 60 | account.pricingPlans | JsxText | Open trial tools |
| frontend/src/components/account/SubmitCalculation.tsx | 6 | account.submitCalculation | StringLiteral | my-5 space-y-2 |
| frontend/src/components/account/SubmitCalculation.tsx | 7 | account.submitCalculation | StringLiteral | button |
| frontend/src/components/account/SubmitCalculation.tsx | 8 | account.submitCalculation | StringLiteral | Submitting… |
| frontend/src/components/account/SubmitCalculation.tsx | 8 | account.submitCalculation | StringLiteral | Submit · 5 credits |
| frontend/src/components/account/SubmitCalculation.tsx | 10 | account.submitCalculation | StringLiteral | text-sm text-sub |
| frontend/src/components/account/SubmitCalculation.tsx | 10 | account.submitCalculation | JsxText | Only submitted calculations use credits. Editing inputs is free. |
| frontend/src/components/account/SubmitCalculation.tsx | 11 | account.submitCalculation | StringLiteral | text-xs text-sub |
| frontend/src/components/account/SubmitCalculation.tsx | 11 | account.submitCalculation | JsxText | Submitted inputs and results are processed and stored privately with your account. |
| frontend/src/components/account/SubmitCalculation.tsx | 12 | account.submitCalculation | StringLiteral | alert |
| frontend/src/components/account/SubmitCalculation.tsx | 12 | account.submitCalculation | StringLiteral | text-sm text-destructive |
| frontend/src/components/account/ToolAccess.tsx | 13 | account.toolAccess | StringLiteral | mb-6 h-40 w-full rounded-xl |
| frontend/src/components/account/ToolAccess.tsx | 13 | account.toolAccess | StringLiteral | Loading your trial |
| frontend/src/components/account/ToolAccess.tsx | 14 | account.toolAccess | StringLiteral | mb-6 |
| frontend/src/components/account/ToolAccess.tsx | 14 | account.toolAccess | StringLiteral | alert |
| frontend/src/components/account/ToolAccess.tsx | 14 | account.toolAccess | JsxText | Your trial status couldn’t be loaded. |
| frontend/src/components/account/ToolAccess.tsx | 14 | account.toolAccess | StringLiteral | outline |
| frontend/src/components/account/ToolAccess.tsx | 14 | account.toolAccess | StringLiteral | mt-3 |
| frontend/src/components/account/ToolAccess.tsx | 14 | account.toolAccess | JsxText | Retry |
| frontend/src/components/account/ToolAccess.tsx | 16 | account.toolAccess | StringLiteral | mx-auto mb-8 max-w-[900px] border-line shadow-none |
| frontend/src/components/account/ToolAccess.tsx | 18 | account.toolAccess | StringLiteral | mb-2 size-7 text-blue |
| frontend/src/components/account/ToolAccess.tsx | 18 | account.toolAccess | StringLiteral | true |
| frontend/src/components/account/ToolAccess.tsx | 19 | account.toolAccess | StringLiteral | font-display text-2xl text-ink |
| frontend/src/components/account/ToolAccess.tsx | 19 | account.toolAccess | JsxText | Your next project starts with 20 free credits. |
| frontend/src/components/account/ToolAccess.tsx | 20 | account.toolAccess | JsxText | Log in or register to use Solar, Wind & Storage Calculator and Panel Designer Basic. Each submitted calculation uses 5 credits, shared across all tools. |
| frontend/src/components/account/ToolAccess.tsx | 22 | account.toolAccess | StringLiteral | flex flex-wrap items-center gap-4 |
| frontend/src/components/account/ToolAccess.tsx | 23 | account.toolAccess | StringLiteral | /login |
| frontend/src/components/account/ToolAccess.tsx | 23 | account.toolAccess | JsxText | Start free trial |
| frontend/src/components/account/ToolAccess.tsx | 24 | account.toolAccess | StringLiteral | outline |
| frontend/src/components/account/ToolAccess.tsx | 24 | account.toolAccess | StringLiteral | /panel-designer |
| frontend/src/components/account/ToolAccess.tsx | 24 | account.toolAccess | JsxText | Upgrade Now |
| frontend/src/components/account/ToolAccess.tsx | 25 | account.toolAccess | StringLiteral | text-sm text-sub |
| frontend/src/components/account/ToolAccess.tsx | 25 | account.toolAccess | JsxText | 4 submissions. No card required. |
| frontend/src/components/account/ToolAccess.tsx | 32 | account.toolAccess | StringLiteral | mb-6 gap-3 border-line bg-white shadow-none |
| frontend/src/components/account/ToolAccess.tsx | 33 | account.toolAccess | StringLiteral | flex flex-wrap items-center justify-between gap-4 |
| frontend/src/components/account/ToolAccess.tsx | 34 | account.toolAccess | StringLiteral | min-w-0 space-y-2 |
| frontend/src/components/account/ToolAccess.tsx | 35 | account.toolAccess | StringLiteral | flex flex-wrap items-center gap-2 |
| frontend/src/components/account/ToolAccess.tsx | 35 | account.toolAccess | StringLiteral | size-4 text-blue |
| frontend/src/components/account/ToolAccess.tsx | 35 | account.toolAccess | StringLiteral | true |
| frontend/src/components/account/ToolAccess.tsx | 35 | account.toolAccess | StringLiteral | secondary |
| frontend/src/components/account/ToolAccess.tsx | 35 | account.toolAccess | JsxText | / 20 credits |
| frontend/src/components/account/ToolAccess.tsx | 35 | account.toolAccess | StringLiteral | break-all text-sm text-sub |
| frontend/src/components/account/ToolAccess.tsx | 36 | account.toolAccess | StringLiteral | h-1.5 max-w-64 |
| frontend/src/components/account/ToolAccess.tsx | 36 | account.toolAccess | LastTemplateToken | trial credits remaining |
| frontend/src/components/account/ToolAccess.tsx | 37 | account.toolAccess | StringLiteral | status |
| frontend/src/components/account/ToolAccess.tsx | 37 | account.toolAccess | StringLiteral | text-sm text-sub |
| frontend/src/components/account/ToolAccess.tsx | 37 | account.toolAccess | StringLiteral | Your free trial credits have ended. Subscribe to get Premium. |
| frontend/src/components/account/ToolAccess.tsx | 37 | account.toolAccess | StringLiteral | Your free trial has ended. Subscribe to get Premium. |
| frontend/src/components/account/ToolAccess.tsx | 37 | account.toolAccess | TemplateHead | 5 credits per submission. |
| frontend/src/components/account/ToolAccess.tsx | 37 | account.toolAccess | TemplateHead | Trial ends |
| frontend/src/components/account/ToolAccess.tsx | 37 | account.toolAccess | StringLiteral | en-IN |
| frontend/src/components/account/ToolAccess.tsx | 37 | account.toolAccess | LastTemplateToken | . |
| frontend/src/components/account/ToolAccess.tsx | 39 | account.toolAccess | StringLiteral | default |
| frontend/src/components/account/ToolAccess.tsx | 39 | account.toolAccess | StringLiteral | outline |
| frontend/src/components/account/ToolAccess.tsx | 39 | account.toolAccess | StringLiteral | /subscription |
| frontend/src/components/account/ToolAccess.tsx | 39 | account.toolAccess | StringLiteral | View upgrade plans |
| frontend/src/components/account/ToolAccess.tsx | 39 | account.toolAccess | StringLiteral | View Premium |
| frontend/src/components/calculator/BatteryPanel.tsx | 21 | tools.battery | StringLiteral | solar |
| frontend/src/components/calculator/BatteryPanel.tsx | 24 | tools.battery | StringLiteral | lfp |
| frontend/src/components/calculator/BatteryPanel.tsx | 26 | tools.battery | StringLiteral | battery |
| frontend/src/components/calculator/BatteryPanel.tsx | 29 | tools.battery | TemplateMiddle | ?text= |
| frontend/src/components/calculator/BatteryPanel.tsx | 30 | tools.battery | TemplateHead | Hi Solvix, I need battery backup: |
| frontend/src/components/calculator/BatteryPanel.tsx | 30 | tools.battery | TemplateMiddle | kW load for |
| frontend/src/components/calculator/BatteryPanel.tsx | 30 | tools.battery | TemplateMiddle | hours ( |
| frontend/src/components/calculator/BatteryPanel.tsx | 30 | tools.battery | TemplateMiddle | % average load), |
| frontend/src/components/calculator/BatteryPanel.tsx | 31 | tools.battery | StringLiteral | lfp |
| frontend/src/components/calculator/BatteryPanel.tsx | 31 | tools.battery | StringLiteral | lithium |
| frontend/src/components/calculator/BatteryPanel.tsx | 31 | tools.battery | StringLiteral | lead-acid |
| frontend/src/components/calculator/BatteryPanel.tsx | 32 | tools.battery | TemplateMiddle | . Calculator suggests |
| frontend/src/components/calculator/BatteryPanel.tsx | 32 | tools.battery | TemplateMiddle | battery, |
| frontend/src/components/calculator/BatteryPanel.tsx | 32 | tools.battery | TemplateMiddle | inverter and |
| frontend/src/components/calculator/BatteryPanel.tsx | 32 | tools.battery | TemplateMiddle | plant; charging time |
| frontend/src/components/calculator/BatteryPanel.tsx | 32 | tools.battery | LastTemplateToken | . |
| frontend/src/components/calculator/BatteryPanel.tsx | 36 | tools.battery | StringLiteral | grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] |
| frontend/src/components/calculator/BatteryPanel.tsx | 38 | tools.battery | StringLiteral | mb-6.5 flex flex-col gap-2.5 |
| frontend/src/components/calculator/BatteryPanel.tsx | 39 | tools.battery | StringLiteral | bat-load |
| frontend/src/components/calculator/BatteryPanel.tsx | 39 | tools.battery | StringLiteral | font-display text-[15px] font-semibold text-ink |
| frontend/src/components/calculator/BatteryPanel.tsx | 40 | tools.battery | JsxText | Load to back up (kW) |
| frontend/src/components/calculator/BatteryPanel.tsx | 42 | tools.battery | StringLiteral | flex items-center gap-4 |
| frontend/src/components/calculator/BatteryPanel.tsx | 44 | tools.battery | StringLiteral | bat-load |
| frontend/src/components/calculator/BatteryPanel.tsx | 45 | tools.battery | StringLiteral | number |
| frontend/src/components/calculator/BatteryPanel.tsx | 47 | tools.battery | StringLiteral | any |
| frontend/src/components/calculator/BatteryPanel.tsx | 48 | tools.battery | StringLiteral | decimal |
| frontend/src/components/calculator/BatteryPanel.tsx | 51 | tools.battery | StringLiteral | min-w-0 flex-1 rounded-lg border-[1.5px] border-line bg-white px-3.5 py-3 font-display text-base font-semibold text-ink focus:border-blue focus:outline-none |
| frontend/src/components/calculator/BatteryPanel.tsx | 53 | tools.battery | StringLiteral | font-semibold |
| frontend/src/components/calculator/BatteryPanel.tsx | 53 | tools.battery | JsxText | kW |
| frontend/src/components/calculator/BatteryPanel.tsx | 58 | tools.battery | StringLiteral | bat-hours |
| frontend/src/components/calculator/BatteryPanel.tsx | 59 | tools.battery | StringLiteral | Backup needed |
| frontend/src/components/calculator/BatteryPanel.tsx | 64 | tools.battery | LastTemplateToken | hrs |
| frontend/src/components/calculator/BatteryPanel.tsx | 69 | tools.battery | StringLiteral | bat-pct |
| frontend/src/components/calculator/BatteryPanel.tsx | 70 | tools.battery | StringLiteral | Average load during backup |
| frontend/src/components/calculator/BatteryPanel.tsx | 75 | tools.battery | LastTemplateToken | % |
| frontend/src/components/calculator/BatteryPanel.tsx | 77 | tools.battery | StringLiteral | Most sites don't run every machine at full load. 60–80% is typical; use 100% for a fixed load. |
| frontend/src/components/calculator/BatteryPanel.tsx | 81 | tools.battery | StringLiteral | bat-day |
| frontend/src/components/calculator/BatteryPanel.tsx | 82 | tools.battery | StringLiteral | Hours the same load also runs in daytime (on the plant) |
| frontend/src/components/calculator/BatteryPanel.tsx | 87 | tools.battery | LastTemplateToken | hrs |
| frontend/src/components/calculator/BatteryPanel.tsx | 89 | tools.battery | StringLiteral | Set 0 if the plant should only charge the battery. |
| frontend/src/components/calculator/BatteryPanel.tsx | 93 | tools.battery | StringLiteral | Charge the battery from |
| frontend/src/components/calculator/BatteryPanel.tsx | 97 | tools.battery | StringLiteral | solar |
| frontend/src/components/calculator/BatteryPanel.tsx | 97 | tools.battery | StringLiteral | Solar |
| frontend/src/components/calculator/BatteryPanel.tsx | 98 | tools.battery | StringLiteral | wind |
| frontend/src/components/calculator/BatteryPanel.tsx | 98 | tools.battery | StringLiteral | Wind |
| frontend/src/components/calculator/BatteryPanel.tsx | 99 | tools.battery | StringLiteral | hybrid |
| frontend/src/components/calculator/BatteryPanel.tsx | 99 | tools.battery | StringLiteral | Solar + Wind |
| frontend/src/components/calculator/BatteryPanel.tsx | 103 | tools.battery | StringLiteral | solar |
| frontend/src/components/calculator/BatteryPanel.tsx | 105 | tools.battery | StringLiteral | bat-ws |
| frontend/src/components/calculator/BatteryPanel.tsx | 106 | tools.battery | StringLiteral | Average wind speed at site |
| frontend/src/components/calculator/BatteryPanel.tsx | 111 | tools.battery | LastTemplateToken | m/s |
| frontend/src/components/calculator/BatteryPanel.tsx | 116 | tools.battery | StringLiteral | hybrid |
| frontend/src/components/calculator/BatteryPanel.tsx | 118 | tools.battery | StringLiteral | bat-share |
| frontend/src/components/calculator/BatteryPanel.tsx | 119 | tools.battery | StringLiteral | Share of energy from wind |
| frontend/src/components/calculator/BatteryPanel.tsx | 124 | tools.battery | LastTemplateToken | % |
| frontend/src/components/calculator/BatteryPanel.tsx | 126 | tools.battery | StringLiteral | Solar covers the rest. Wind's night and monsoon output means a hybrid needs less of each. |
| frontend/src/components/calculator/BatteryPanel.tsx | 131 | tools.battery | StringLiteral | Battery type |
| frontend/src/components/calculator/BatteryPanel.tsx | 135 | tools.battery | StringLiteral | lfp |
| frontend/src/components/calculator/BatteryPanel.tsx | 135 | tools.battery | StringLiteral | Lithium (LFP) |
| frontend/src/components/calculator/BatteryPanel.tsx | 136 | tools.battery | StringLiteral | la |
| frontend/src/components/calculator/BatteryPanel.tsx | 136 | tools.battery | StringLiteral | Lead-acid |
| frontend/src/components/calculator/BatteryPanel.tsx | 141 | tools.battery | StringLiteral | rounded-full px-6 py-6 text-[15px] |
| frontend/src/components/calculator/BatteryPanel.tsx | 142 | tools.battery | StringLiteral | _blank |
| frontend/src/components/calculator/BatteryPanel.tsx | 142 | tools.battery | StringLiteral | noopener noreferrer |
| frontend/src/components/calculator/BatteryPanel.tsx | 143 | tools.battery | JsxText | Get a battery quotation |
| frontend/src/components/calculator/BatteryPanel.tsx | 148 | tools.battery | StringLiteral | p-0 |
| frontend/src/components/calculator/BatteryPanel.tsx | 151 | tools.battery | StringLiteral | Battery capacity to install |
| frontend/src/components/calculator/BatteryPanel.tsx | 151 | tools.battery | StringLiteral | highlight |
| frontend/src/components/calculator/BatteryPanel.tsx | 152 | tools.battery | StringLiteral | highlight |
| frontend/src/components/calculator/BatteryPanel.tsx | 153 | tools.battery | StringLiteral | Energy the load uses in backup |
| frontend/src/components/calculator/BatteryPanel.tsx | 154 | tools.battery | StringLiteral | Inverter / PCS rating |
| frontend/src/components/calculator/BatteryPanel.tsx | 156 | tools.battery | StringLiteral | bess |
| frontend/src/components/calculator/BatteryPanel.tsx | 157 | tools.battery | StringLiteral | Capacity just to recharge the battery |
| frontend/src/components/calculator/BatteryPanel.tsx | 157 | tools.battery | StringLiteral | bess |
| frontend/src/components/calculator/BatteryPanel.tsx | 159 | tools.battery | StringLiteral | highlight |
| frontend/src/components/calculator/BatteryPanel.tsx | 161 | tools.battery | StringLiteral | Discharge rate (C-rate) |
| frontend/src/components/calculator/BatteryPanel.tsx | 164 | tools.battery | StringLiteral | px-5.5 py-4 text-[13px] text-sub |
| frontend/src/components/calculator/BatteryPanel.tsx | 165 | tools.battery | StringLiteral | p-8 text-sub |
| frontend/src/components/calculator/BatteryPanel.tsx | 165 | tools.battery | JsxText | Choose your inputs, then submit to view your storage estimate. Each submission uses 5 credits. |
| frontend/src/components/calculator/controls.tsx | 21 | tools.controls | TemplateHead | seg- |
| frontend/src/components/calculator/controls.tsx | 21 | tools.controls | StringLiteral | - |
| frontend/src/components/calculator/controls.tsx | 23 | tools.controls | StringLiteral | mb-6.5 flex flex-col gap-2.5 |
| frontend/src/components/calculator/controls.tsx | 24 | tools.controls | StringLiteral | font-display text-[15px] font-semibold text-ink |
| frontend/src/components/calculator/controls.tsx | 27 | tools.controls | StringLiteral | flex flex-wrap gap-2 |
| frontend/src/components/calculator/controls.tsx | 27 | tools.controls | StringLiteral | group |
| frontend/src/components/calculator/controls.tsx | 30 | tools.controls | StringLiteral | outline |
| frontend/src/components/calculator/controls.tsx | 32 | tools.controls | StringLiteral | button |
| frontend/src/components/calculator/controls.tsx | 36 | tools.controls | StringLiteral | min-w-[120px] flex-1 cursor-pointer rounded-full border-[1.5px] p-3 font-display text-[15px] font-semibold transition-colors |
| frontend/src/components/calculator/controls.tsx | 38 | tools.controls | StringLiteral | border-blue bg-[#EEF4FC] text-blue |
| frontend/src/components/calculator/controls.tsx | 39 | tools.controls | StringLiteral | border-line bg-white text-body hover:border-ink |
| frontend/src/components/calculator/controls.tsx | 74 | tools.controls | StringLiteral | mb-6.5 flex flex-col gap-2.5 |
| frontend/src/components/calculator/controls.tsx | 75 | tools.controls | StringLiteral | font-display text-[15px] font-semibold text-ink |
| frontend/src/components/calculator/controls.tsx | 78 | tools.controls | StringLiteral | flex items-center gap-4 |
| frontend/src/components/calculator/controls.tsx | 86 | tools.controls | StringLiteral | min-w-0 flex-1 |
| frontend/src/components/calculator/controls.tsx | 90 | tools.controls | StringLiteral | min-w-[96px] text-right font-display text-lg font-semibold text-blue tabular |
| frontend/src/components/calculator/controls.tsx | 95 | tools.controls | StringLiteral | text-[13px] text-sub |
| frontend/src/components/calculator/controls.tsx | 103 | tools.controls | StringLiteral | grid grid-cols-2 |
| frontend/src/components/calculator/controls.tsx | 109 | tools.controls | StringLiteral | plain |
| frontend/src/components/calculator/controls.tsx | 118 | tools.controls | StringLiteral | border-b border-line px-5.5 py-5 odd:border-r |
| frontend/src/components/calculator/controls.tsx | 119 | tools.controls | StringLiteral | bess |
| frontend/src/components/calculator/controls.tsx | 119 | tools.controls | StringLiteral | bg-[#FFF8EA] |
| frontend/src/components/calculator/controls.tsx | 124 | tools.controls | StringLiteral | block font-display text-[clamp(26px,2.6vw,34px)] font-bold tabular |
| frontend/src/components/calculator/controls.tsx | 125 | tools.controls | StringLiteral | highlight |
| frontend/src/components/calculator/controls.tsx | 125 | tools.controls | StringLiteral | text-blue |
| frontend/src/components/calculator/controls.tsx | 125 | tools.controls | StringLiteral | bess |
| frontend/src/components/calculator/controls.tsx | 125 | tools.controls | StringLiteral | text-[#8A5200] |
| frontend/src/components/calculator/controls.tsx | 125 | tools.controls | StringLiteral | text-ink |
| frontend/src/components/calculator/controls.tsx | 130 | tools.controls | StringLiteral | text-sm text-sub |
| frontend/src/components/calculator/controls.tsx | 145 | tools.controls | StringLiteral | rounded-lg border border-line bg-white p-8 |
| frontend/src/components/calculator/SolarPanel.tsx | 26 | tools.solar | StringLiteral | bill |
| frontend/src/components/calculator/SolarPanel.tsx | 27 | tools.solar | StringLiteral | home |
| frontend/src/components/calculator/SolarPanel.tsx | 28 | tools.solar | StringLiteral | ground |
| frontend/src/components/calculator/SolarPanel.tsx | 32 | tools.solar | StringLiteral | acre |
| frontend/src/components/calculator/SolarPanel.tsx | 33 | tools.solar | StringLiteral | CG |
| frontend/src/components/calculator/SolarPanel.tsx | 36 | tools.solar | StringLiteral | solar |
| frontend/src/components/calculator/SolarPanel.tsx | 40 | tools.solar | StringLiteral | bill |
| frontend/src/components/calculator/SolarPanel.tsx | 41 | tools.solar | TemplateHead | monthly bill about |
| frontend/src/components/calculator/SolarPanel.tsx | 42 | tools.solar | TemplateMiddle | of |
| frontend/src/components/calculator/SolarPanel.tsx | 42 | tools.solar | StringLiteral | roof |
| frontend/src/components/calculator/SolarPanel.tsx | 42 | tools.solar | StringLiteral | rooftop |
| frontend/src/components/calculator/SolarPanel.tsx | 42 | tools.solar | StringLiteral | open land |
| frontend/src/components/calculator/SolarPanel.tsx | 44 | tools.solar | TemplateMiddle | ?text= |
| frontend/src/components/calculator/SolarPanel.tsx | 45 | tools.solar | TemplateHead | Hi Solvix, I'd like a free site survey. |
| frontend/src/components/calculator/SolarPanel.tsx | 46 | tools.solar | StringLiteral | home |
| frontend/src/components/calculator/SolarPanel.tsx | 46 | tools.solar | StringLiteral | Residential |
| frontend/src/components/calculator/SolarPanel.tsx | 46 | tools.solar | StringLiteral | Commercial/Industrial |
| frontend/src/components/calculator/SolarPanel.tsx | 47 | tools.solar | TemplateMiddle | , |
| frontend/src/components/calculator/SolarPanel.tsx | 47 | tools.solar | TemplateMiddle | . Calculator suggests |
| frontend/src/components/calculator/SolarPanel.tsx | 47 | tools.solar | TemplateMiddle | solar |
| frontend/src/components/calculator/SolarPanel.tsx | 48 | tools.solar | TemplateHead | with |
| frontend/src/components/calculator/SolarPanel.tsx | 48 | tools.solar | LastTemplateToken | BESS |
| frontend/src/components/calculator/SolarPanel.tsx | 49 | tools.solar | LastTemplateToken | . |
| frontend/src/components/calculator/SolarPanel.tsx | 53 | tools.solar | StringLiteral | grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] |
| frontend/src/components/calculator/SolarPanel.tsx | 56 | tools.solar | StringLiteral | Calculate by |
| frontend/src/components/calculator/SolarPanel.tsx | 60 | tools.solar | StringLiteral | bill |
| frontend/src/components/calculator/SolarPanel.tsx | 60 | tools.solar | StringLiteral | Monthly bill |
| frontend/src/components/calculator/SolarPanel.tsx | 61 | tools.solar | StringLiteral | land |
| frontend/src/components/calculator/SolarPanel.tsx | 61 | tools.solar | StringLiteral | Land / roof area |
| frontend/src/components/calculator/SolarPanel.tsx | 66 | tools.solar | StringLiteral | Property type |
| frontend/src/components/calculator/SolarPanel.tsx | 70 | tools.solar | StringLiteral | home |
| frontend/src/components/calculator/SolarPanel.tsx | 70 | tools.solar | StringLiteral | Residential |
| frontend/src/components/calculator/SolarPanel.tsx | 71 | tools.solar | StringLiteral | biz |
| frontend/src/components/calculator/SolarPanel.tsx | 71 | tools.solar | StringLiteral | Commercial / Industrial |
| frontend/src/components/calculator/SolarPanel.tsx | 75 | tools.solar | StringLiteral | bill |
| frontend/src/components/calculator/SolarPanel.tsx | 77 | tools.solar | StringLiteral | solar-bill |
| frontend/src/components/calculator/SolarPanel.tsx | 78 | tools.solar | StringLiteral | Average monthly electricity bill |
| frontend/src/components/calculator/SolarPanel.tsx | 88 | tools.solar | StringLiteral | mb-6.5 flex flex-col gap-2.5 |
| frontend/src/components/calculator/SolarPanel.tsx | 89 | tools.solar | StringLiteral | solar-area |
| frontend/src/components/calculator/SolarPanel.tsx | 89 | tools.solar | StringLiteral | font-display text-[15px] font-semibold text-ink |
| frontend/src/components/calculator/SolarPanel.tsx | 90 | tools.solar | JsxText | Available area |
| frontend/src/components/calculator/SolarPanel.tsx | 92 | tools.solar | StringLiteral | flex items-center gap-4 |
| frontend/src/components/calculator/SolarPanel.tsx | 94 | tools.solar | StringLiteral | solar-area |
| frontend/src/components/calculator/SolarPanel.tsx | 95 | tools.solar | StringLiteral | number |
| frontend/src/components/calculator/SolarPanel.tsx | 97 | tools.solar | StringLiteral | any |
| frontend/src/components/calculator/SolarPanel.tsx | 98 | tools.solar | StringLiteral | decimal |
| frontend/src/components/calculator/SolarPanel.tsx | 101 | tools.solar | StringLiteral | min-w-0 flex-1 rounded-lg border-[1.5px] border-line bg-white px-3.5 py-3 font-display text-base font-semibold text-ink focus:border-blue focus:outline-none |
| frontend/src/components/calculator/SolarPanel.tsx | 104 | tools.solar | StringLiteral | Area unit |
| frontend/src/components/calculator/SolarPanel.tsx | 111 | tools.solar | StringLiteral | Installation |
| frontend/src/components/calculator/SolarPanel.tsx | 115 | tools.solar | StringLiteral | roof |
| frontend/src/components/calculator/SolarPanel.tsx | 115 | tools.solar | StringLiteral | Rooftop |
| frontend/src/components/calculator/SolarPanel.tsx | 116 | tools.solar | StringLiteral | ground |
| frontend/src/components/calculator/SolarPanel.tsx | 116 | tools.solar | StringLiteral | Ground-mounted (open land) |
| frontend/src/components/calculator/SolarPanel.tsx | 122 | tools.solar | StringLiteral | home |
| frontend/src/components/calculator/SolarPanel.tsx | 123 | tools.solar | StringLiteral | mb-6.5 flex flex-col gap-2.5 |
| frontend/src/components/calculator/SolarPanel.tsx | 124 | tools.solar | StringLiteral | solar-state |
| frontend/src/components/calculator/SolarPanel.tsx | 124 | tools.solar | StringLiteral | font-display text-[15px] font-semibold text-ink |
| frontend/src/components/calculator/SolarPanel.tsx | 125 | tools.solar | JsxText | State (for state top-up subsidy) |
| frontend/src/components/calculator/SolarPanel.tsx | 128 | tools.solar | StringLiteral | solar-state |
| frontend/src/components/calculator/SolarPanel.tsx | 128 | tools.solar | StringLiteral | w-full |
| frontend/src/components/calculator/SolarPanel.tsx | 129 | tools.solar | StringLiteral | OT |
| frontend/src/components/calculator/SolarPanel.tsx | 129 | tools.solar | JsxText | Other state (central subsidy only) |
| frontend/src/components/calculator/SolarPanel.tsx | 135 | tools.solar | StringLiteral | solar-tariff |
| frontend/src/components/calculator/SolarPanel.tsx | 136 | tools.solar | StringLiteral | Electricity tariff per unit |
| frontend/src/components/calculator/SolarPanel.tsx | 141 | tools.solar | TemplateHead | ₹ |
| frontend/src/components/calculator/SolarPanel.tsx | 145 | tools.solar | StringLiteral | mb-6.5 flex cursor-pointer items-center gap-2.5 font-semibold |
| frontend/src/components/calculator/SolarPanel.tsx | 149 | tools.solar | StringLiteral | Include recommended battery storage |
| frontend/src/components/calculator/SolarPanel.tsx | 151 | tools.solar | JsxText | Include recommended battery storage (BESS) |
| frontend/src/components/calculator/SolarPanel.tsx | 155 | tools.solar | StringLiteral | rounded-full px-6 py-6 text-[15px] |
| frontend/src/components/calculator/SolarPanel.tsx | 156 | tools.solar | StringLiteral | _blank |
| frontend/src/components/calculator/SolarPanel.tsx | 156 | tools.solar | StringLiteral | noopener noreferrer |
| frontend/src/components/calculator/SolarPanel.tsx | 157 | tools.solar | JsxText | Book a free site survey |
| frontend/src/components/calculator/SolarPanel.tsx | 162 | tools.solar | StringLiteral | p-0 |
| frontend/src/components/calculator/SolarPanel.tsx | 165 | tools.solar | StringLiteral | Recommended solar size |
| frontend/src/components/calculator/SolarPanel.tsx | 165 | tools.solar | StringLiteral | highlight |
| frontend/src/components/calculator/SolarPanel.tsx | 166 | tools.solar | StringLiteral | Units generated / month |
| frontend/src/components/calculator/SolarPanel.tsx | 171 | tools.solar | StringLiteral | bess |
| frontend/src/components/calculator/SolarPanel.tsx | 172 | tools.solar | StringLiteral | bess |
| frontend/src/components/calculator/SolarPanel.tsx | 174 | tools.solar | StringLiteral | px-5.5 py-4 text-[13px] text-sub |
| frontend/src/components/calculator/SolarPanel.tsx | 175 | tools.solar | StringLiteral | p-8 text-sub |
| frontend/src/components/calculator/SolarPanel.tsx | 175 | tools.solar | JsxText | Choose your inputs, then submit to view your solar estimate. Each submission uses 5 credits. |
| frontend/src/components/calculator/WindPanel.tsx | 19 | tools.wind | StringLiteral | bg-[#FFF4E5] text-[#7A4A00] |
| frontend/src/components/calculator/WindPanel.tsx | 20 | tools.wind | StringLiteral | bg-[#EEF4FC] text-[#0B4C9C] |
| frontend/src/components/calculator/WindPanel.tsx | 21 | tools.wind | StringLiteral | bg-[#EFFAF3] text-[#14532D] |
| frontend/src/components/calculator/WindPanel.tsx | 25 | tools.wind | StringLiteral | home |
| frontend/src/components/calculator/WindPanel.tsx | 26 | tools.wind | StringLiteral | bill |
| frontend/src/components/calculator/WindPanel.tsx | 39 | tools.wind | StringLiteral | home |
| frontend/src/components/calculator/WindPanel.tsx | 43 | tools.wind | StringLiteral | wind |
| frontend/src/components/calculator/WindPanel.tsx | 46 | tools.wind | TemplateMiddle | ?text= |
| frontend/src/components/calculator/WindPanel.tsx | 47 | tools.wind | TemplateHead | Hi Solvix, I'd like a wind site assessment. |
| frontend/src/components/calculator/WindPanel.tsx | 48 | tools.wind | StringLiteral | home |
| frontend/src/components/calculator/WindPanel.tsx | 48 | tools.wind | StringLiteral | Residential |
| frontend/src/components/calculator/WindPanel.tsx | 48 | tools.wind | StringLiteral | Commercial/Industrial |
| frontend/src/components/calculator/WindPanel.tsx | 49 | tools.wind | TemplateMiddle | , |
| frontend/src/components/calculator/WindPanel.tsx | 49 | tools.wind | StringLiteral | bill |
| frontend/src/components/calculator/WindPanel.tsx | 49 | tools.wind | TemplateHead | monthly bill about |
| frontend/src/components/calculator/WindPanel.tsx | 49 | tools.wind | TemplateHead | turbine |
| frontend/src/components/calculator/WindPanel.tsx | 49 | tools.wind | TemplateMiddle | , wind speed about |
| frontend/src/components/calculator/WindPanel.tsx | 49 | tools.wind | TemplateMiddle | m/s. Calculator suggests |
| frontend/src/components/calculator/WindPanel.tsx | 49 | tools.wind | LastTemplateToken | . |
| frontend/src/components/calculator/WindPanel.tsx | 53 | tools.wind | StringLiteral | grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] |
| frontend/src/components/calculator/WindPanel.tsx | 56 | tools.wind | StringLiteral | Property type |
| frontend/src/components/calculator/WindPanel.tsx | 60 | tools.wind | StringLiteral | home |
| frontend/src/components/calculator/WindPanel.tsx | 60 | tools.wind | StringLiteral | Residential |
| frontend/src/components/calculator/WindPanel.tsx | 61 | tools.wind | StringLiteral | biz |
| frontend/src/components/calculator/WindPanel.tsx | 61 | tools.wind | StringLiteral | Commercial / Industrial |
| frontend/src/components/calculator/WindPanel.tsx | 66 | tools.wind | StringLiteral | Calculate by |
| frontend/src/components/calculator/WindPanel.tsx | 70 | tools.wind | StringLiteral | bill |
| frontend/src/components/calculator/WindPanel.tsx | 70 | tools.wind | StringLiteral | Monthly bill |
| frontend/src/components/calculator/WindPanel.tsx | 71 | tools.wind | StringLiteral | size |
| frontend/src/components/calculator/WindPanel.tsx | 71 | tools.wind | StringLiteral | Turbine size |
| frontend/src/components/calculator/WindPanel.tsx | 75 | tools.wind | StringLiteral | bill |
| frontend/src/components/calculator/WindPanel.tsx | 77 | tools.wind | StringLiteral | wind-bill |
| frontend/src/components/calculator/WindPanel.tsx | 78 | tools.wind | StringLiteral | Average monthly electricity bill |
| frontend/src/components/calculator/WindPanel.tsx | 87 | tools.wind | StringLiteral | mb-6.5 flex flex-col gap-2.5 |
| frontend/src/components/calculator/WindPanel.tsx | 88 | tools.wind | StringLiteral | wind-size |
| frontend/src/components/calculator/WindPanel.tsx | 88 | tools.wind | StringLiteral | font-display text-[15px] font-semibold text-ink |
| frontend/src/components/calculator/WindPanel.tsx | 89 | tools.wind | JsxText | Turbine size |
| frontend/src/components/calculator/WindPanel.tsx | 92 | tools.wind | StringLiteral | wind-size |
| frontend/src/components/calculator/WindPanel.tsx | 92 | tools.wind | StringLiteral | w-full |
| frontend/src/components/calculator/WindPanel.tsx | 99 | tools.wind | StringLiteral | wind-speed |
| frontend/src/components/calculator/WindPanel.tsx | 100 | tools.wind | StringLiteral | Average wind speed at hub height |
| frontend/src/components/calculator/WindPanel.tsx | 105 | tools.wind | LastTemplateToken | m/s |
| frontend/src/components/calculator/WindPanel.tsx | 107 | tools.wind | StringLiteral | Most of Chhattisgarh: about 3.5–4.5 m/s at 20 m. Open hilltops and coasts: 6 m/s and above. We measure your site before final design. |
| frontend/src/components/calculator/WindPanel.tsx | 111 | tools.wind | StringLiteral | wind-tariff |
| frontend/src/components/calculator/WindPanel.tsx | 112 | tools.wind | StringLiteral | Electricity tariff per unit |
| frontend/src/components/calculator/WindPanel.tsx | 117 | tools.wind | TemplateHead | ₹ |
| frontend/src/components/calculator/WindPanel.tsx | 121 | tools.wind | StringLiteral | mb-6.5 flex cursor-pointer items-center gap-2.5 font-semibold |
| frontend/src/components/calculator/WindPanel.tsx | 125 | tools.wind | StringLiteral | Include recommended battery storage |
| frontend/src/components/calculator/WindPanel.tsx | 127 | tools.wind | JsxText | Include recommended battery storage (BESS) |
| frontend/src/components/calculator/WindPanel.tsx | 131 | tools.wind | StringLiteral | rounded-full px-6 py-6 text-[15px] |
| frontend/src/components/calculator/WindPanel.tsx | 132 | tools.wind | StringLiteral | _blank |
| frontend/src/components/calculator/WindPanel.tsx | 132 | tools.wind | StringLiteral | noopener noreferrer |
| frontend/src/components/calculator/WindPanel.tsx | 133 | tools.wind | JsxText | Book a wind site assessment |
| frontend/src/components/calculator/WindPanel.tsx | 138 | tools.wind | StringLiteral | p-0 |
| frontend/src/components/calculator/WindPanel.tsx | 141 | tools.wind | StringLiteral | highlight |
| frontend/src/components/calculator/WindPanel.tsx | 142 | tools.wind | StringLiteral | Units generated / month |
| frontend/src/components/calculator/WindPanel.tsx | 143 | tools.wind | StringLiteral | Estimated savings / month |
| frontend/src/components/calculator/WindPanel.tsx | 144 | tools.wind | StringLiteral | Estimated savings / year |
| frontend/src/components/calculator/WindPanel.tsx | 146 | tools.wind | StringLiteral | Capacity factor at your wind speed |
| frontend/src/components/calculator/WindPanel.tsx | 147 | tools.wind | StringLiteral | bess |
| frontend/src/components/calculator/WindPanel.tsx | 148 | tools.wind | StringLiteral | Solar needed for the same units |
| frontend/src/components/calculator/WindPanel.tsx | 148 | tools.wind | StringLiteral | bess |
| frontend/src/components/calculator/WindPanel.tsx | 153 | tools.wind | StringLiteral | mx-5.5 mt-4 rounded-lg px-4 py-3.5 text-[15px] font-medium |
| frontend/src/components/calculator/WindPanel.tsx | 160 | tools.wind | StringLiteral | px-5.5 py-4 text-[13px] text-sub |
| frontend/src/components/calculator/WindPanel.tsx | 161 | tools.wind | JsxText | Estimate uses a standard wind-speed distribution and typical small-turbine efficiency, ↵           with output capped at rated power. Real output depends on height, obstacles and ↵           turbulence, so we confirm with an on-site wind measurement. |
| frontend/src/components/calculator/WindPanel.tsx | 165 | tools.wind | StringLiteral | p-8 text-sub |
| frontend/src/components/calculator/WindPanel.tsx | 165 | tools.wind | JsxText | Choose your inputs, then submit to view your wind estimate. Each submission uses 5 credits. |
| frontend/src/components/common/LazySection.tsx | 14 | site.lazySection | StringLiteral | 600px |
| frontend/src/components/common/LazySection.tsx | 31 | site.lazySection | StringLiteral | undefined |
| frontend/src/components/common/MoreLink.tsx | 24 | site.moreLink | StringLiteral | group inline-flex items-center gap-2.5 self-start border-b-[1.5px] pb-[3px] font-display text-[15px] font-semibold no-underline transition-colors |
| frontend/src/components/common/MoreLink.tsx | 26 | site.moreLink | StringLiteral | border-amber-ink text-amber-ink hover:border-white hover:text-white |
| frontend/src/components/common/MoreLink.tsx | 27 | site.moreLink | StringLiteral | border-ink text-ink hover:border-blue hover:text-blue |
| frontend/src/components/common/MoreLink.tsx | 34 | site.moreLink | StringLiteral | size-4 transition-transform duration-200 group-hover:translate-x-1 |
| frontend/src/components/common/MoreLink.tsx | 35 | site.moreLink | StringLiteral | true |
| frontend/src/components/common/Picture.tsx | 24 | site.picture | StringLiteral | lazy |
| frontend/src/components/common/Picture.tsx | 28 | site.picture | TemplateHead | /assets/web/ |
| frontend/src/components/common/Picture.tsx | 32 | site.picture | LastTemplateToken | .avif |
| frontend/src/components/common/Picture.tsx | 32 | site.picture | StringLiteral | image/avif |
| frontend/src/components/common/Picture.tsx | 33 | site.picture | LastTemplateToken | .webp |
| frontend/src/components/common/Picture.tsx | 33 | site.picture | StringLiteral | image/webp |
| frontend/src/components/common/Picture.tsx | 35 | site.picture | LastTemplateToken | .jpg |
| frontend/src/components/common/Picture.tsx | 37 | site.picture | StringLiteral | eager |
| frontend/src/components/common/Picture.tsx | 38 | site.picture | StringLiteral | sync |
| frontend/src/components/common/Picture.tsx | 38 | site.picture | StringLiteral | async |
| frontend/src/components/common/Picture.tsx | 39 | site.picture | StringLiteral | high |
| frontend/src/components/common/Picture.tsx | 40 | site.picture | StringLiteral | size-full object-cover |
| frontend/src/components/common/Reveal.tsx | 28 | site.reveal | StringLiteral | div |
| frontend/src/components/common/Reveal.tsx | 47 | site.reveal | StringLiteral | power3.out |
| frontend/src/components/common/Reveal.tsx | 51 | site.reveal | StringLiteral | top 85% |
| frontend/src/components/common/Section.tsx | 7 | site.section | StringLiteral | bg-paper |
| frontend/src/components/common/Section.tsx | 8 | site.section | StringLiteral | bg-soft |
| frontend/src/components/common/Section.tsx | 9 | site.section | StringLiteral | bg-ink text-[#C9D5E6] |
| frontend/src/components/common/Section.tsx | 19 | site.section | StringLiteral | paper |
| frontend/src/components/common/Section.tsx | 31 | site.section | StringLiteral | section-y scroll-mt-[76px] |
| frontend/src/components/common/Section.tsx | 33 | site.section | StringLiteral | wrap |
| frontend/src/components/common/SectionHeading.tsx | 39 | site.sectionHeading | StringLiteral | mb-12 flex flex-wrap items-end justify-between gap-6 |
| frontend/src/components/common/SectionHeading.tsx | 47 | site.sectionHeading | StringLiteral | mb-3.5 font-display text-[13px] font-semibold tracking-[0.16em] uppercase |
| frontend/src/components/common/SectionHeading.tsx | 48 | site.sectionHeading | StringLiteral | text-amber-ink |
| frontend/src/components/common/SectionHeading.tsx | 48 | site.sectionHeading | StringLiteral | text-sub |
| frontend/src/components/common/SectionHeading.tsx | 55 | site.sectionHeading | StringLiteral | text-[clamp(32px,4vw,52px)] leading-[1.12] font-light tracking-[-0.01em] |
| frontend/src/components/common/SectionHeading.tsx | 56 | site.sectionHeading | StringLiteral | text-white |
| frontend/src/components/common/SectionHeading.tsx | 56 | site.sectionHeading | StringLiteral | text-ink |
| frontend/src/components/common/SectionHeading.tsx | 60 | site.sectionHeading | StringLiteral | font-semibold |
| frontend/src/components/common/SectionHeading.tsx | 63 | site.sectionHeading | StringLiteral | mt-5 h-[3px] w-14 rounded-sm bg-brand-gradient |
| frontend/src/components/common/SectionHeading.tsx | 69 | site.sectionHeading | StringLiteral | max-w-[44ch] text-lg |
| frontend/src/components/common/SectionHeading.tsx | 70 | site.sectionHeading | StringLiteral | text-[#B5C3D8] |
| frontend/src/components/common/SectionHeading.tsx | 70 | site.sectionHeading | StringLiteral | text-sub |
| frontend/src/components/forms/FormControls.tsx | 1 | site.formControls | StringLiteral | use client |
| frontend/src/components/forms/FormControls.tsx | 20 | site.formControls | StringLiteral | h-12 w-full min-w-0 rounded-lg border-[1.5px] border-line bg-white px-3.5 py-3 text-base font-medium text-body shadow-none focus-visible:border-blue focus-visible:ring-blue/20 md:text-base |
| frontend/src/components/forms/FormControls.tsx | 36 | site.formControls | StringLiteral | m-0 min-w-0 border-0 p-0 |
| frontend/src/components/forms/FormControls.tsx | 82 | site.formControls | StringLiteral | max-w-full data-[size=default]:h-12 *:data-[slot=select-value]:block *:data-[slot=select-value]:min-w-0 *:data-[slot=select-value]:flex-1 *:data-[slot=select-value]:truncate *:data-[slot=select-value]:text-left |
| frontend/src/components/forms/FormControls.tsx | 88 | site.formControls | StringLiteral | popper |
| frontend/src/components/forms/FormControls.tsx | 89 | site.formControls | StringLiteral | start |
| frontend/src/components/forms/FormControls.tsx | 90 | site.formControls | StringLiteral | w-[var(--radix-select-trigger-width)] max-w-[calc(100vw-2rem)] |
| frontend/src/components/forms/FormControls.tsx | 93 | site.formControls | StringLiteral | py-2.5 text-sm whitespace-normal |
| frontend/src/components/forms/FormControls.tsx | 122 | site.formControls | StringLiteral | hidden |
| frontend/src/components/forms/FormControls.tsx | 124 | site.formControls | StringLiteral | yyyy-MM-dd |
| frontend/src/components/forms/FormControls.tsx | 131 | site.formControls | StringLiteral | button |
| frontend/src/components/forms/FormControls.tsx | 132 | site.formControls | StringLiteral | outline |
| frontend/src/components/forms/FormControls.tsx | 137 | site.formControls | StringLiteral | justify-between text-left font-normal data-[empty=true]:text-muted-foreground |
| frontend/src/components/forms/FormControls.tsx | 140 | site.formControls | StringLiteral | PPP |
| frontend/src/components/forms/FormControls.tsx | 140 | site.formControls | JsxText | Pick a date |
| frontend/src/components/forms/FormControls.tsx | 141 | site.formControls | StringLiteral | size-4 shrink-0 text-sub |
| frontend/src/components/forms/FormControls.tsx | 141 | site.formControls | StringLiteral | true |
| frontend/src/components/forms/FormControls.tsx | 145 | site.formControls | StringLiteral | w-auto max-w-[calc(100vw-2rem)] p-0 |
| frontend/src/components/forms/FormControls.tsx | 146 | site.formControls | StringLiteral | start |
| frontend/src/components/forms/FormControls.tsx | 147 | site.formControls | StringLiteral | Choose preferred date |
| frontend/src/components/forms/FormControls.tsx | 150 | site.formControls | StringLiteral | single |
| frontend/src/components/forms/FormControls.tsx | 159 | site.formControls | StringLiteral | flex items-center justify-between border-t px-3 py-2 |
| frontend/src/components/forms/FormControls.tsx | 160 | site.formControls | StringLiteral | text-xs text-sub |
| frontend/src/components/forms/FormControls.tsx | 160 | site.formControls | JsxText | Optional date |
| frontend/src/components/forms/FormControls.tsx | 162 | site.formControls | StringLiteral | button |
| frontend/src/components/forms/FormControls.tsx | 163 | site.formControls | StringLiteral | ghost |
| frontend/src/components/forms/FormControls.tsx | 164 | site.formControls | StringLiteral | sm |
| frontend/src/components/forms/FormControls.tsx | 171 | site.formControls | JsxText | Clear date |
| frontend/src/components/layout/AskSolvix.tsx | 23 | site.assistant | StringLiteral | bot |
| frontend/src/components/layout/AskSolvix.tsx | 31 | site.assistant | StringLiteral | Escape |
| frontend/src/components/layout/AskSolvix.tsx | 33 | site.assistant | StringLiteral | keydown |
| frontend/src/components/layout/AskSolvix.tsx | 34 | site.assistant | StringLiteral | keydown |
| frontend/src/components/layout/AskSolvix.tsx | 46 | site.assistant | StringLiteral | user |
| frontend/src/components/layout/AskSolvix.tsx | 52 | site.assistant | StringLiteral | bot |
| frontend/src/components/layout/AskSolvix.tsx | 66 | site.assistant | StringLiteral | _blank |
| frontend/src/components/layout/AskSolvix.tsx | 67 | site.assistant | StringLiteral | noopener noreferrer |
| frontend/src/components/layout/AskSolvix.tsx | 68 | site.assistant | StringLiteral | Chat on WhatsApp |
| frontend/src/components/layout/AskSolvix.tsx | 69 | site.assistant | StringLiteral | fixed right-5 bottom-5 z-40 grid size-14 place-items-center rounded-full bg-[#25D366] shadow-[0_10px_28px_rgba(10,27,51,0.28)] transition-transform hover:scale-105 |
| frontend/src/components/layout/AskSolvix.tsx | 71 | site.assistant | StringLiteral | calc(20px + env(safe-area-inset-right, 0px)) |
| frontend/src/components/layout/AskSolvix.tsx | 72 | site.assistant | StringLiteral | calc(20px + env(safe-area-inset-bottom, 0px)) |
| frontend/src/components/layout/AskSolvix.tsx | 75 | site.assistant | StringLiteral | 28 |
| frontend/src/components/layout/AskSolvix.tsx | 75 | site.assistant | StringLiteral | 28 |
| frontend/src/components/layout/AskSolvix.tsx | 75 | site.assistant | StringLiteral | 0 0 24 24 |
| frontend/src/components/layout/AskSolvix.tsx | 75 | site.assistant | StringLiteral | #fff |
| frontend/src/components/layout/AskSolvix.tsx | 75 | site.assistant | StringLiteral | true |
| frontend/src/components/layout/AskSolvix.tsx | 76 | site.assistant | StringLiteral | M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.7a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z |
| frontend/src/components/layout/AskSolvix.tsx | 83 | site.assistant | StringLiteral | button |
| frontend/src/components/layout/AskSolvix.tsx | 86 | site.assistant | StringLiteral | ask-solvix |
| frontend/src/components/layout/AskSolvix.tsx | 87 | site.assistant | StringLiteral | fixed z-45 flex cursor-pointer items-center gap-2.5 rounded-full bg-ink py-3 pr-4.5 pl-3.5 font-display text-[15px] font-semibold text-white shadow-[0_12px_30px_rgba(10,27,51,0.3)] |
| frontend/src/components/layout/AskSolvix.tsx | 89 | site.assistant | StringLiteral | calc(20px + env(safe-area-inset-right, 0px)) |
| frontend/src/components/layout/AskSolvix.tsx | 90 | site.assistant | StringLiteral | calc(88px + env(safe-area-inset-bottom, 0px)) |
| frontend/src/components/layout/AskSolvix.tsx | 93 | site.assistant | StringLiteral | grid size-7.5 place-items-center rounded-full bg-brand-gradient |
| frontend/src/components/layout/AskSolvix.tsx | 94 | site.assistant | StringLiteral | size-4 |
| frontend/src/components/layout/AskSolvix.tsx | 94 | site.assistant | StringLiteral | true |
| frontend/src/components/layout/AskSolvix.tsx | 96 | site.assistant | JsxText | Ask Solvix |
| frontend/src/components/layout/AskSolvix.tsx | 103 | site.assistant | StringLiteral | ask-solvix |
| frontend/src/components/layout/AskSolvix.tsx | 104 | site.assistant | StringLiteral | dialog |
| frontend/src/components/layout/AskSolvix.tsx | 105 | site.assistant | StringLiteral | Ask Solvix assistant |
| frontend/src/components/layout/AskSolvix.tsx | 106 | site.assistant | StringLiteral | fixed z-46 flex w-[min(380px,calc(100vw-32px))] flex-col overflow-hidden rounded-2xl bg-white shadow-[0_24px_60px_rgba(10,27,51,0.28)] |
| frontend/src/components/layout/AskSolvix.tsx | 108 | site.assistant | StringLiteral | calc(20px + env(safe-area-inset-right, 0px)) |
| frontend/src/components/layout/AskSolvix.tsx | 109 | site.assistant | StringLiteral | calc(88px + env(safe-area-inset-bottom, 0px)) |
| frontend/src/components/layout/AskSolvix.tsx | 110 | site.assistant | StringLiteral | min(490px, calc(100vh - 140px)) |
| frontend/src/components/layout/AskSolvix.tsx | 113 | site.assistant | StringLiteral | flex items-center gap-3 bg-ink px-4.5 py-4 text-white |
| frontend/src/components/layout/AskSolvix.tsx | 114 | site.assistant | StringLiteral | grid size-9 place-items-center rounded-full bg-brand-gradient |
| frontend/src/components/layout/AskSolvix.tsx | 116 | site.assistant | StringLiteral | /assets/logo.png |
| frontend/src/components/layout/AskSolvix.tsx | 118 | site.assistant | StringLiteral | size-6.5 rounded-full bg-white object-contain |
| frontend/src/components/layout/AskSolvix.tsx | 122 | site.assistant | StringLiteral | block font-display text-base |
| frontend/src/components/layout/AskSolvix.tsx | 122 | site.assistant | JsxText | Ask Solvix |
| frontend/src/components/layout/AskSolvix.tsx | 123 | site.assistant | StringLiteral | text-[12.5px] text-[#B5C3D8] |
| frontend/src/components/layout/AskSolvix.tsx | 124 | site.assistant | JsxText | Instant answers · Team on WhatsApp |
| frontend/src/components/layout/AskSolvix.tsx | 128 | site.assistant | StringLiteral | button |
| frontend/src/components/layout/AskSolvix.tsx | 130 | site.assistant | StringLiteral | Close assistant |
| frontend/src/components/layout/AskSolvix.tsx | 131 | site.assistant | StringLiteral | ml-auto grid size-9 cursor-pointer place-items-center rounded-full text-white transition-colors hover:bg-white/10 |
| frontend/src/components/layout/AskSolvix.tsx | 133 | site.assistant | StringLiteral | size-4.5 |
| frontend/src/components/layout/AskSolvix.tsx | 133 | site.assistant | StringLiteral | true |
| frontend/src/components/layout/AskSolvix.tsx | 139 | site.assistant | StringLiteral | flex flex-1 flex-col gap-2.5 overflow-auto bg-[#F5F8FC] p-4 |
| frontend/src/components/layout/AskSolvix.tsx | 140 | site.assistant | StringLiteral | polite |
| frontend/src/components/layout/AskSolvix.tsx | 146 | site.assistant | StringLiteral | max-w-[88%] rounded-xl px-3.5 py-2.5 text-[14.5px] leading-[1.5] |
| frontend/src/components/layout/AskSolvix.tsx | 147 | site.assistant | StringLiteral | bot |
| frontend/src/components/layout/AskSolvix.tsx | 148 | site.assistant | StringLiteral | self-start rounded-bl-sm border border-line bg-white |
| frontend/src/components/layout/AskSolvix.tsx | 149 | site.assistant | StringLiteral | self-end rounded-br-sm bg-blue text-white |
| frontend/src/components/layout/AskSolvix.tsx | 152 | site.assistant | StringLiteral | font-semibold |
| frontend/src/components/layout/AskSolvix.tsx | 160 | site.assistant | StringLiteral | _blank |
| frontend/src/components/layout/AskSolvix.tsx | 160 | site.assistant | StringLiteral | noopener noreferrer |
| frontend/src/components/layout/AskSolvix.tsx | 162 | site.assistant | StringLiteral | font-semibold |
| frontend/src/components/layout/AskSolvix.tsx | 164 | site.assistant | JsxText | → |
| frontend/src/components/layout/AskSolvix.tsx | 172 | site.assistant | StringLiteral | flex flex-wrap gap-1.5 border-t border-line bg-white px-3 pt-2.5 |
| frontend/src/components/layout/AskSolvix.tsx | 176 | site.assistant | StringLiteral | button |
| frontend/src/components/layout/AskSolvix.tsx | 178 | site.assistant | StringLiteral | cursor-pointer rounded-full border-[1.5px] border-line bg-white px-3 py-1.5 font-display text-[13px] font-semibold text-ink transition-colors hover:border-blue hover:text-blue |
| frontend/src/components/layout/AskSolvix.tsx | 185 | site.assistant | StringLiteral | flex gap-2 bg-white px-3 pt-2.5 pb-3 |
| frontend/src/components/layout/AskSolvix.tsx | 186 | site.assistant | StringLiteral | ask-input |
| frontend/src/components/layout/AskSolvix.tsx | 186 | site.assistant | StringLiteral | sr-only |
| frontend/src/components/layout/AskSolvix.tsx | 187 | site.assistant | JsxText | Ask a question |
| frontend/src/components/layout/AskSolvix.tsx | 191 | site.assistant | StringLiteral | ask-input |
| frontend/src/components/layout/AskSolvix.tsx | 194 | site.assistant | StringLiteral | Ask about subsidy, battery, cost… |
| frontend/src/components/layout/AskSolvix.tsx | 195 | site.assistant | StringLiteral | off |
| frontend/src/components/layout/AskSolvix.tsx | 196 | site.assistant | StringLiteral | min-w-0 flex-1 rounded-full border-[1.5px] border-line px-4 py-2.5 text-[15px] font-medium focus:border-blue focus:outline-none |
| frontend/src/components/layout/AskSolvix.tsx | 199 | site.assistant | StringLiteral | submit |
| frontend/src/components/layout/AskSolvix.tsx | 200 | site.assistant | StringLiteral | Send |
| frontend/src/components/layout/AskSolvix.tsx | 201 | site.assistant | StringLiteral | grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-blue text-white transition-colors hover:bg-blue-dark |
| frontend/src/components/layout/AskSolvix.tsx | 203 | site.assistant | StringLiteral | size-4.5 |
| frontend/src/components/layout/AskSolvix.tsx | 203 | site.assistant | StringLiteral | true |
| frontend/src/components/layout/Footer.tsx | 13 | footer.content | StringLiteral | Explore |
| frontend/src/components/layout/Footer.tsx | 15 | footer.content | StringLiteral | Our businesses |
| frontend/src/components/layout/Footer.tsx | 15 | footer.content | StringLiteral | #businesses |
| frontend/src/components/layout/Footer.tsx | 16 | footer.content | StringLiteral | Services |
| frontend/src/components/layout/Footer.tsx | 16 | footer.content | StringLiteral | #services |
| frontend/src/components/layout/Footer.tsx | 17 | footer.content | StringLiteral | Engineering tools |
| frontend/src/components/layout/Footer.tsx | 17 | footer.content | StringLiteral | /tools |
| frontend/src/components/layout/Footer.tsx | 21 | footer.content | StringLiteral | Company |
| frontend/src/components/layout/Footer.tsx | 23 | footer.content | StringLiteral | About Us |
| frontend/src/components/layout/Footer.tsx | 23 | footer.content | StringLiteral | #about |
| frontend/src/components/layout/Footer.tsx | 24 | footer.content | StringLiteral | Pricing & upgrade |
| frontend/src/components/layout/Footer.tsx | 24 | footer.content | StringLiteral | #pricing |
| frontend/src/components/layout/Footer.tsx | 25 | footer.content | StringLiteral | Contact |
| frontend/src/components/layout/Footer.tsx | 25 | footer.content | StringLiteral | /contact |
| frontend/src/components/layout/Footer.tsx | 38 | footer.content | StringLiteral | #pricing |
| frontend/src/components/layout/Footer.tsx | 44 | footer.content | StringLiteral | (prefers-reduced-motion: no-preference) |
| frontend/src/components/layout/Footer.tsx | 45 | footer.content | StringLiteral | [data-footer-reveal] |
| frontend/src/components/layout/Footer.tsx | 46 | footer.content | StringLiteral | power2.out |
| frontend/src/components/layout/Footer.tsx | 47 | footer.content | StringLiteral | top 85% |
| frontend/src/components/layout/Footer.tsx | 50 | footer.content | StringLiteral | top bottom |
| frontend/src/components/layout/Footer.tsx | 50 | footer.content | StringLiteral | bottom bottom |
| frontend/src/components/layout/Footer.tsx | 52 | footer.content | StringLiteral | [data-footer-glow] |
| frontend/src/components/layout/Footer.tsx | 53 | footer.content | StringLiteral | none |
| frontend/src/components/layout/Footer.tsx | 55 | footer.content | StringLiteral | [data-footer-wordmark] |
| frontend/src/components/layout/Footer.tsx | 56 | footer.content | StringLiteral | none |
| frontend/src/components/layout/Footer.tsx | 63 | footer.content | StringLiteral | footer |
| frontend/src/components/layout/Footer.tsx | 63 | footer.content | StringLiteral | Solvix Group footer |
| frontend/src/components/layout/Footer.tsx | 63 | footer.content | StringLiteral | relative isolate overflow-hidden bg-[#061424] pt-8 text-[14.5px] text-[#ACB9CB] sm:pt-10 |
| frontend/src/components/layout/Footer.tsx | 64 | footer.content | StringLiteral | wrap relative z-10 |
| frontend/src/components/layout/Footer.tsx | 65 | footer.content | StringLiteral | grid grid-cols-2 gap-x-7 gap-y-8 sm:gap-x-14 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,0.7fr)_minmax(0,0.7fr)] |
| frontend/src/components/layout/Footer.tsx | 66 | footer.content | StringLiteral | col-span-2 min-w-0 lg:col-span-1 lg:pr-12 |
| frontend/src/components/layout/Footer.tsx | 67 | footer.content | StringLiteral | max-w-[16ch] font-display text-[clamp(32px,3vw,46px)] leading-[1.06] font-semibold tracking-[-0.035em] text-[#FFF6EC] |
| frontend/src/components/layout/Footer.tsx | 67 | footer.content | JsxText | Good energy. |
| frontend/src/components/layout/Footer.tsx | 67 | footer.content | JsxText | Great things ahead. |
| frontend/src/components/layout/Footer.tsx | 68 | footer.content | StringLiteral | mt-3 max-w-[43ch] leading-relaxed |
| frontend/src/components/layout/Footer.tsx | 68 | footer.content | JsxText | Solar, storage &amp; electrical engineering. |
| frontend/src/components/layout/Footer.tsx | 69 | footer.content | StringLiteral | mt-4 h-auto max-w-full justify-between gap-4 rounded-xl bg-[#FFF4E5] px-4 py-3 text-[#0A1B33] shadow-none hover:bg-white sm:px-5 |
| frontend/src/components/layout/Footer.tsx | 70 | footer.content | TemplateHead | mailto: |
| frontend/src/components/layout/Footer.tsx | 70 | footer.content | StringLiteral | size-4 shrink-0 |
| frontend/src/components/layout/Footer.tsx | 70 | footer.content | StringLiteral | true |
| frontend/src/components/layout/Footer.tsx | 70 | footer.content | StringLiteral | min-w-0 truncate |
| frontend/src/components/layout/Footer.tsx | 70 | footer.content | StringLiteral | size-4 shrink-0 |
| frontend/src/components/layout/Footer.tsx | 70 | footer.content | StringLiteral | true |
| frontend/src/components/layout/Footer.tsx | 72 | footer.content | StringLiteral | mt-4 max-w-[42ch] space-y-2 text-sm leading-relaxed not-italic |
| frontend/src/components/layout/Footer.tsx | 72 | footer.content | StringLiteral | Reach us |
| frontend/src/components/layout/Footer.tsx | 73 | footer.content | StringLiteral | flex flex-wrap gap-x-5 gap-y-2 |
| frontend/src/components/layout/Footer.tsx | 74 | footer.content | TemplateHead | tel: |
| frontend/src/components/layout/Footer.tsx | 74 | footer.content | StringLiteral | text-[#D6DFEA] no-underline underline-offset-4 hover:text-white hover:underline |
| frontend/src/components/layout/Footer.tsx | 75 | footer.content | StringLiteral | _blank |
| frontend/src/components/layout/Footer.tsx | 75 | footer.content | StringLiteral | noopener noreferrer |
| frontend/src/components/layout/Footer.tsx | 75 | footer.content | StringLiteral | text-[#D6DFEA] no-underline underline-offset-4 hover:text-white hover:underline |
| frontend/src/components/layout/Footer.tsx | 75 | footer.content | StringLiteral | text-xs text-[#ACB9CB] |
| frontend/src/components/layout/Footer.tsx | 75 | footer.content | JsxText | WhatsApp |
| frontend/src/components/layout/Footer.tsx | 77 | footer.content | StringLiteral | flex items-start gap-2 |
| frontend/src/components/layout/Footer.tsx | 77 | footer.content | StringLiteral | mt-1 size-4 shrink-0 text-[#DCA96B] |
| frontend/src/components/layout/Footer.tsx | 77 | footer.content | StringLiteral | true |
| frontend/src/components/layout/Footer.tsx | 77 | footer.content | JsxText | , |
| frontend/src/components/layout/Footer.tsx | 82 | footer.content | TemplateHead | Footer |
| frontend/src/components/layout/Footer.tsx | 83 | footer.content | StringLiteral | mb-3 font-display text-base font-semibold text-[#FFF6EC] |
| frontend/src/components/layout/Footer.tsx | 84 | footer.content | StringLiteral | space-y-1 |
| frontend/src/components/layout/Footer.tsx | 85 | footer.content | StringLiteral | inline-flex min-h-11 items-center text-[#ACB9CB] no-underline underline-offset-4 transition-colors hover:text-[#FFF6EC] hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFD29A] sm:min-h-10 |
| frontend/src/components/layout/Footer.tsx | 90 | footer.content | StringLiteral | mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-white/15 pt-4 text-xs leading-relaxed sm:text-sm |
| frontend/src/components/layout/Footer.tsx | 91 | footer.content | JsxText | © |
| frontend/src/components/layout/Footer.tsx | 91 | footer.content | JsxText | Solvix Group. All rights reserved. |
| frontend/src/components/layout/Footer.tsx | 91 | footer.content | StringLiteral | mt-1 block text-[#8E9DB2] |
| frontend/src/components/layout/Footer.tsx | 91 | footer.content | JsxText | Solar EPC &amp; technical consultants. Made in India. |
| frontend/src/components/layout/Footer.tsx | 92 | footer.content | StringLiteral | ghost |
| frontend/src/components/layout/Footer.tsx | 92 | footer.content | StringLiteral | gap-2 rounded-full text-[#FFF6EC] hover:bg-white/10 hover:text-white |
| frontend/src/components/layout/Footer.tsx | 92 | footer.content | StringLiteral | #top |
| frontend/src/components/layout/Footer.tsx | 92 | footer.content | JsxText | Back to top |
| frontend/src/components/layout/Footer.tsx | 92 | footer.content | StringLiteral | size-4 |
| frontend/src/components/layout/Footer.tsx | 92 | footer.content | StringLiteral | true |
| frontend/src/components/layout/Footer.tsx | 96 | footer.content | StringLiteral | relative mt-5 flex min-h-[100px] flex-col justify-end sm:min-h-0 |
| frontend/src/components/layout/Footer.tsx | 97 | footer.content | StringLiteral | true |
| frontend/src/components/layout/Footer.tsx | 97 | footer.content | StringLiteral | pointer-events-none absolute inset-x-[-25%] bottom-[-48%] h-[270%] origin-bottom blur-[32px] [background:radial-gradient(ellipse_at_50%_100%,#FFE0A0_0%,#F2A007_25%,#E65C0B_43%,rgba(230,92,11,0.16)_62%,transparent_78%)] |
| frontend/src/components/layout/Footer.tsx | 98 | footer.content | StringLiteral | wrap relative w-full |
| frontend/src/components/layout/Footer.tsx | 99 | footer.content | StringLiteral | #top |
| frontend/src/components/layout/Footer.tsx | 99 | footer.content | StringLiteral | Solvix Group — back to top |
| frontend/src/components/layout/Footer.tsx | 99 | footer.content | StringLiteral | mx-auto block aspect-[1200/210] w-[90%] overflow-hidden rounded-xl outline-offset-4 focus-visible:outline-2 focus-visible:outline-[#FFF6EC] |
| frontend/src/components/layout/Footer.tsx | 100 | footer.content | StringLiteral | true |
| frontend/src/components/layout/Footer.tsx | 100 | footer.content | StringLiteral | 0 0 1200 250 |
| frontend/src/components/layout/Footer.tsx | 100 | footer.content | StringLiteral | block w-full overflow-visible |
| frontend/src/components/layout/Footer.tsx | 101 | footer.content | StringLiteral | 600 |
| frontend/src/components/layout/Footer.tsx | 101 | footer.content | StringLiteral | 240 |
| frontend/src/components/layout/Footer.tsx | 101 | footer.content | StringLiteral | middle |
| frontend/src/components/layout/Footer.tsx | 101 | footer.content | StringLiteral | 1180 |
| frontend/src/components/layout/Footer.tsx | 101 | footer.content | StringLiteral | spacingAndGlyphs |
| frontend/src/components/layout/Footer.tsx | 101 | footer.content | StringLiteral | fill-[#FFF6EC] font-display text-[300px] font-extrabold tracking-[-18px] |
| frontend/src/components/layout/Footer.tsx | 101 | footer.content | JsxText | SOLVIX |
| frontend/src/components/layout/Header.tsx | 25 | navigation.labels | StringLiteral | relative after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:origin-left after:scale-x-0 after:bg-brand-gradient after:transition-transform after:duration-250 hover:after:scale-x-100 |
| frontend/src/components/layout/Header.tsx | 43 | navigation.labels | StringLiteral | Escape |
| frontend/src/components/layout/Header.tsx | 49 | navigation.labels | StringLiteral | keydown |
| frontend/src/components/layout/Header.tsx | 50 | navigation.labels | StringLiteral | pointerdown |
| frontend/src/components/layout/Header.tsx | 52 | navigation.labels | StringLiteral | keydown |
| frontend/src/components/layout/Header.tsx | 53 | navigation.labels | StringLiteral | pointerdown |
| frontend/src/components/layout/Header.tsx | 70 | navigation.labels | StringLiteral | (prefers-reduced-motion: reduce) |
| frontend/src/components/layout/Header.tsx | 71 | navigation.labels | StringLiteral | (hover: hover) and (pointer: fine) |
| frontend/src/components/layout/Header.tsx | 77 | navigation.labels | StringLiteral | none |
| frontend/src/components/layout/Header.tsx | 79 | navigation.labels | StringLiteral | --hdr-lift |
| frontend/src/components/layout/Header.tsx | 82 | navigation.labels | StringLiteral | top top |
| frontend/src/components/layout/Header.tsx | 83 | navigation.labels | StringLiteral | +=140 |
| frontend/src/components/layout/Header.tsx | 88 | navigation.labels | StringLiteral | [data-header-progress] |
| frontend/src/components/layout/Header.tsx | 95 | navigation.labels | StringLiteral | none |
| frontend/src/components/layout/Header.tsx | 98 | navigation.labels | StringLiteral | top top |
| frontend/src/components/layout/Header.tsx | 99 | navigation.labels | StringLiteral | bottom bottom |
| frontend/src/components/layout/Header.tsx | 110 | navigation.labels | StringLiteral | [data-header-item] |
| frontend/src/components/layout/Header.tsx | 114 | navigation.labels | StringLiteral | 50% 100% |
| frontend/src/components/layout/Header.tsx | 117 | navigation.labels | StringLiteral | power3.out |
| frontend/src/components/layout/Header.tsx | 119 | navigation.labels | StringLiteral | transform,opacity |
| frontend/src/components/layout/Header.tsx | 126 | navigation.labels | StringLiteral | [data-header-brand] |
| frontend/src/components/layout/Header.tsx | 128 | navigation.labels | StringLiteral | rotationY |
| frontend/src/components/layout/Header.tsx | 130 | navigation.labels | StringLiteral | power3.out |
| frontend/src/components/layout/Header.tsx | 132 | navigation.labels | StringLiteral | rotationX |
| frontend/src/components/layout/Header.tsx | 134 | navigation.labels | StringLiteral | power3.out |
| frontend/src/components/layout/Header.tsx | 138 | navigation.labels | StringLiteral | 50% 50% |
| frontend/src/components/layout/Header.tsx | 152 | navigation.labels | StringLiteral | pointermove |
| frontend/src/components/layout/Header.tsx | 153 | navigation.labels | StringLiteral | pointerleave |
| frontend/src/components/layout/Header.tsx | 155 | navigation.labels | StringLiteral | pointermove |
| frontend/src/components/layout/Header.tsx | 156 | navigation.labels | StringLiteral | pointerleave |
| frontend/src/components/layout/Header.tsx | 169 | navigation.labels | StringLiteral | site-header |
| frontend/src/components/layout/Header.tsx | 170 | navigation.labels | StringLiteral | sticky top-0 z-50 border-b border-line |
| frontend/src/components/layout/Header.tsx | 175 | navigation.labels | StringLiteral | true |
| frontend/src/components/layout/Header.tsx | 176 | navigation.labels | StringLiteral | pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[2px] bg-brand-gradient |
| frontend/src/components/layout/Header.tsx | 181 | navigation.labels | StringLiteral | wrap flex h-[76px] items-stretch justify-between gap-2 sm:gap-5 |
| frontend/src/components/layout/Header.tsx | 185 | navigation.labels | StringLiteral | #top |
| frontend/src/components/layout/Header.tsx | 186 | navigation.labels | StringLiteral | Solvix Group home |
| frontend/src/components/layout/Header.tsx | 189 | navigation.labels | StringLiteral | flex items-center gap-3 self-center text-ink no-underline |
| frontend/src/components/layout/Header.tsx | 192 | navigation.labels | StringLiteral | /assets/logo/logo.png |
| frontend/src/components/layout/Header.tsx | 196 | navigation.labels | StringLiteral | logo-flicker h-[46px] w-full object-contain |
| frontend/src/components/layout/Header.tsx | 203 | navigation.labels | StringLiteral | hidden h-full items-stretch gap-1 xl:flex |
| frontend/src/components/layout/Header.tsx | 204 | navigation.labels | StringLiteral | Main |
| frontend/src/components/layout/Header.tsx | 209 | navigation.labels | StringLiteral | flex items-stretch |
| frontend/src/components/layout/Header.tsx | 211 | navigation.labels | StringLiteral | button |
| frontend/src/components/layout/Header.tsx | 213 | navigation.labels | TemplateHead | mega- |
| frontend/src/components/layout/Header.tsx | 218 | navigation.labels | StringLiteral | flex cursor-pointer items-center gap-1.5 px-3 font-display text-[15.5px] font-medium text-body |
| frontend/src/components/layout/Header.tsx | 220 | navigation.labels | StringLiteral | hover:text-ink |
| frontend/src/components/layout/Header.tsx | 221 | navigation.labels | StringLiteral | after:scale-x-100 |
| frontend/src/components/layout/Header.tsx | 227 | navigation.labels | StringLiteral | size-3 transition-transform duration-200 |
| frontend/src/components/layout/Header.tsx | 228 | navigation.labels | StringLiteral | rotate-180 |
| frontend/src/components/layout/Header.tsx | 231 | navigation.labels | StringLiteral | true |
| frontend/src/components/layout/Header.tsx | 245 | navigation.labels | StringLiteral | flex items-center px-3 font-display text-[15.5px] font-medium text-body no-underline hover:text-ink |
| frontend/src/components/layout/Header.tsx | 255 | navigation.labels | StringLiteral | flex items-center gap-2.5 |
| frontend/src/components/layout/Header.tsx | 260 | navigation.labels | StringLiteral | button |
| frontend/src/components/layout/Header.tsx | 261 | navigation.labels | StringLiteral | Open menu |
| frontend/src/components/layout/Header.tsx | 262 | navigation.labels | StringLiteral | grid size-[42px] cursor-pointer place-items-center rounded-full border border-line bg-white text-ink transition-colors hover:border-ink xl:hidden |
| frontend/src/components/layout/Header.tsx | 264 | navigation.labels | StringLiteral | size-[22px] |
| frontend/src/components/layout/Header.tsx | 264 | navigation.labels | StringLiteral | true |
| frontend/src/components/layout/Header.tsx | 268 | navigation.labels | StringLiteral | right |
| frontend/src/components/layout/Header.tsx | 269 | navigation.labels | StringLiteral | w-full max-w-sm overflow-y-auto |
| frontend/src/components/layout/Header.tsx | 271 | navigation.labels | StringLiteral | sr-only |
| frontend/src/components/layout/Header.tsx | 271 | navigation.labels | JsxText | Menu |
| frontend/src/components/layout/Header.tsx | 272 | navigation.labels | StringLiteral | flex items-center gap-3 border-b border-line px-6 pt-5 pb-5 |
| frontend/src/components/layout/Header.tsx | 274 | navigation.labels | StringLiteral | /assets/logo.png |
| frontend/src/components/layout/Header.tsx | 278 | navigation.labels | StringLiteral | h-10 w-[38px] object-contain |
| frontend/src/components/layout/Header.tsx | 281 | navigation.labels | StringLiteral | block font-display text-[17px] leading-[1.05] font-bold tracking-[0.14em] text-ink |
| frontend/src/components/layout/Header.tsx | 282 | navigation.labels | JsxText | SOLVIX |
| frontend/src/components/layout/Header.tsx | 284 | navigation.labels | StringLiteral | text-[10px] font-semibold tracking-[0.2em] text-sub |
| frontend/src/components/layout/Header.tsx | 285 | navigation.labels | JsxText | GROUP |
| frontend/src/components/layout/Header.tsx | 289 | navigation.labels | StringLiteral | grid px-6 pt-2 pb-10 |
| frontend/src/components/layout/Header.tsx | 289 | navigation.labels | StringLiteral | Mobile |
| frontend/src/components/layout/Header.tsx | 292 | navigation.labels | StringLiteral | outline |
| frontend/src/components/layout/Header.tsx | 293 | navigation.labels | StringLiteral | mt-4 rounded-full |
| frontend/src/components/layout/Header.tsx | 296 | navigation.labels | StringLiteral | /account |
| frontend/src/components/layout/Header.tsx | 296 | navigation.labels | StringLiteral | /login |
| frontend/src/components/layout/Header.tsx | 299 | navigation.labels | StringLiteral | My account |
| frontend/src/components/layout/Header.tsx | 299 | navigation.labels | StringLiteral | Register / Login |
| frontend/src/components/layout/Header.tsx | 305 | navigation.labels | StringLiteral | outline |
| frontend/src/components/layout/Header.tsx | 306 | navigation.labels | StringLiteral | mt-2 rounded-full |
| frontend/src/components/layout/Header.tsx | 308 | navigation.labels | StringLiteral | /tools |
| frontend/src/components/layout/Header.tsx | 309 | navigation.labels | JsxText | Engineering tools |
| frontend/src/components/layout/Header.tsx | 317 | navigation.labels | StringLiteral | outline |
| frontend/src/components/layout/Header.tsx | 318 | navigation.labels | StringLiteral | mt-2 rounded-full |
| frontend/src/components/layout/Header.tsx | 321 | navigation.labels | StringLiteral | /panel-designer |
| frontend/src/components/layout/Header.tsx | 324 | navigation.labels | JsxText | Panel designer |
| frontend/src/components/layout/Header.tsx | 328 | navigation.labels | StringLiteral | mb-4 |
| frontend/src/components/layout/Header.tsx | 334 | navigation.labels | StringLiteral | border-b border-line py-4 font-display text-[19px] font-semibold text-ink no-underline |
| frontend/src/components/layout/MegaPanel.tsx | 25 | navigation.labels | TemplateHead | mega- |
| frontend/src/components/layout/MegaPanel.tsx | 27 | navigation.labels | StringLiteral | absolute inset-x-0 top-full border-t border-line bg-white shadow-[0_24px_48px_rgba(10,27,51,0.12)] |
| frontend/src/components/layout/MegaPanel.tsx | 28 | navigation.labels | StringLiteral | transition-[opacity,transform] duration-200 |
| frontend/src/components/layout/MegaPanel.tsx | 30 | navigation.labels | StringLiteral | visible translate-y-0 opacity-100 |
| frontend/src/components/layout/MegaPanel.tsx | 31 | navigation.labels | StringLiteral | invisible -translate-y-1.5 opacity-0 delay-[0s,0s,200ms] |
| frontend/src/components/layout/MegaPanel.tsx | 37 | navigation.labels | StringLiteral | wrap grid gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1fr)] |
| frontend/src/components/layout/MegaPanel.tsx | 39 | navigation.labels | StringLiteral | font-display text-[13px] font-semibold tracking-[0.16em] text-sub uppercase |
| frontend/src/components/layout/MegaPanel.tsx | 42 | navigation.labels | StringLiteral | mt-3.5 font-display text-[26px] leading-[1.25] font-light text-ink |
| frontend/src/components/layout/MegaPanel.tsx | 44 | navigation.labels | StringLiteral | font-semibold |
| frontend/src/components/layout/MegaPanel.tsx | 49 | navigation.labels | StringLiteral | mt-6 flex flex-col items-start gap-3.5 |
| frontend/src/components/layout/MegaPanel.tsx | 55 | navigation.labels | StringLiteral | inline-flex items-center gap-2.5 border-b-[1.5px] border-ink pb-[3px] font-display text-[15px] font-semibold text-ink transition-colors hover:border-blue hover:text-blue |
| frontend/src/components/layout/MegaPanel.tsx | 58 | navigation.labels | StringLiteral | size-4 |
| frontend/src/components/layout/MegaPanel.tsx | 58 | navigation.labels | StringLiteral | true |
| frontend/src/components/layout/MegaPanel.tsx | 67 | navigation.labels | StringLiteral | grid content-start gap-1 |
| frontend/src/components/layout/MegaPanel.tsx | 68 | navigation.labels | StringLiteral | sm:grid-cols-2 sm:gap-x-6 |
| frontend/src/components/layout/MegaPanel.tsx | 77 | navigation.labels | StringLiteral | block border-b border-line py-3 font-display text-base font-semibold text-ink transition-colors hover:text-blue |
| frontend/src/components/layout/MegaPanel.tsx | 81 | navigation.labels | StringLiteral | ml-1.5 rounded-full bg-sun px-[7px] py-0.5 align-middle font-display text-[10px] font-bold tracking-[0.1em] text-ink |
| frontend/src/components/layout/MegaPanel.tsx | 85 | navigation.labels | StringLiteral | block font-sans text-[13.5px] font-normal text-sub |
| frontend/src/components/layout/MegaPanel.tsx | 92 | navigation.labels | StringLiteral | hidden aspect-[4/3] overflow-hidden rounded-lg lg:block |
| frontend/src/components/layout/MegaPanel.tsx | 93 | navigation.labels | StringLiteral | 25vw |
| frontend/src/components/layout/SearchOverlay.tsx | 24 | site.search | StringLiteral | hidden |
| frontend/src/components/layout/SearchOverlay.tsx | 27 | site.search | StringLiteral | Escape |
| frontend/src/components/layout/SearchOverlay.tsx | 29 | site.search | StringLiteral | keydown |
| frontend/src/components/layout/SearchOverlay.tsx | 32 | site.search | StringLiteral | keydown |
| frontend/src/components/layout/SearchOverlay.tsx | 46 | site.search | StringLiteral | fixed inset-0 z-70 bg-white/98 pt-[calc(env(safe-area-inset-top,0px)+90px)] backdrop-blur-sm |
| frontend/src/components/layout/SearchOverlay.tsx | 47 | site.search | StringLiteral | dialog |
| frontend/src/components/layout/SearchOverlay.tsx | 48 | site.search | StringLiteral | true |
| frontend/src/components/layout/SearchOverlay.tsx | 49 | site.search | StringLiteral | Search Solvix |
| frontend/src/components/layout/SearchOverlay.tsx | 51 | site.search | StringLiteral | wrap |
| frontend/src/components/layout/SearchOverlay.tsx | 52 | site.search | StringLiteral | flex items-center gap-3.5 border-b-2 border-ink pb-3.5 |
| frontend/src/components/layout/SearchOverlay.tsx | 53 | site.search | StringLiteral | size-[22px] shrink-0 text-ink |
| frontend/src/components/layout/SearchOverlay.tsx | 53 | site.search | StringLiteral | true |
| frontend/src/components/layout/SearchOverlay.tsx | 54 | site.search | StringLiteral | site-search |
| frontend/src/components/layout/SearchOverlay.tsx | 54 | site.search | StringLiteral | sr-only |
| frontend/src/components/layout/SearchOverlay.tsx | 55 | site.search | JsxText | Search Solvix |
| frontend/src/components/layout/SearchOverlay.tsx | 59 | site.search | StringLiteral | site-search |
| frontend/src/components/layout/SearchOverlay.tsx | 62 | site.search | StringLiteral | Search solar, panels, street lights, AMC… |
| frontend/src/components/layout/SearchOverlay.tsx | 63 | site.search | StringLiteral | off |
| frontend/src/components/layout/SearchOverlay.tsx | 64 | site.search | StringLiteral | min-w-0 flex-1 bg-transparent font-display text-[clamp(22px,3vw,36px)] font-light text-ink outline-none placeholder:text-sub/60 |
| frontend/src/components/layout/SearchOverlay.tsx | 67 | site.search | StringLiteral | button |
| frontend/src/components/layout/SearchOverlay.tsx | 69 | site.search | StringLiteral | Close search |
| frontend/src/components/layout/SearchOverlay.tsx | 70 | site.search | StringLiteral | grid size-[42px] shrink-0 place-items-center rounded-full border border-line bg-white text-ink transition-colors hover:border-ink |
| frontend/src/components/layout/SearchOverlay.tsx | 72 | site.search | StringLiteral | size-[22px] |
| frontend/src/components/layout/SearchOverlay.tsx | 72 | site.search | StringLiteral | true |
| frontend/src/components/layout/SearchOverlay.tsx | 76 | site.search | StringLiteral | mt-6 grid gap-1 |
| frontend/src/components/layout/SearchOverlay.tsx | 82 | site.search | StringLiteral | block border-b border-line py-3.5 font-display text-lg font-semibold text-ink transition-colors hover:text-blue |
| frontend/src/components/layout/SearchOverlay.tsx | 85 | site.search | StringLiteral | block text-sm font-normal text-sub |
| frontend/src/components/layout/SearchOverlay.tsx | 92 | site.search | StringLiteral | mt-6 text-sub |
| frontend/src/components/layout/SearchOverlay.tsx | 93 | site.search | JsxText | Nothing matched “ |
| frontend/src/components/layout/SearchOverlay.tsx | 93 | site.search | JsxText | ”. Try “solar”, “battery”, “panel” or “AMC”. |
| frontend/src/components/panel-designer/controls.tsx | 18 | designer.controls | StringLiteral | outline |
| frontend/src/components/panel-designer/controls.tsx | 19 | designer.controls | StringLiteral | button |
| frontend/src/components/panel-designer/controls.tsx | 20 | designer.controls | TemplateHead | Help: |
| frontend/src/components/panel-designer/controls.tsx | 21 | designer.controls | StringLiteral | grid size-5 shrink-0 cursor-pointer place-items-center rounded-full border-[1.5px] border-[#A9B8CD] bg-white font-display text-[11.5px] leading-none font-bold text-sub transition-colors hover:border-blue hover:text-blue data-[state=open]:border-blue data-[state=open]:text-blue |
| frontend/src/components/panel-designer/controls.tsx | 23 | designer.controls | JsxText | ? |
| frontend/src/components/panel-designer/controls.tsx | 27 | designer.controls | StringLiteral | bottom |
| frontend/src/components/panel-designer/controls.tsx | 28 | designer.controls | StringLiteral | start |
| frontend/src/components/panel-designer/controls.tsx | 29 | designer.controls | StringLiteral | w-[300px] border-0 bg-ink p-3.5 text-[13.5px] leading-[1.5] text-[#E6EDF7] shadow-[0_14px_34px_rgba(10,27,51,0.28)] |
| frontend/src/components/panel-designer/controls.tsx | 31 | designer.controls | StringLiteral | mb-1.5 font-display font-semibold text-white |
| frontend/src/components/panel-designer/controls.tsx | 32 | designer.controls | StringLiteral | mb-1.5 |
| frontend/src/components/panel-designer/controls.tsx | 33 | designer.controls | StringLiteral | text-amber-ink |
| frontend/src/components/panel-designer/controls.tsx | 42 | designer.controls | StringLiteral | w-full min-w-0 rounded-lg border-[1.5px] border-line bg-white px-3 py-2.5 font-display text-[15.5px] font-semibold text-ink tabular focus:border-blue focus:outline-none |
| frontend/src/components/panel-designer/controls.tsx | 50 | designer.controls | StringLiteral | end |
| frontend/src/components/panel-designer/controls.tsx | 64 | designer.controls | StringLiteral | flex min-w-0 flex-col gap-1.5 |
| frontend/src/components/panel-designer/controls.tsx | 65 | designer.controls | StringLiteral | flex items-center gap-1.5 font-display text-sm font-semibold text-ink |
| frontend/src/components/panel-designer/controls.tsx | 71 | designer.controls | StringLiteral | relative |
| frontend/src/components/panel-designer/controls.tsx | 75 | designer.controls | StringLiteral | pointer-events-none absolute top-1/2 -translate-y-1/2 text-[13px] text-sub not-italic |
| frontend/src/components/panel-designer/controls.tsx | 76 | designer.controls | StringLiteral | end |
| frontend/src/components/panel-designer/controls.tsx | 76 | designer.controls | StringLiteral | right-3 |
| frontend/src/components/panel-designer/controls.tsx | 76 | designer.controls | StringLiteral | left-3 |
| frontend/src/components/panel-designer/controls.tsx | 106 | designer.controls | TemplateHead | pdseg- |
| frontend/src/components/panel-designer/controls.tsx | 106 | designer.controls | StringLiteral | - |
| frontend/src/components/panel-designer/controls.tsx | 108 | designer.controls | StringLiteral | flex min-w-0 flex-col gap-1.5 |
| frontend/src/components/panel-designer/controls.tsx | 109 | designer.controls | StringLiteral | flex items-center gap-1.5 font-display text-sm font-semibold text-ink |
| frontend/src/components/panel-designer/controls.tsx | 113 | designer.controls | StringLiteral | flex gap-1.5 |
| frontend/src/components/panel-designer/controls.tsx | 113 | designer.controls | StringLiteral | group |
| frontend/src/components/panel-designer/controls.tsx | 116 | designer.controls | StringLiteral | outline |
| frontend/src/components/panel-designer/controls.tsx | 118 | designer.controls | StringLiteral | button |
| frontend/src/components/panel-designer/controls.tsx | 122 | designer.controls | StringLiteral | flex-1 cursor-pointer rounded-lg border-[1.5px] p-2.5 font-display text-[14.5px] font-semibold transition-colors |
| frontend/src/components/panel-designer/controls.tsx | 124 | designer.controls | StringLiteral | border-blue bg-[#EEF4FC] text-blue |
| frontend/src/components/panel-designer/controls.tsx | 125 | designer.controls | StringLiteral | border-line bg-white text-ink hover:border-ink |
| frontend/src/components/panel-designer/controls.tsx | 154 | designer.controls | StringLiteral | mb-3.5 rounded-xl border border-line bg-white p-[clamp(20px,3vw,30px)] |
| frontend/src/components/panel-designer/controls.tsx | 156 | designer.controls | StringLiteral | mb-4.5 flex items-center gap-3 text-xl font-semibold text-ink |
| frontend/src/components/panel-designer/controls.tsx | 157 | designer.controls | StringLiteral | grid size-7.5 shrink-0 place-items-center rounded-full bg-ink text-sm text-white not-italic |
| frontend/src/components/panel-designer/controls.tsx | 162 | designer.controls | StringLiteral | ml-auto rounded-full bg-[#FFF4E5] px-2.5 py-1 text-[11.5px] tracking-[0.14em] text-[#7A4A00] |
| frontend/src/components/panel-designer/controls.tsx | 163 | designer.controls | JsxText | DEMO |
| frontend/src/components/panel-designer/controls.tsx | 177 | designer.controls | StringLiteral | mt-3 grid gap-1.5 |
| frontend/src/components/panel-designer/controls.tsx | 179 | designer.controls | StringLiteral | rounded-md bg-[#FFF6E6] px-2.5 py-1.5 text-[13px] text-[#8A4B00] |
| frontend/src/components/panel-designer/controls.tsx | 203 | designer.controls | StringLiteral | rounded-lg px-4 py-3.5 |
| frontend/src/components/panel-designer/controls.tsx | 204 | designer.controls | StringLiteral | bg-[#EEF4FC] |
| frontend/src/components/panel-designer/controls.tsx | 204 | designer.controls | StringLiteral | bg-soft |
| frontend/src/components/panel-designer/controls.tsx | 205 | designer.controls | StringLiteral | col-span-full |
| frontend/src/components/panel-designer/controls.tsx | 210 | designer.controls | StringLiteral | block font-display text-[clamp(20px,2.4vw,26px)] font-bold tabular |
| frontend/src/components/panel-designer/controls.tsx | 211 | designer.controls | StringLiteral | text-blue |
| frontend/src/components/panel-designer/controls.tsx | 211 | designer.controls | StringLiteral | text-ink |
| frontend/src/components/panel-designer/controls.tsx | 216 | designer.controls | StringLiteral | text-[13.5px] text-sub |
| frontend/src/components/panel-designer/FeederRows.tsx | 24 | designer.feederRows | StringLiteral | grid items-center gap-2 border-b border-line pb-2.5 sm:border-0 sm:pb-0 |
| frontend/src/components/panel-designer/FeederRows.tsx | 25 | designer.feederRows | StringLiteral | grid-cols-[1fr_1fr_40px] sm:grid-cols-[1.1fr_0.9fr_1fr_0.7fr_40px] |
| frontend/src/components/panel-designer/FeederRows.tsx | 34 | designer.feederRows | StringLiteral | Motor |
| frontend/src/components/panel-designer/FeederRows.tsx | 34 | designer.feederRows | StringLiteral | TP |
| frontend/src/components/panel-designer/FeederRows.tsx | 44 | designer.feederRows | StringLiteral | MCB |
| frontend/src/components/panel-designer/FeederRows.tsx | 44 | designer.feederRows | StringLiteral | TPN |
| frontend/src/components/panel-designer/FeederRows.tsx | 53 | designer.feederRows | StringLiteral | grid gap-2 |
| frontend/src/components/panel-designer/FeederRows.tsx | 57 | designer.feederRows | StringLiteral | hidden font-display text-[12.5px] font-semibold tracking-[0.06em] text-sub uppercase sm:grid |
| frontend/src/components/panel-designer/FeederRows.tsx | 60 | designer.feederRows | StringLiteral | flex items-center gap-1.5 |
| frontend/src/components/panel-designer/FeederRows.tsx | 61 | designer.feederRows | JsxText | Type |
| frontend/src/components/panel-designer/FeederRows.tsx | 61 | designer.feederRows | StringLiteral | ftype |
| frontend/src/components/panel-designer/FeederRows.tsx | 63 | designer.feederRows | JsxText | Poles |
| frontend/src/components/panel-designer/FeederRows.tsx | 64 | designer.feederRows | StringLiteral | flex items-center gap-1.5 |
| frontend/src/components/panel-designer/FeederRows.tsx | 65 | designer.feederRows | JsxText | Rating |
| frontend/src/components/panel-designer/FeederRows.tsx | 65 | designer.feederRows | StringLiteral | frate |
| frontend/src/components/panel-designer/FeederRows.tsx | 67 | designer.feederRows | JsxText | Qty |
| frontend/src/components/panel-designer/FeederRows.tsx | 74 | designer.feederRows | StringLiteral | pointer-events-none opacity-50 |
| frontend/src/components/panel-designer/FeederRows.tsx | 78 | designer.feederRows | TemplateHead | Feeder |
| frontend/src/components/panel-designer/FeederRows.tsx | 78 | designer.feederRows | LastTemplateToken | type |
| frontend/src/components/panel-designer/FeederRows.tsx | 78 | designer.feederRows | StringLiteral | py-2 |
| frontend/src/components/panel-designer/FeederRows.tsx | 83 | designer.feederRows | TemplateHead | Feeder |
| frontend/src/components/panel-designer/FeederRows.tsx | 83 | designer.feederRows | LastTemplateToken | poles |
| frontend/src/components/panel-designer/FeederRows.tsx | 83 | designer.feederRows | StringLiteral | py-2 |
| frontend/src/components/panel-designer/FeederRows.tsx | 87 | designer.feederRows | StringLiteral | relative |
| frontend/src/components/panel-designer/FeederRows.tsx | 90 | designer.feederRows | TemplateHead | Feeder |
| frontend/src/components/panel-designer/FeederRows.tsx | 90 | designer.feederRows | LastTemplateToken | rating |
| frontend/src/components/panel-designer/FeederRows.tsx | 91 | designer.feederRows | StringLiteral | number |
| frontend/src/components/panel-designer/FeederRows.tsx | 93 | designer.feederRows | StringLiteral | any |
| frontend/src/components/panel-designer/FeederRows.tsx | 94 | designer.feederRows | StringLiteral | decimal |
| frontend/src/components/panel-designer/FeederRows.tsx | 99 | designer.feederRows | StringLiteral | py-2 pr-10 |
| frontend/src/components/panel-designer/FeederRows.tsx | 101 | designer.feederRows | StringLiteral | pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[13px] text-sub not-italic |
| frontend/src/components/panel-designer/FeederRows.tsx | 102 | designer.feederRows | StringLiteral | Motor |
| frontend/src/components/panel-designer/FeederRows.tsx | 102 | designer.feederRows | StringLiteral | HP |
| frontend/src/components/panel-designer/FeederRows.tsx | 102 | designer.feederRows | StringLiteral | A |
| frontend/src/components/panel-designer/FeederRows.tsx | 108 | designer.feederRows | TemplateHead | Feeder |
| frontend/src/components/panel-designer/FeederRows.tsx | 108 | designer.feederRows | LastTemplateToken | quantity |
| frontend/src/components/panel-designer/FeederRows.tsx | 109 | designer.feederRows | StringLiteral | number |
| frontend/src/components/panel-designer/FeederRows.tsx | 112 | designer.feederRows | StringLiteral | numeric |
| frontend/src/components/panel-designer/FeederRows.tsx | 117 | designer.feederRows | StringLiteral | py-2 |
| frontend/src/components/panel-designer/FeederRows.tsx | 122 | designer.feederRows | StringLiteral | outline |
| frontend/src/components/panel-designer/FeederRows.tsx | 123 | designer.feederRows | StringLiteral | button |
| frontend/src/components/panel-designer/FeederRows.tsx | 125 | designer.feederRows | TemplateHead | Remove feeder |
| frontend/src/components/panel-designer/FeederRows.tsx | 126 | designer.feederRows | StringLiteral | grid size-10 cursor-pointer place-items-center rounded-lg border-[1.5px] border-line bg-white text-sub transition-colors hover:border-destructive hover:text-destructive |
| frontend/src/components/panel-designer/FeederRows.tsx | 128 | designer.feederRows | StringLiteral | size-4 |
| frontend/src/components/panel-designer/FeederRows.tsx | 128 | designer.feederRows | StringLiteral | true |
| frontend/src/components/panel-designer/FeederRows.tsx | 134 | designer.feederRows | StringLiteral | mt-1 flex flex-wrap items-center gap-3 text-sm text-sub |
| frontend/src/components/panel-designer/FeederRows.tsx | 135 | designer.feederRows | JsxText | No feeders yet. Example row shown above. |
| frontend/src/components/panel-designer/FeederRows.tsx | 137 | designer.feederRows | StringLiteral | outline |
| frontend/src/components/panel-designer/FeederRows.tsx | 138 | designer.feederRows | StringLiteral | button |
| frontend/src/components/panel-designer/FeederRows.tsx | 140 | designer.feederRows | StringLiteral | cursor-pointer rounded-full border-[1.5px] border-line bg-white px-4 py-2 font-display text-sm font-semibold text-ink transition-colors hover:border-ink |
| frontend/src/components/panel-designer/FeederRows.tsx | 142 | designer.feederRows | JsxText | Use this example |
| frontend/src/components/panel-designer/FeederRows.tsx | 147 | designer.feederRows | StringLiteral | mt-3 flex flex-wrap items-center gap-2.5 |
| frontend/src/components/panel-designer/FeederRows.tsx | 149 | designer.feederRows | StringLiteral | outline |
| frontend/src/components/panel-designer/FeederRows.tsx | 150 | designer.feederRows | StringLiteral | button |
| frontend/src/components/panel-designer/FeederRows.tsx | 152 | designer.feederRows | StringLiteral | cursor-pointer rounded-full border-[1.5px] border-line bg-white px-4 py-2 font-display text-sm font-semibold text-ink transition-colors hover:border-ink |
| frontend/src/components/panel-designer/FeederRows.tsx | 154 | designer.feederRows | JsxText | + Add feeder |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 6 | designer.proUpgrade | StringLiteral | Automatic SLD and GA drawings |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 7 | designer.proUpgrade | StringLiteral | 8×4 sheet cutting plan with scrap and reusable offcuts |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 8 | designer.proUpgrade | StringLiteral | Wiring lengths, phase balancing and detailed BOM with Excel |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 9 | designer.proUpgrade | StringLiteral | Quotation PDF with your logo, annexures and revisions |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 10 | designer.proUpgrade | StringLiteral | Partitions and Form of separation, templates, customer list |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 11 | designer.proUpgrade | StringLiteral | Multiple users for your team |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 18 | designer.proUpgrade | StringLiteral | pd-pro |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 19 | designer.proUpgrade | StringLiteral | mt-5.5 grid items-center gap-6 rounded-xl bg-ink p-[clamp(22px,3.4vw,36px)] text-[#C9D5E6] lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 22 | designer.proUpgrade | StringLiteral | mb-2 font-display text-[12.5px] font-semibold tracking-[0.16em] text-amber-ink uppercase |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 23 | designer.proUpgrade | JsxText | Solvix Premium · From ₹1,299/month |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 25 | designer.proUpgrade | StringLiteral | mb-3.5 text-[clamp(22px,2.4vw,28px)] font-normal text-white |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 26 | designer.proUpgrade | JsxText | More tools for your next panel project. |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 29 | designer.proUpgrade | StringLiteral | mb-3 text-sm |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 29 | designer.proUpgrade | JsxText | 20 trial credits. 5 credits per submitted calculation. Planned Premium features: |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 30 | designer.proUpgrade | StringLiteral | mb-5 grid gap-[7px] text-[14.5px] |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 32 | designer.proUpgrade | StringLiteral | flex items-start gap-2.5 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 34 | designer.proUpgrade | StringLiteral | mt-1 size-3.5 shrink-0 text-[#7FB4FF] |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 36 | designer.proUpgrade | StringLiteral | true |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 45 | designer.proUpgrade | StringLiteral | rounded-full bg-white px-6 py-6 text-[15px] text-ink hover:bg-[#EAF1FB] |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 47 | designer.proUpgrade | StringLiteral | /subscription |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 47 | designer.proUpgrade | JsxText | View Premium |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 50 | designer.proUpgrade | StringLiteral | mt-2.5 block text-[12.5px] text-[#9FB0C8] |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 51 | designer.proUpgrade | JsxText | Your Basic designer is included in the trial. Premium checkout and billing details are coming later. |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 56 | designer.proUpgrade | StringLiteral | rounded-lg bg-white p-2.5 shadow-[0_18px_40px_rgba(0,0,0,0.35)] |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 57 | designer.proUpgrade | StringLiteral | 0 0 320 210 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 57 | designer.proUpgrade | StringLiteral | block h-auto w-full |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 57 | designer.proUpgrade | StringLiteral | true |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 58 | designer.proUpgrade | StringLiteral | 0 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 58 | designer.proUpgrade | StringLiteral | 0 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 58 | designer.proUpgrade | StringLiteral | 320 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 58 | designer.proUpgrade | StringLiteral | 210 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 58 | designer.proUpgrade | StringLiteral | #fff |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 59 | designer.proUpgrade | StringLiteral | 10 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 59 | designer.proUpgrade | StringLiteral | 16 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 59 | designer.proUpgrade | StringLiteral | 9 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 59 | designer.proUpgrade | StringLiteral | 700 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 59 | designer.proUpgrade | StringLiteral | #0A1B33 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 60 | designer.proUpgrade | JsxText | GA DRAWING · SPDB-1 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 62 | designer.proUpgrade | StringLiteral | 10 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 62 | designer.proUpgrade | StringLiteral | 24 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 62 | designer.proUpgrade | StringLiteral | 92 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 62 | designer.proUpgrade | StringLiteral | 140 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 62 | designer.proUpgrade | StringLiteral | none |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 62 | designer.proUpgrade | StringLiteral | #0A1B33 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 62 | designer.proUpgrade | StringLiteral | 1.5 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 63 | designer.proUpgrade | StringLiteral | 18 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 63 | designer.proUpgrade | StringLiteral | 34 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 63 | designer.proUpgrade | StringLiteral | 76 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 63 | designer.proUpgrade | StringLiteral | 16 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 63 | designer.proUpgrade | StringLiteral | #EEF4FC |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 63 | designer.proUpgrade | StringLiteral | #1F6FD1 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 64 | designer.proUpgrade | StringLiteral | #fff |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 64 | designer.proUpgrade | StringLiteral | #5B6B82 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 66 | designer.proUpgrade | TemplateHead | a |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 66 | designer.proUpgrade | StringLiteral | 58 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 66 | designer.proUpgrade | StringLiteral | 14 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 66 | designer.proUpgrade | StringLiteral | 22 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 69 | designer.proUpgrade | TemplateHead | b |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 69 | designer.proUpgrade | StringLiteral | 88 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 69 | designer.proUpgrade | StringLiteral | 14 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 69 | designer.proUpgrade | StringLiteral | 22 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 72 | designer.proUpgrade | StringLiteral | 18 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 72 | designer.proUpgrade | StringLiteral | 140 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 72 | designer.proUpgrade | StringLiteral | 76 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 72 | designer.proUpgrade | StringLiteral | 16 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 72 | designer.proUpgrade | StringLiteral | #F5F7FA |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 72 | designer.proUpgrade | StringLiteral | #5B6B82 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 73 | designer.proUpgrade | StringLiteral | 10 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 73 | designer.proUpgrade | StringLiteral | 178 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 73 | designer.proUpgrade | StringLiteral | 8 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 73 | designer.proUpgrade | StringLiteral | #5B6B82 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 74 | designer.proUpgrade | JsxText | 800 × 600 × 250 mm |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 77 | designer.proUpgrade | StringLiteral | 120 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 77 | designer.proUpgrade | StringLiteral | 16 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 77 | designer.proUpgrade | StringLiteral | 9 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 77 | designer.proUpgrade | StringLiteral | 700 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 77 | designer.proUpgrade | StringLiteral | #0A1B33 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 78 | designer.proUpgrade | JsxText | SHEET 8×4 FT · CUTTING PLAN |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 80 | designer.proUpgrade | StringLiteral | 120 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 80 | designer.proUpgrade | StringLiteral | 24 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 80 | designer.proUpgrade | StringLiteral | 190 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 80 | designer.proUpgrade | StringLiteral | 96 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 80 | designer.proUpgrade | StringLiteral | #F5F7FA |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 80 | designer.proUpgrade | StringLiteral | #0A1B33 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 80 | designer.proUpgrade | StringLiteral | 1.5 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 81 | designer.proUpgrade | StringLiteral | #1F6FD1 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 81 | designer.proUpgrade | StringLiteral | #DCE9FA |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 82 | designer.proUpgrade | StringLiteral | 124 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 82 | designer.proUpgrade | StringLiteral | 28 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 82 | designer.proUpgrade | StringLiteral | 64 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 82 | designer.proUpgrade | StringLiteral | 88 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 83 | designer.proUpgrade | StringLiteral | 190 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 83 | designer.proUpgrade | StringLiteral | 28 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 83 | designer.proUpgrade | StringLiteral | 58 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 83 | designer.proUpgrade | StringLiteral | 42 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 84 | designer.proUpgrade | StringLiteral | 190 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 84 | designer.proUpgrade | StringLiteral | 72 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 84 | designer.proUpgrade | StringLiteral | 58 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 84 | designer.proUpgrade | StringLiteral | 44 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 85 | designer.proUpgrade | StringLiteral | 250 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 85 | designer.proUpgrade | StringLiteral | 28 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 85 | designer.proUpgrade | StringLiteral | 30 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 85 | designer.proUpgrade | StringLiteral | 88 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 89 | designer.proUpgrade | StringLiteral | pd-hatch |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 90 | designer.proUpgrade | StringLiteral | 6 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 91 | designer.proUpgrade | StringLiteral | 6 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 92 | designer.proUpgrade | StringLiteral | userSpaceOnUse |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 93 | designer.proUpgrade | StringLiteral | rotate(45) |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 95 | designer.proUpgrade | StringLiteral | 0 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 95 | designer.proUpgrade | StringLiteral | 0 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 95 | designer.proUpgrade | StringLiteral | 0 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 95 | designer.proUpgrade | StringLiteral | 6 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 95 | designer.proUpgrade | StringLiteral | #F2A007 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 95 | designer.proUpgrade | StringLiteral | 2 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 98 | designer.proUpgrade | StringLiteral | 282 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 98 | designer.proUpgrade | StringLiteral | 28 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 98 | designer.proUpgrade | StringLiteral | 24 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 98 | designer.proUpgrade | StringLiteral | 88 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 98 | designer.proUpgrade | StringLiteral | url(#pd-hatch) |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 98 | designer.proUpgrade | StringLiteral | #9A5B00 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 99 | designer.proUpgrade | StringLiteral | 120 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 99 | designer.proUpgrade | StringLiteral | 134 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 99 | designer.proUpgrade | StringLiteral | 8 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 99 | designer.proUpgrade | StringLiteral | #5B6B82 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 100 | designer.proUpgrade | JsxText | Used 86% · Offcut 24 × 1220 mm reusable |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 103 | designer.proUpgrade | StringLiteral | 120 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 103 | designer.proUpgrade | StringLiteral | 156 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 103 | designer.proUpgrade | StringLiteral | 9 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 103 | designer.proUpgrade | StringLiteral | 700 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 103 | designer.proUpgrade | StringLiteral | #0A1B33 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 104 | designer.proUpgrade | JsxText | QUOTATION PDF |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 106 | designer.proUpgrade | StringLiteral | 120 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 106 | designer.proUpgrade | StringLiteral | 162 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 106 | designer.proUpgrade | StringLiteral | 190 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 106 | designer.proUpgrade | StringLiteral | 40 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 106 | designer.proUpgrade | StringLiteral | #fff |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 106 | designer.proUpgrade | StringLiteral | #E3E8EF |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 107 | designer.proUpgrade | StringLiteral | 126 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 107 | designer.proUpgrade | StringLiteral | 168 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 107 | designer.proUpgrade | StringLiteral | 22 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 107 | designer.proUpgrade | StringLiteral | 22 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 107 | designer.proUpgrade | StringLiteral | 11 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 107 | designer.proUpgrade | StringLiteral | #0A1B33 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 108 | designer.proUpgrade | StringLiteral | 154 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 108 | designer.proUpgrade | StringLiteral | 170 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 108 | designer.proUpgrade | StringLiteral | 90 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 108 | designer.proUpgrade | StringLiteral | 5 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 108 | designer.proUpgrade | StringLiteral | #0A1B33 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 109 | designer.proUpgrade | StringLiteral | 154 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 109 | designer.proUpgrade | StringLiteral | 180 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 109 | designer.proUpgrade | StringLiteral | 140 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 109 | designer.proUpgrade | StringLiteral | 4 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 109 | designer.proUpgrade | StringLiteral | #C9D5E6 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 110 | designer.proUpgrade | StringLiteral | 154 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 110 | designer.proUpgrade | StringLiteral | 188 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 110 | designer.proUpgrade | StringLiteral | 120 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 110 | designer.proUpgrade | StringLiteral | 4 |
| frontend/src/components/panel-designer/ProUpgrade.tsx | 110 | designer.proUpgrade | StringLiteral | #C9D5E6 |
| frontend/src/components/sections/AboutSection.tsx | 6 | home.about | StringLiteral | “Every rooftop in India can be a power plant. Our job is to make that simple, reliable and worth it.” |
| frontend/src/components/sections/AboutSection.tsx | 10 | home.about | StringLiteral | India is in the middle of the fastest energy transition in its history. Homes, farms, factories and public institutions are choosing to make their own clean power, and they need a partner who understands both the engineering and the paperwork. |
| frontend/src/components/sections/AboutSection.tsx | 11 | home.about | StringLiteral | Solvix was started to be that partner. We design every system around the customer's real consumption, build it with quality components and stand behind it for its full life. Our research on battery cooling and solar panel performance feeds straight back into the plants we build. |
| frontend/src/components/sections/AboutSection.tsx | 25 | home.about | StringLiteral | (prefers-reduced-motion: no-preference) |
| frontend/src/components/sections/AboutSection.tsx | 31 | home.about | StringLiteral | [data-founder-letter-part] |
| frontend/src/components/sections/AboutSection.tsx | 34 | home.about | StringLiteral | calc(350svh - 76px) |
| frontend/src/components/sections/AboutSection.tsx | 35 | home.about | StringLiteral | sticky |
| frontend/src/components/sections/AboutSection.tsx | 35 | home.about | StringLiteral | calc(100svh - 76px) |
| frontend/src/components/sections/AboutSection.tsx | 37 | home.about | StringLiteral | absolute |
| frontend/src/components/sections/AboutSection.tsx | 37 | home.about | StringLiteral | clamp(24px, 4vw, 64px) |
| frontend/src/components/sections/AboutSection.tsx | 38 | home.about | StringLiteral | flex |
| frontend/src/components/sections/AboutSection.tsx | 38 | home.about | StringLiteral | center |
| frontend/src/components/sections/AboutSection.tsx | 38 | home.about | StringLiteral | center |
| frontend/src/components/sections/AboutSection.tsx | 40 | home.about | StringLiteral | blur(10px) |
| frontend/src/components/sections/AboutSection.tsx | 41 | home.about | StringLiteral | blur(12px) |
| frontend/src/components/sections/AboutSection.tsx | 41 | home.about | StringLiteral | #FFFFFF |
| frontend/src/components/sections/AboutSection.tsx | 42 | home.about | StringLiteral | blockquote |
| frontend/src/components/sections/AboutSection.tsx | 42 | home.about | StringLiteral | transparent |
| frontend/src/components/sections/AboutSection.tsx | 47 | home.about | StringLiteral | founder-story |
| frontend/src/components/sections/AboutSection.tsx | 47 | home.about | StringLiteral | top 80% |
| frontend/src/components/sections/AboutSection.tsx | 47 | home.about | StringLiteral | bottom bottom |
| frontend/src/components/sections/AboutSection.tsx | 51 | home.about | StringLiteral | blur(0px) |
| frontend/src/components/sections/AboutSection.tsx | 52 | home.about | StringLiteral | [data-founder-flood] |
| frontend/src/components/sections/AboutSection.tsx | 52 | home.about | StringLiteral | circle(150% at 50% 100%) |
| frontend/src/components/sections/AboutSection.tsx | 52 | home.about | StringLiteral | none |
| frontend/src/components/sections/AboutSection.tsx | 54 | home.about | StringLiteral | h2 |
| frontend/src/components/sections/AboutSection.tsx | 57 | home.about | StringLiteral | #FFFFFF |
| frontend/src/components/sections/AboutSection.tsx | 58 | home.about | StringLiteral | blur(0px) |
| frontend/src/components/sections/AboutSection.tsx | 59 | home.about | StringLiteral | [data-founder-word] |
| frontend/src/components/sections/AboutSection.tsx | 60 | home.about | StringLiteral | power1.out |
| frontend/src/components/sections/AboutSection.tsx | 62 | home.about | StringLiteral | [data-founder-night] |
| frontend/src/components/sections/AboutSection.tsx | 62 | home.about | StringLiteral | inset(0% 0% 0% 0%) |
| frontend/src/components/sections/AboutSection.tsx | 62 | home.about | StringLiteral | power1.inOut |
| frontend/src/components/sections/AboutSection.tsx | 66 | home.about | StringLiteral | top 85% |
| frontend/src/components/sections/AboutSection.tsx | 66 | home.about | StringLiteral | bottom 80% |
| frontend/src/components/sections/AboutSection.tsx | 76 | home.about | StringLiteral | about |
| frontend/src/components/sections/AboutSection.tsx | 76 | home.about | StringLiteral | founder-title |
| frontend/src/components/sections/AboutSection.tsx | 76 | home.about | StringLiteral | relative isolate scroll-mt-[76px] overflow-clip bg-[#EEF5FC] text-ink |
| frontend/src/components/sections/AboutSection.tsx | 77 | home.about | StringLiteral | relative |
| frontend/src/components/sections/AboutSection.tsx | 78 | home.about | StringLiteral | relative isolate overflow-hidden px-6 py-16 sm:px-10 sm:py-20 |
| frontend/src/components/sections/AboutSection.tsx | 79 | home.about | StringLiteral | true |
| frontend/src/components/sections/AboutSection.tsx | 79 | home.about | StringLiteral | pointer-events-none absolute inset-0 -z-10 [background:radial-gradient(ellipse_at_50%_100%,rgba(242,160,7,0.32),transparent_65%)] |
| frontend/src/components/sections/AboutSection.tsx | 80 | home.about | StringLiteral | true |
| frontend/src/components/sections/AboutSection.tsx | 80 | home.about | StringLiteral | pointer-events-none absolute -inset-10 -z-10 blur-[20px] |
| frontend/src/components/sections/AboutSection.tsx | 81 | home.about | StringLiteral | absolute inset-0 bg-blue [clip-path:circle(0%_at_50%_100%)] |
| frontend/src/components/sections/AboutSection.tsx | 83 | home.about | StringLiteral | true |
| frontend/src/components/sections/AboutSection.tsx | 83 | home.about | StringLiteral | pointer-events-none absolute inset-0 -z-10 bg-ink [clip-path:inset(0%_0%_100%_0%)] |
| frontend/src/components/sections/AboutSection.tsx | 84 | home.about | StringLiteral | text-center text-ink |
| frontend/src/components/sections/AboutSection.tsx | 85 | home.about | StringLiteral | founder-title |
| frontend/src/components/sections/AboutSection.tsx | 85 | home.about | StringLiteral | font-display text-[clamp(40px,7vw,96px)] leading-[1.08] font-semibold tracking-[-0.045em] text-current |
| frontend/src/components/sections/AboutSection.tsx | 85 | home.about | JsxText | Founder&apos;s Message |
| frontend/src/components/sections/AboutSection.tsx | 87 | home.about | StringLiteral | mt-10 text-ink lg:mt-14 |
| frontend/src/components/sections/AboutSection.tsx | 88 | home.about | StringLiteral | mx-auto max-w-[1060px] rounded-2xl bg-blue px-5 py-8 text-center font-display text-[clamp(26px,3.6vw,54px)] leading-[1.22] font-medium tracking-[-0.025em] text-white lg:rounded-none lg:bg-transparent lg:p-0 lg:text-current |
| frontend/src/components/sections/AboutSection.tsx | 89 | home.about | StringLiteral | inline-block |
| frontend/src/components/sections/AboutSection.tsx | 94 | home.about | StringLiteral | relative bg-ink px-6 py-12 sm:px-10 sm:py-16 |
| frontend/src/components/sections/AboutSection.tsx | 95 | home.about | StringLiteral | mx-auto w-full max-w-[1120px] gap-0 overflow-hidden rounded-2xl border-[#D6E3F1] border-t-sun bg-[#F8FBFF] py-0 shadow-[0_20px_60px_-35px_rgba(10,27,51,0.35)] border-t-4 |
| frontend/src/components/sections/AboutSection.tsx | 96 | home.about | StringLiteral | grid gap-7 p-6 sm:p-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:p-10 |
| frontend/src/components/sections/AboutSection.tsx | 97 | home.about | StringLiteral | font-display text-[clamp(18px,1.65vw,23px)] leading-[1.65] font-medium text-ink |
| frontend/src/components/sections/AboutSection.tsx | 98 | home.about | StringLiteral | flex flex-col justify-between gap-7 |
| frontend/src/components/sections/AboutSection.tsx | 99 | home.about | StringLiteral | text-base leading-[1.8] text-[#415670] sm:text-[17px] |
| frontend/src/components/sections/AboutSection.tsx | 100 | home.about | StringLiteral | flex items-center gap-3 font-display text-sm font-semibold text-ink sm:text-base |
| frontend/src/components/sections/AboutSection.tsx | 100 | home.about | StringLiteral | true |
| frontend/src/components/sections/AboutSection.tsx | 100 | home.about | StringLiteral | h-px w-8 shrink-0 bg-sun |
| frontend/src/components/sections/AboutSection.tsx | 100 | home.about | JsxText | — Founder, Solvix Group |
| frontend/src/components/sections/BusinessesSection.tsx | 31 | home.businesses | StringLiteral | power3.out |
| frontend/src/components/sections/BusinessesSection.tsx | 34 | home.businesses | StringLiteral | [data-media] |
| frontend/src/components/sections/BusinessesSection.tsx | 35 | home.businesses | StringLiteral | inset(0 100% 0 0) |
| frontend/src/components/sections/BusinessesSection.tsx | 36 | home.businesses | StringLiteral | inset(0 0% 0 0) |
| frontend/src/components/sections/BusinessesSection.tsx | 36 | home.businesses | StringLiteral | power2.inOut |
| frontend/src/components/sections/BusinessesSection.tsx | 39 | home.businesses | StringLiteral | [data-copy] |
| frontend/src/components/sections/BusinessesSection.tsx | 45 | home.businesses | StringLiteral | [data-capability] |
| frontend/src/components/sections/BusinessesSection.tsx | 68 | home.businesses | StringLiteral | ArrowRight |
| frontend/src/components/sections/BusinessesSection.tsx | 69 | home.businesses | StringLiteral | ArrowLeft |
| frontend/src/components/sections/BusinessesSection.tsx | 70 | home.businesses | StringLiteral | Home |
| frontend/src/components/sections/BusinessesSection.tsx | 71 | home.businesses | StringLiteral | End |
| frontend/src/components/sections/BusinessesSection.tsx | 76 | home.businesses | StringLiteral | [role="tab"] |
| frontend/src/components/sections/BusinessesSection.tsx | 80 | home.businesses | StringLiteral | businesses |
| frontend/src/components/sections/BusinessesSection.tsx | 80 | home.businesses | StringLiteral | soft |
| frontend/src/components/sections/BusinessesSection.tsx | 82 | home.businesses | StringLiteral | Businesses |
| frontend/src/components/sections/BusinessesSection.tsx | 83 | home.businesses | StringLiteral | One group. |
| frontend/src/components/sections/BusinessesSection.tsx | 83 | home.businesses | StringLiteral | Every part of the energy chain. |
| frontend/src/components/sections/BusinessesSection.tsx | 84 | home.businesses | StringLiteral | /contact |
| frontend/src/components/sections/BusinessesSection.tsx | 84 | home.businesses | JsxText | Talk to our team |
| frontend/src/components/sections/BusinessesSection.tsx | 89 | home.businesses | StringLiteral | grid grid-cols-2 gap-3.5 sm:grid-cols-4 |
| frontend/src/components/sections/BusinessesSection.tsx | 95 | home.businesses | StringLiteral | button |
| frontend/src/components/sections/BusinessesSection.tsx | 96 | home.businesses | StringLiteral | tab |
| frontend/src/components/sections/BusinessesSection.tsx | 98 | home.businesses | StringLiteral | business-feature |
| frontend/src/components/sections/BusinessesSection.tsx | 102 | home.businesses | StringLiteral | group cursor-pointer text-left |
| frontend/src/components/sections/BusinessesSection.tsx | 104 | home.businesses | StringLiteral | relative aspect-[4/3] overflow-hidden rounded-md |
| frontend/src/components/sections/BusinessesSection.tsx | 108 | home.businesses | StringLiteral | (max-width: 640px) 50vw, 25vw |
| frontend/src/components/sections/BusinessesSection.tsx | 109 | home.businesses | StringLiteral | transition-transform duration-[600ms] group-hover:scale-[1.06] |
| frontend/src/components/sections/BusinessesSection.tsx | 113 | home.businesses | StringLiteral | pointer-events-none absolute inset-0 rounded-md border-2 transition-colors |
| frontend/src/components/sections/BusinessesSection.tsx | 114 | home.businesses | StringLiteral | border-blue |
| frontend/src/components/sections/BusinessesSection.tsx | 114 | home.businesses | StringLiteral | border-transparent |
| frontend/src/components/sections/BusinessesSection.tsx | 116 | home.businesses | StringLiteral | true |
| frontend/src/components/sections/BusinessesSection.tsx | 121 | home.businesses | StringLiteral | mt-3 block font-display text-[15.5px] leading-[1.3] font-semibold transition-colors |
| frontend/src/components/sections/BusinessesSection.tsx | 122 | home.businesses | StringLiteral | text-blue |
| frontend/src/components/sections/BusinessesSection.tsx | 122 | home.businesses | StringLiteral | text-ink |
| frontend/src/components/sections/BusinessesSection.tsx | 127 | home.businesses | StringLiteral | ml-1.5 rounded-full bg-sun px-[7px] py-0.5 align-middle font-display text-[10px] font-bold tracking-[0.1em] text-ink |
| frontend/src/components/sections/BusinessesSection.tsx | 139 | home.businesses | StringLiteral | business-feature |
| frontend/src/components/sections/BusinessesSection.tsx | 140 | home.businesses | StringLiteral | tabpanel |
| frontend/src/components/sections/BusinessesSection.tsx | 142 | home.businesses | StringLiteral | mt-9 grid overflow-hidden rounded-lg border border-line bg-white lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] |
| frontend/src/components/sections/BusinessesSection.tsx | 146 | home.businesses | StringLiteral | relative min-h-[240px] overflow-hidden lg:min-h-[380px] |
| frontend/src/components/sections/BusinessesSection.tsx | 155 | home.businesses | StringLiteral | none |
| frontend/src/components/sections/BusinessesSection.tsx | 156 | home.businesses | TemplateHead | /assets/optimized/ |
| frontend/src/components/sections/BusinessesSection.tsx | 156 | home.businesses | LastTemplateToken | -poster.jpg |
| frontend/src/components/sections/BusinessesSection.tsx | 157 | home.businesses | StringLiteral | true |
| frontend/src/components/sections/BusinessesSection.tsx | 159 | home.businesses | StringLiteral | absolute inset-0 size-full scale-[1.06] object-cover |
| frontend/src/components/sections/BusinessesSection.tsx | 161 | home.businesses | TemplateHead | /assets/optimized/ |
| frontend/src/components/sections/BusinessesSection.tsx | 161 | home.businesses | LastTemplateToken | .webm |
| frontend/src/components/sections/BusinessesSection.tsx | 161 | home.businesses | StringLiteral | video/webm |
| frontend/src/components/sections/BusinessesSection.tsx | 162 | home.businesses | TemplateHead | /assets/optimized/ |
| frontend/src/components/sections/BusinessesSection.tsx | 162 | home.businesses | LastTemplateToken | .mp4 |
| frontend/src/components/sections/BusinessesSection.tsx | 162 | home.businesses | StringLiteral | video/mp4 |
| frontend/src/components/sections/BusinessesSection.tsx | 168 | home.businesses | StringLiteral | absolute inset-0 size-full |
| frontend/src/components/sections/BusinessesSection.tsx | 169 | home.businesses | StringLiteral | (max-width: 1024px) 100vw, 55vw |
| frontend/src/components/sections/BusinessesSection.tsx | 174 | home.businesses | StringLiteral | flex flex-col gap-3.5 p-[clamp(28px,4vw,48px)] |
| frontend/src/components/sections/BusinessesSection.tsx | 177 | home.businesses | StringLiteral | font-display text-[13px] font-semibold tracking-[0.16em] text-sub uppercase |
| frontend/src/components/sections/BusinessesSection.tsx | 184 | home.businesses | StringLiteral | text-[clamp(26px,2.6vw,34px)] leading-[1.15] font-normal text-ink |
| frontend/src/components/sections/BusinessesSection.tsx | 187 | home.businesses | StringLiteral | font-bold |
| frontend/src/components/sections/BusinessesSection.tsx | 190 | home.businesses | StringLiteral | text-sub |
| frontend/src/components/sections/BusinessesSection.tsx | 194 | home.businesses | StringLiteral | mt-1.5 mb-2.5 grid gap-x-5 sm:grid-cols-2 |
| frontend/src/components/sections/BusinessesSection.tsx | 199 | home.businesses | StringLiteral | border-b border-line py-2.5 text-[15px] font-medium |
| frontend/src/components/sections/BusinessesSection.tsx | 206 | home.businesses | StringLiteral | mt-auto flex flex-col items-start gap-4 |
| frontend/src/components/sections/BusinessesSection.tsx | 207 | home.businesses | StringLiteral | rounded-full px-6 py-6 text-[15px] |
| frontend/src/components/sections/BusinessesSection.tsx | 209 | home.businesses | TemplateMiddle | ?text= |
| frontend/src/components/sections/BusinessesSection.tsx | 210 | home.businesses | TemplateHead | Hi Solvix, I would like to know more about |
| frontend/src/components/sections/BusinessesSection.tsx | 210 | home.businesses | LastTemplateToken | . |
| frontend/src/components/sections/BusinessesSection.tsx | 212 | home.businesses | StringLiteral | _blank |
| frontend/src/components/sections/BusinessesSection.tsx | 213 | home.businesses | StringLiteral | noopener noreferrer |
| frontend/src/components/sections/BusinessesSection.tsx | 215 | home.businesses | JsxText | Enquire now |
| frontend/src/components/sections/CalculatorSection.tsx | 7 | home.calculator | StringLiteral | solar |
| frontend/src/components/sections/CalculatorSection.tsx | 7 | home.calculator | StringLiteral | Solar & BESS |
| frontend/src/components/sections/CalculatorSection.tsx | 8 | home.calculator | StringLiteral | wind |
| frontend/src/components/sections/CalculatorSection.tsx | 8 | home.calculator | StringLiteral | Wind turbine |
| frontend/src/components/sections/CalculatorSection.tsx | 9 | home.calculator | StringLiteral | battery |
| frontend/src/components/sections/CalculatorSection.tsx | 9 | home.calculator | StringLiteral | Battery backup |
| frontend/src/components/sections/CalculatorSection.tsx | 15 | home.calculator | StringLiteral | calculator |
| frontend/src/components/sections/CalculatorSection.tsx | 16 | home.calculator | StringLiteral | solar |
| frontend/src/components/sections/CalculatorSection.tsx | 17 | home.calculator | StringLiteral | Calculator type |
| frontend/src/components/sections/CalculatorSection.tsx | 17 | home.calculator | StringLiteral | mb-5.5 flex max-w-full flex-wrap justify-start gap-1 rounded-xl border border-line bg-white p-1 group-data-[orientation=horizontal]/tabs:h-auto sm:w-fit |
| frontend/src/components/sections/CalculatorSection.tsx | 18 | home.calculator | StringLiteral | h-auto rounded-lg px-3 py-2.5 font-display text-sm font-semibold data-[state=active]:bg-ink data-[state=active]:text-white sm:px-5 |
| frontend/src/components/sections/CalculatorSection.tsx | 20 | home.calculator | StringLiteral | solar |
| frontend/src/components/sections/CalculatorSection.tsx | 21 | home.calculator | StringLiteral | wind |
| frontend/src/components/sections/CalculatorSection.tsx | 22 | home.calculator | StringLiteral | battery |
| frontend/src/components/sections/CareersSection.tsx | 10 | home.careers | StringLiteral | Job Opportunities |
| frontend/src/components/sections/CareersSection.tsx | 11 | home.careers | StringLiteral | Engineers, technicians, sales |
| frontend/src/components/sections/CareersSection.tsx | 12 | home.careers | TemplateHead | mailto: |
| frontend/src/components/sections/CareersSection.tsx | 12 | home.careers | TemplateMiddle | ?subject= |
| frontend/src/components/sections/CareersSection.tsx | 12 | home.careers | StringLiteral | Job application |
| frontend/src/components/sections/CareersSection.tsx | 13 | home.careers | StringLiteral | scene_bess |
| frontend/src/components/sections/CareersSection.tsx | 16 | home.careers | StringLiteral | Our Values |
| frontend/src/components/sections/CareersSection.tsx | 17 | home.careers | StringLiteral | Integrity, engineering, innovation |
| frontend/src/components/sections/CareersSection.tsx | 18 | home.careers | StringLiteral | #about |
| frontend/src/components/sections/CareersSection.tsx | 19 | home.careers | StringLiteral | scene_solar |
| frontend/src/components/sections/CareersSection.tsx | 22 | home.careers | StringLiteral | Life at Solvix |
| frontend/src/components/sections/CareersSection.tsx | 23 | home.careers | StringLiteral | On rooftops and in panel shops |
| frontend/src/components/sections/CareersSection.tsx | 24 | home.careers | StringLiteral | #projects |
| frontend/src/components/sections/CareersSection.tsx | 25 | home.careers | StringLiteral | team_install |
| frontend/src/components/sections/CareersSection.tsx | 28 | home.careers | StringLiteral | Internships |
| frontend/src/components/sections/CareersSection.tsx | 29 | home.careers | StringLiteral | For engineering students |
| frontend/src/components/sections/CareersSection.tsx | 30 | home.careers | TemplateHead | mailto: |
| frontend/src/components/sections/CareersSection.tsx | 30 | home.careers | TemplateMiddle | ?subject= |
| frontend/src/components/sections/CareersSection.tsx | 30 | home.careers | StringLiteral | Internship application |
| frontend/src/components/sections/CareersSection.tsx | 31 | home.careers | StringLiteral | scene_wind |
| frontend/src/components/sections/CareersSection.tsx | 37 | home.careers | StringLiteral | careers |
| frontend/src/components/sections/CareersSection.tsx | 37 | home.careers | StringLiteral | soft |
| frontend/src/components/sections/CareersSection.tsx | 39 | home.careers | StringLiteral | Join Us |
| frontend/src/components/sections/CareersSection.tsx | 40 | home.careers | StringLiteral | Build India's |
| frontend/src/components/sections/CareersSection.tsx | 40 | home.careers | StringLiteral | clean-energy future |
| frontend/src/components/sections/CareersSection.tsx | 40 | home.careers | StringLiteral | with us. |
| frontend/src/components/sections/CareersSection.tsx | 43 | home.careers | TemplateHead | mailto: |
| frontend/src/components/sections/CareersSection.tsx | 43 | home.careers | TemplateMiddle | ?subject= |
| frontend/src/components/sections/CareersSection.tsx | 43 | home.careers | StringLiteral | Career at Solvix |
| frontend/src/components/sections/CareersSection.tsx | 45 | home.careers | JsxText | Send your CV |
| frontend/src/components/sections/CareersSection.tsx | 50 | home.careers | StringLiteral | grid grid-cols-2 gap-4 lg:grid-cols-4 |
| frontend/src/components/sections/CareersSection.tsx | 55 | home.careers | StringLiteral | group relative flex aspect-[3/4] items-end overflow-hidden rounded-lg text-white no-underline |
| frontend/src/components/sections/CareersSection.tsx | 60 | home.careers | StringLiteral | absolute inset-0 size-full |
| frontend/src/components/sections/CareersSection.tsx | 61 | home.careers | StringLiteral | (max-width: 1024px) 50vw, 25vw |
| frontend/src/components/sections/CareersSection.tsx | 62 | home.careers | StringLiteral | transition-transform duration-[700ms] group-hover:scale-[1.06] |
| frontend/src/components/sections/CareersSection.tsx | 65 | home.careers | StringLiteral | absolute inset-0 z-1 bg-[linear-gradient(180deg,rgba(10,27,51,0)_38%,rgba(10,27,51,0.9)_100%)] |
| frontend/src/components/sections/CareersSection.tsx | 66 | home.careers | StringLiteral | true |
| frontend/src/components/sections/CareersSection.tsx | 68 | home.careers | StringLiteral | relative z-2 p-5.5 font-display text-xl font-semibold |
| frontend/src/components/sections/CareersSection.tsx | 70 | home.careers | StringLiteral | block font-sans text-sm font-normal text-[#D6E0EE] |
| frontend/src/components/sections/CareersSection.tsx | 78 | home.careers | StringLiteral | mt-4.5 text-[13px] text-sub |
| frontend/src/components/sections/CareersSection.tsx | 79 | home.careers | JsxText | Send your CV to |
| frontend/src/components/sections/CareersSection.tsx | 80 | home.careers | TemplateHead | mailto: |
| frontend/src/components/sections/CareersSection.tsx | 80 | home.careers | StringLiteral | font-semibold |
| frontend/src/components/sections/ClientsSection.tsx | 7 | home.clients | StringLiteral | clients |
| frontend/src/components/sections/ClientsSection.tsx | 9 | home.clients | StringLiteral | Customers Served |
| frontend/src/components/sections/ClientsSection.tsx | 10 | home.clients | StringLiteral | Trusted by businesses |
| frontend/src/components/sections/ClientsSection.tsx | 10 | home.clients | StringLiteral | that matter. |
| frontend/src/components/sections/ClientsSection.tsx | 14 | home.clients | StringLiteral | rounded-lg border border-line bg-white p-[clamp(16px,4vw,48px)] |
| frontend/src/components/sections/ClientsSection.tsx | 16 | home.clients | StringLiteral | /assets/clients.png |
| frontend/src/components/sections/ClientsSection.tsx | 17 | home.clients | StringLiteral | Client logos: ABIS, IB Group, Avinash, Aparna Carbons, ASH, Hotel Central Park, Shakambari Aromatics, Shreem, Golden Arm India, URC, Blue Earth Group |
| frontend/src/components/sections/ClientsSection.tsx | 18 | home.clients | StringLiteral | lazy |
| frontend/src/components/sections/ClientsSection.tsx | 19 | home.clients | StringLiteral | async |
| frontend/src/components/sections/ClientsSection.tsx | 20 | home.clients | StringLiteral | h-auto w-full |
| frontend/src/components/sections/ContactSection.tsx | 1 | home.contact | StringLiteral | use client |
| frontend/src/components/sections/ContactSection.tsx | 19 | home.contact | StringLiteral | Rooftop solar for home |
| frontend/src/components/sections/ContactSection.tsx | 20 | home.contact | StringLiteral | Solar for business / industry |
| frontend/src/components/sections/ContactSection.tsx | 21 | home.contact | StringLiteral | Solar / electrical / electronics service |
| frontend/src/components/sections/ContactSection.tsx | 22 | home.contact | StringLiteral | Electrical panels |
| frontend/src/components/sections/ContactSection.tsx | 23 | home.contact | StringLiteral | LED / solar lighting |
| frontend/src/components/sections/ContactSection.tsx | 24 | home.contact | StringLiteral | Wind / hybrid system |
| frontend/src/components/sections/ContactSection.tsx | 25 | home.contact | StringLiteral | Technical consultancy |
| frontend/src/components/sections/ContactSection.tsx | 26 | home.contact | StringLiteral | Tyre-recovered carbon, oil or steel (GreenCarb) |
| frontend/src/components/sections/ContactSection.tsx | 27 | home.contact | StringLiteral | Material handling & automation |
| frontend/src/components/sections/ContactSection.tsx | 28 | home.contact | StringLiteral | Software, dashboards & IT |
| frontend/src/components/sections/ContactSection.tsx | 32 | home.contact | StringLiteral | Your enquiry is saved securely. WhatsApp follow-up is optional. |
| frontend/src/components/sections/ContactSection.tsx | 44 | home.contact | StringLiteral | name |
| frontend/src/components/sections/ContactSection.tsx | 45 | home.contact | StringLiteral | phone |
| frontend/src/components/sections/ContactSection.tsx | 47 | home.contact | StringLiteral | Please enter your name and phone number. |
| frontend/src/components/sections/ContactSection.tsx | 48 | home.contact | StringLiteral | Please enter your name and phone number. |
| frontend/src/components/sections/ContactSection.tsx | 53 | home.contact | StringLiteral | phone |
| frontend/src/components/sections/ContactSection.tsx | 54 | home.contact | StringLiteral | interest |
| frontend/src/components/sections/ContactSection.tsx | 55 | home.contact | StringLiteral | message |
| frontend/src/components/sections/ContactSection.tsx | 58 | home.contact | StringLiteral | /api/enquiries |
| frontend/src/components/sections/ContactSection.tsx | 64 | home.contact | TemplateHead | Enquiry |
| frontend/src/components/sections/ContactSection.tsx | 64 | home.contact | TemplateMiddle | Hi Solvix, I'm |
| frontend/src/components/sections/ContactSection.tsx | 64 | home.contact | TemplateMiddle | ( |
| frontend/src/components/sections/ContactSection.tsx | 64 | home.contact | TemplateMiddle | ). Interested in: |
| frontend/src/components/sections/ContactSection.tsx | 64 | home.contact | TemplateMiddle | . |
| frontend/src/components/sections/ContactSection.tsx | 65 | home.contact | TemplateMiddle | ?text= |
| frontend/src/components/sections/ContactSection.tsx | 66 | home.contact | TemplateHead | Your enquiry has been saved. Reference |
| frontend/src/components/sections/ContactSection.tsx | 66 | home.contact | LastTemplateToken | . |
| frontend/src/components/sections/ContactSection.tsx | 67 | home.contact | StringLiteral | Enquiry saved |
| frontend/src/components/sections/ContactSection.tsx | 67 | home.contact | TemplateHead | Reference |
| frontend/src/components/sections/ContactSection.tsx | 70 | home.contact | StringLiteral | Could not save your enquiry. Please try again. |
| frontend/src/components/sections/ContactSection.tsx | 72 | home.contact | StringLiteral | Enquiry not saved |
| frontend/src/components/sections/ContactSection.tsx | 79 | home.contact | StringLiteral | contact |
| frontend/src/components/sections/ContactSection.tsx | 79 | home.contact | StringLiteral | soft |
| frontend/src/components/sections/ContactSection.tsx | 80 | home.contact | StringLiteral | Contact Us |
| frontend/src/components/sections/ContactSection.tsx | 80 | home.contact | StringLiteral | Let's power |
| frontend/src/components/sections/ContactSection.tsx | 80 | home.contact | StringLiteral | your tomorrow. |
| frontend/src/components/sections/ContactSection.tsx | 82 | home.contact | StringLiteral | grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] |
| frontend/src/components/sections/ContactSection.tsx | 83 | home.contact | StringLiteral | min-w-0 |
| frontend/src/components/sections/ContactSection.tsx | 84 | home.contact | StringLiteral | grid gap-6 rounded-lg border border-line bg-white p-8 |
| frontend/src/components/sections/ContactSection.tsx | 86 | home.contact | StringLiteral | font-display text-[12.5px] font-semibold tracking-[0.16em] text-sub uppercase |
| frontend/src/components/sections/ContactSection.tsx | 87 | home.contact | JsxText | Call / WhatsApp |
| frontend/src/components/sections/ContactSection.tsx | 89 | home.contact | StringLiteral | mt-1.5 font-display text-[clamp(26px,3vw,36px)] font-bold text-ink |
| frontend/src/components/sections/ContactSection.tsx | 90 | home.contact | TemplateHead | tel: |
| frontend/src/components/sections/ContactSection.tsx | 90 | home.contact | StringLiteral | text-ink no-underline |
| frontend/src/components/sections/ContactSection.tsx | 94 | home.contact | StringLiteral | _blank |
| frontend/src/components/sections/ContactSection.tsx | 94 | home.contact | StringLiteral | noopener noreferrer |
| frontend/src/components/sections/ContactSection.tsx | 94 | home.contact | StringLiteral | text-ink no-underline |
| frontend/src/components/sections/ContactSection.tsx | 100 | home.contact | StringLiteral | font-display text-[12.5px] font-semibold tracking-[0.16em] text-sub uppercase |
| frontend/src/components/sections/ContactSection.tsx | 101 | home.contact | JsxText | Email |
| frontend/src/components/sections/ContactSection.tsx | 103 | home.contact | StringLiteral | mt-1.5 text-[17px] text-ink |
| frontend/src/components/sections/ContactSection.tsx | 104 | home.contact | TemplateHead | mailto: |
| frontend/src/components/sections/ContactSection.tsx | 108 | home.contact | StringLiteral | font-display text-[12.5px] font-semibold tracking-[0.16em] text-sub uppercase |
| frontend/src/components/sections/ContactSection.tsx | 109 | home.contact | JsxText | Office |
| frontend/src/components/sections/ContactSection.tsx | 111 | home.contact | StringLiteral | mt-1.5 text-[17px] text-ink |
| frontend/src/components/sections/ContactSection.tsx | 120 | home.contact | StringLiteral | min-w-0 |
| frontend/src/components/sections/ContactSection.tsx | 124 | home.contact | StringLiteral | rounded-lg border border-line bg-white p-8 |
| frontend/src/components/sections/ContactSection.tsx | 128 | home.contact | StringLiteral | mb-4.5 flex flex-col gap-2 |
| frontend/src/components/sections/ContactSection.tsx | 129 | home.contact | StringLiteral | c-name |
| frontend/src/components/sections/ContactSection.tsx | 129 | home.contact | StringLiteral | font-display text-[15px] font-semibold text-ink |
| frontend/src/components/sections/ContactSection.tsx | 130 | home.contact | JsxText | Your name * |
| frontend/src/components/sections/ContactSection.tsx | 132 | home.contact | StringLiteral | c-name |
| frontend/src/components/sections/ContactSection.tsx | 132 | home.contact | StringLiteral | name |
| frontend/src/components/sections/ContactSection.tsx | 132 | home.contact | StringLiteral | name |
| frontend/src/components/sections/ContactSection.tsx | 135 | home.contact | StringLiteral | mb-4.5 flex flex-col gap-2 |
| frontend/src/components/sections/ContactSection.tsx | 136 | home.contact | StringLiteral | c-phone |
| frontend/src/components/sections/ContactSection.tsx | 136 | home.contact | StringLiteral | font-display text-[15px] font-semibold text-ink |
| frontend/src/components/sections/ContactSection.tsx | 137 | home.contact | JsxText | Phone * |
| frontend/src/components/sections/ContactSection.tsx | 140 | home.contact | StringLiteral | c-phone |
| frontend/src/components/sections/ContactSection.tsx | 141 | home.contact | StringLiteral | phone |
| frontend/src/components/sections/ContactSection.tsx | 142 | home.contact | StringLiteral | tel |
| frontend/src/components/sections/ContactSection.tsx | 143 | home.contact | StringLiteral | tel |
| frontend/src/components/sections/ContactSection.tsx | 148 | home.contact | StringLiteral | mb-4.5 flex flex-col gap-2 |
| frontend/src/components/sections/ContactSection.tsx | 149 | home.contact | StringLiteral | c-interest |
| frontend/src/components/sections/ContactSection.tsx | 149 | home.contact | StringLiteral | font-display text-[15px] font-semibold text-ink |
| frontend/src/components/sections/ContactSection.tsx | 150 | home.contact | JsxText | I&apos;m interested in |
| frontend/src/components/sections/ContactSection.tsx | 152 | home.contact | StringLiteral | c-interest |
| frontend/src/components/sections/ContactSection.tsx | 152 | home.contact | StringLiteral | interest |
| frontend/src/components/sections/ContactSection.tsx | 155 | home.contact | StringLiteral | mb-4.5 flex flex-col gap-2 |
| frontend/src/components/sections/ContactSection.tsx | 156 | home.contact | StringLiteral | c-message |
| frontend/src/components/sections/ContactSection.tsx | 156 | home.contact | StringLiteral | font-display text-[15px] font-semibold text-ink |
| frontend/src/components/sections/ContactSection.tsx | 157 | home.contact | JsxText | Message |
| frontend/src/components/sections/ContactSection.tsx | 160 | home.contact | StringLiteral | c-message |
| frontend/src/components/sections/ContactSection.tsx | 161 | home.contact | StringLiteral | message |
| frontend/src/components/sections/ContactSection.tsx | 162 | home.contact | StringLiteral | City, roof size, monthly bill… |
| frontend/src/components/sections/ContactSection.tsx | 163 | home.contact | StringLiteral | h-auto min-h-25 resize-y |
| frontend/src/components/sections/ContactSection.tsx | 167 | home.contact | StringLiteral | submit |
| frontend/src/components/sections/ContactSection.tsx | 167 | home.contact | StringLiteral | rounded-full px-6 py-6 text-[15px] |
| frontend/src/components/sections/ContactSection.tsx | 168 | home.contact | StringLiteral | true |
| frontend/src/components/sections/ContactSection.tsx | 169 | home.contact | StringLiteral | Saving… |
| frontend/src/components/sections/ContactSection.tsx | 169 | home.contact | StringLiteral | Send enquiry |
| frontend/src/components/sections/ContactSection.tsx | 174 | home.contact | StringLiteral | mt-3 text-[13px] |
| frontend/src/components/sections/ContactSection.tsx | 175 | home.contact | StringLiteral | font-semibold text-destructive |
| frontend/src/components/sections/ContactSection.tsx | 175 | home.contact | StringLiteral | text-sub |
| frontend/src/components/sections/ContactSection.tsx | 177 | home.contact | StringLiteral | polite |
| frontend/src/components/sections/ContactSection.tsx | 182 | home.contact | StringLiteral | _blank |
| frontend/src/components/sections/ContactSection.tsx | 182 | home.contact | StringLiteral | noopener noreferrer |
| frontend/src/components/sections/ContactSection.tsx | 182 | home.contact | StringLiteral | mt-3 inline-block font-semibold underline |
| frontend/src/components/sections/ContactSection.tsx | 183 | home.contact | JsxText | Follow up on WhatsApp |
| frontend/src/components/sections/FilmSection.tsx | 7 | home.film | StringLiteral | /assets/optimized/video_hybrid-poster.jpg |
| frontend/src/components/sections/FilmSection.tsx | 8 | home.film | StringLiteral | /assets/solvix_film.mp4 |
| frontend/src/components/sections/FilmSection.tsx | 22 | home.film | StringLiteral | film |
| frontend/src/components/sections/FilmSection.tsx | 23 | home.film | StringLiteral | section-y relative scroll-mt-[76px] overflow-hidden bg-ink text-[#C9D5E6] |
| frontend/src/components/sections/FilmSection.tsx | 27 | home.film | StringLiteral | bg_dark_grid |
| frontend/src/components/sections/FilmSection.tsx | 29 | home.film | StringLiteral | pointer-events-none absolute inset-0 size-full opacity-60 |
| frontend/src/components/sections/FilmSection.tsx | 32 | home.film | StringLiteral | pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,var(--ink)_0%,rgba(10,27,51,0.75)_55%,rgba(10,27,51,0.45)_100%)] |
| frontend/src/components/sections/FilmSection.tsx | 33 | home.film | StringLiteral | true |
| frontend/src/components/sections/FilmSection.tsx | 36 | home.film | StringLiteral | wrap relative |
| frontend/src/components/sections/FilmSection.tsx | 38 | home.film | StringLiteral | Watch |
| frontend/src/components/sections/FilmSection.tsx | 39 | home.film | StringLiteral | Solvix |
| frontend/src/components/sections/FilmSection.tsx | 39 | home.film | StringLiteral | in 30 seconds. |
| frontend/src/components/sections/FilmSection.tsx | 40 | home.film | StringLiteral | Solar, storage, wind, electrical and lighting — one partner from survey to lifetime service. |
| frontend/src/components/sections/FilmSection.tsx | 45 | home.film | StringLiteral | relative overflow-hidden rounded-xl bg-black shadow-[0_30px_60px_rgba(0,0,0,0.45)] |
| frontend/src/components/sections/FilmSection.tsx | 50 | home.film | StringLiteral | none |
| frontend/src/components/sections/FilmSection.tsx | 54 | home.film | StringLiteral | block aspect-video w-full scale-[1.05] bg-black |
| frontend/src/components/sections/FilmSection.tsx | 56 | home.film | StringLiteral | video/mp4 |
| frontend/src/components/sections/FilmSection.tsx | 57 | home.film | JsxText | Your browser can&apos;t play this video. |
| frontend/src/components/sections/FilmSection.tsx | 62 | home.film | StringLiteral | button |
| frontend/src/components/sections/FilmSection.tsx | 64 | home.film | StringLiteral | Play the Solvix film |
| frontend/src/components/sections/FilmSection.tsx | 65 | home.film | StringLiteral | group absolute inset-0 grid cursor-pointer place-items-center bg-ink/25 transition-colors hover:bg-ink/10 |
| frontend/src/components/sections/FilmSection.tsx | 67 | home.film | StringLiteral | grid size-20 place-items-center rounded-full bg-white/95 text-ink shadow-[0_12px_30px_rgba(0,0,0,0.35)] transition-transform duration-300 group-hover:scale-110 sm:size-24 |
| frontend/src/components/sections/FilmSection.tsx | 68 | home.film | StringLiteral | ml-1 size-8 fill-current sm:size-9 |
| frontend/src/components/sections/FilmSection.tsx | 68 | home.film | StringLiteral | true |
| frontend/src/components/sections/FutureSection.tsx | 6 | home.future | StringLiteral | 2030 |
| frontend/src/components/sections/FutureSection.tsx | 6 | home.future | StringLiteral | 500 GW non-fossil power capacity target |
| frontend/src/components/sections/FutureSection.tsx | 8 | home.future | StringLiteral | 2030 |
| frontend/src/components/sections/FutureSection.tsx | 9 | home.future | StringLiteral | 5 million tonnes a year green hydrogen target (National Green Hydrogen Mission) |
| frontend/src/components/sections/FutureSection.tsx | 11 | home.future | StringLiteral | 2047 |
| frontend/src/components/sections/FutureSection.tsx | 11 | home.future | StringLiteral | Energy independence goal for a developed India |
| frontend/src/components/sections/FutureSection.tsx | 12 | home.future | StringLiteral | 2070 |
| frontend/src/components/sections/FutureSection.tsx | 12 | home.future | StringLiteral | Net-zero emissions commitment |
| frontend/src/components/sections/FutureSection.tsx | 17 | home.future | StringLiteral | 01 |
| frontend/src/components/sections/FutureSection.tsx | 18 | home.future | StringLiteral | Battery storage everywhere |
| frontend/src/components/sections/FutureSection.tsx | 19 | home.future | StringLiteral | Solar is cheapest at noon, demand peaks after sunset. Batteries move the sun's energy into the evening for homes, factories and the grid. |
| frontend/src/components/sections/FutureSection.tsx | 21 | home.future | StringLiteral | BESS sizing, installation and thermal management from our own battery-cooling research. |
| frontend/src/components/sections/FutureSection.tsx | 24 | home.future | StringLiteral | 02 |
| frontend/src/components/sections/FutureSection.tsx | 25 | home.future | StringLiteral | Green hydrogen |
| frontend/src/components/sections/FutureSection.tsx | 26 | home.future | StringLiteral | Hydrogen made with renewable power can clean up steel, fertiliser and refining — industries that electricity alone can't reach. |
| frontend/src/components/sections/FutureSection.tsx | 27 | home.future | StringLiteral | feasibility studies and the renewable power plants that feed electrolysers. |
| frontend/src/components/sections/FutureSection.tsx | 30 | home.future | StringLiteral | 03 |
| frontend/src/components/sections/FutureSection.tsx | 31 | home.future | StringLiteral | Agrivoltaics & PM-KUSUM |
| frontend/src/components/sections/FutureSection.tsx | 32 | home.future | StringLiteral | Solar on farmland and pumps lets farmers grow crops and sell power from the same acre. |
| frontend/src/components/sections/FutureSection.tsx | 33 | home.future | StringLiteral | land-wise plant design and ground-mounted EPC — try the land calculator. |
| frontend/src/components/sections/FutureSection.tsx | 36 | home.future | StringLiteral | 04 |
| frontend/src/components/sections/FutureSection.tsx | 37 | home.future | StringLiteral | EV charging on solar |
| frontend/src/components/sections/FutureSection.tsx | 38 | home.future | StringLiteral | Electric two-wheelers, cars and fleets are growing fast. Charging them from rooftop solar cuts both fuel and power bills. |
| frontend/src/components/sections/FutureSection.tsx | 39 | home.future | StringLiteral | solar-plus-storage chargers for homes, offices and fleets. |
| frontend/src/components/sections/FutureSection.tsx | 42 | home.future | StringLiteral | 05 |
| frontend/src/components/sections/FutureSection.tsx | 43 | home.future | StringLiteral | Smart grids & monitoring |
| frontend/src/components/sections/FutureSection.tsx | 44 | home.future | StringLiteral | Smart meters, inverter data and dashboards show exactly what every panel and battery is doing, and flag faults before they cost you. |
| frontend/src/components/sections/FutureSection.tsx | 45 | home.future | StringLiteral | plant monitoring, MIS and Power BI dashboards. |
| frontend/src/components/sections/FutureSection.tsx | 48 | home.future | StringLiteral | 06 |
| frontend/src/components/sections/FutureSection.tsx | 49 | home.future | StringLiteral | Hybrid & round-the-clock power |
| frontend/src/components/sections/FutureSection.tsx | 50 | home.future | StringLiteral | Combining solar, wind and storage delivers clean power through the day, the night and the monsoon. |
| frontend/src/components/sections/FutureSection.tsx | 51 | home.future | StringLiteral | solar–wind hybrid plants and mobile battery units that replace diesel gensets. |
| frontend/src/components/sections/FutureSection.tsx | 58 | home.future | StringLiteral | future |
| frontend/src/components/sections/FutureSection.tsx | 59 | home.future | StringLiteral | section-y relative scroll-mt-[76px] overflow-hidden bg-ink text-[#C9D5E6] |
| frontend/src/components/sections/FutureSection.tsx | 62 | home.future | StringLiteral | bg_dark_grid |
| frontend/src/components/sections/FutureSection.tsx | 64 | home.future | StringLiteral | pointer-events-none absolute inset-0 size-full scale-x-[-1] opacity-45 |
| frontend/src/components/sections/FutureSection.tsx | 67 | home.future | StringLiteral | pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,var(--ink)_0%,rgba(10,27,51,0.88)_45%,rgba(10,27,51,0.58)_100%)] |
| frontend/src/components/sections/FutureSection.tsx | 68 | home.future | StringLiteral | true |
| frontend/src/components/sections/FutureSection.tsx | 71 | home.future | StringLiteral | wrap relative |
| frontend/src/components/sections/FutureSection.tsx | 73 | home.future | StringLiteral | Energy of Tomorrow |
| frontend/src/components/sections/FutureSection.tsx | 74 | home.future | StringLiteral | Where India's energy is going, |
| frontend/src/components/sections/FutureSection.tsx | 74 | home.future | StringLiteral | and how we get you there. |
| frontend/src/components/sections/FutureSection.tsx | 75 | home.future | StringLiteral | Six shifts that will reshape how India makes, stores and uses power this decade — and what Solvix offers in each. |
| frontend/src/components/sections/FutureSection.tsx | 81 | home.future | StringLiteral | mb-11 grid grid-cols-2 gap-y-5 border-t border-white/20 lg:grid-cols-4 |
| frontend/src/components/sections/FutureSection.tsx | 85 | home.future | StringLiteral | relative pt-5.5 pr-5 |
| frontend/src/components/sections/FutureSection.tsx | 87 | home.future | StringLiteral | absolute -top-[5px] left-0 size-[9px] rounded-full bg-sun |
| frontend/src/components/sections/FutureSection.tsx | 88 | home.future | StringLiteral | true |
| frontend/src/components/sections/FutureSection.tsx | 90 | home.future | StringLiteral | block font-display text-3xl font-bold text-white |
| frontend/src/components/sections/FutureSection.tsx | 91 | home.future | StringLiteral | text-[14.5px] text-[#B5C3D8] |
| frontend/src/components/sections/FutureSection.tsx | 96 | home.future | StringLiteral | grid gap-4 md:grid-cols-2 lg:grid-cols-3 |
| frontend/src/components/sections/FutureSection.tsx | 100 | home.future | StringLiteral | flex flex-col gap-2.5 rounded-lg border border-white/10 bg-white/4 p-7 transition-colors duration-200 hover:border-white/25 hover:bg-white/7 |
| frontend/src/components/sections/FutureSection.tsx | 102 | home.future | StringLiteral | font-display text-[13px] font-semibold tracking-[0.14em] text-amber-ink |
| frontend/src/components/sections/FutureSection.tsx | 105 | home.future | StringLiteral | text-[22px] font-semibold text-white |
| frontend/src/components/sections/FutureSection.tsx | 106 | home.future | StringLiteral | text-[15px] text-[#B5C3D8] |
| frontend/src/components/sections/FutureSection.tsx | 107 | home.future | StringLiteral | mt-auto border-t border-white/12 pt-3.5 text-[#DCE6F3] |
| frontend/src/components/sections/FutureSection.tsx | 108 | home.future | StringLiteral | font-semibold text-[#7FB4FF] |
| frontend/src/components/sections/FutureSection.tsx | 108 | home.future | JsxText | Solvix: |
| frontend/src/components/sections/hero/theme.css | 6 | home.theme | StringLiteral | bg-gold/20 bg-navy-800 bg-navy-900 bg-navy-900/20 bg-navy-900/65 border-gold/40 fill-gold fill-gold/10 fill-navy-800/20 focus-visible:ring-gold focus-visible:ring-offset-navy-900 from-gold/0 from-navy-800 from-navy-900 from-navy-900/90 group-hover:border-gold hover:border-gold md:bg-navy-900/30 stroke-gold text-gold text-navy-900 to-gold/0 to-navy-900 via-gold/30 via-navy-900/10 via-navy-900/50 |
| frontend/src/components/sections/HeroSection.tsx | 14 | home.hero | StringLiteral | M 20 76 Q 140 -18 260 76 |
| frontend/src/components/sections/HeroSection.tsx | 16 | home.hero | StringLiteral | focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-4 focus-visible:ring-offset-navy-900 |
| frontend/src/components/sections/HeroSection.tsx | 20 | home.hero | StringLiteral | undefined |
| frontend/src/components/sections/HeroSection.tsx | 20 | home.hero | StringLiteral | (prefers-reduced-motion: reduce) |
| frontend/src/components/sections/HeroSection.tsx | 23 | home.hero | StringLiteral | (prefers-reduced-motion: reduce) |
| frontend/src/components/sections/HeroSection.tsx | 25 | home.hero | StringLiteral | change |
| frontend/src/components/sections/HeroSection.tsx | 26 | home.hero | StringLiteral | change |
| frontend/src/components/sections/HeroSection.tsx | 43 | home.hero | StringLiteral | pointer-events-none absolute inset-0 z-20 hidden md:block motion-reduce:hidden |
| frontend/src/components/sections/HeroSection.tsx | 43 | home.hero | StringLiteral | Upcoming slides |
| frontend/src/components/sections/HeroSection.tsx | 44 | home.hero | StringLiteral | wrap relative h-full |
| frontend/src/components/sections/HeroSection.tsx | 45 | home.hero | StringLiteral | absolute top-1/2 right-[12%] h-[300px] w-[225px] -translate-y-1/2 [perspective:1400px] lg:right-[8%] lg:h-[390px] lg:w-[290px] xl:h-[430px] xl:w-[320px] |
| frontend/src/components/sections/HeroSection.tsx | 46 | home.hero | StringLiteral | relative size-full [transform-style:preserve-3d] |
| frontend/src/components/sections/HeroSection.tsx | 55 | home.hero | StringLiteral | button |
| frontend/src/components/sections/HeroSection.tsx | 57 | home.hero | TemplateHead | Go to slide |
| frontend/src/components/sections/HeroSection.tsx | 57 | home.hero | TemplateMiddle | : |
| frontend/src/components/sections/HeroSection.tsx | 63 | home.hero | StringLiteral | pointer-events-auto absolute inset-0 cursor-pointer overflow-hidden rounded-2xl border border-gold/40 bg-white/5 text-left shadow-2xl backdrop-blur-md |
| frontend/src/components/sections/HeroSection.tsx | 64 | home.hero | StringLiteral | invisible pointer-events-none |
| frontend/src/components/sections/HeroSection.tsx | 65 | home.hero | StringLiteral | hidden lg:block |
| frontend/src/components/sections/HeroSection.tsx | 69 | home.hero | TemplateHead | translate3d( |
| frontend/src/components/sections/HeroSection.tsx | 69 | home.hero | TemplateMiddle | px, |
| frontend/src/components/sections/HeroSection.tsx | 69 | home.hero | TemplateMiddle | px, |
| frontend/src/components/sections/HeroSection.tsx | 69 | home.hero | TemplateMiddle | px) rotateY( |
| frontend/src/components/sections/HeroSection.tsx | 69 | home.hero | TemplateMiddle | deg) scale( |
| frontend/src/components/sections/HeroSection.tsx | 69 | home.hero | LastTemplateToken | ) |
| frontend/src/components/sections/HeroSection.tsx | 74 | home.hero | StringLiteral | absolute inset-0 bg-gradient-to-br from-navy-800 to-navy-900 |
| frontend/src/components/sections/HeroSection.tsx | 76 | home.hero | StringLiteral | lazy |
| frontend/src/components/sections/HeroSection.tsx | 76 | home.hero | StringLiteral | async |
| frontend/src/components/sections/HeroSection.tsx | 76 | home.hero | StringLiteral | absolute inset-0 size-full object-cover opacity-85 |
| frontend/src/components/sections/HeroSection.tsx | 77 | home.hero | StringLiteral | absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/10 to-transparent |
| frontend/src/components/sections/HeroSection.tsx | 78 | home.hero | StringLiteral | absolute inset-x-0 bottom-0 p-5 lg:p-7 |
| frontend/src/components/sections/HeroSection.tsx | 79 | home.hero | StringLiteral | mb-3 block text-xs font-semibold tracking-[0.2em] text-gold |
| frontend/src/components/sections/HeroSection.tsx | 79 | home.hero | StringLiteral | 0 |
| frontend/src/components/sections/HeroSection.tsx | 80 | home.hero | StringLiteral | block font-display text-lg leading-snug font-light text-white lg:text-2xl |
| frontend/src/components/sections/HeroSection.tsx | 81 | home.hero | StringLiteral | block font-bold |
| frontend/src/components/sections/HeroSection.tsx | 83 | home.hero | StringLiteral | mt-4 block text-xs text-white/75 |
| frontend/src/components/sections/HeroSection.tsx | 83 | home.hero | JsxText | Explore this story |
| frontend/src/components/sections/HeroSection.tsx | 83 | home.hero | StringLiteral | true |
| frontend/src/components/sections/HeroSection.tsx | 83 | home.hero | JsxText | ↗ |
| frontend/src/components/sections/HeroSection.tsx | 108 | home.hero | StringLiteral | [data-arc-track] |
| frontend/src/components/sections/HeroSection.tsx | 109 | home.hero | StringLiteral | [data-arc-fill] |
| frontend/src/components/sections/HeroSection.tsx | 110 | home.hero | StringLiteral | [data-orb] |
| frontend/src/components/sections/HeroSection.tsx | 113 | home.hero | StringLiteral | [data-arc-node] |
| frontend/src/components/sections/HeroSection.tsx | 115 | home.hero | LastTemplateToken | % |
| frontend/src/components/sections/HeroSection.tsx | 115 | home.hero | LastTemplateToken | % |
| frontend/src/components/sections/HeroSection.tsx | 120 | home.hero | TemplateHead | translate( |
| frontend/src/components/sections/HeroSection.tsx | 120 | home.hero | LastTemplateToken | ) |
| frontend/src/components/sections/HeroSection.tsx | 127 | home.hero | StringLiteral | power2.inOut |
| frontend/src/components/sections/HeroSection.tsx | 130 | home.hero | StringLiteral | [data-moon] |
| frontend/src/components/sections/HeroSection.tsx | 134 | home.hero | StringLiteral | [data-counter] |
| frontend/src/components/sections/HeroSection.tsx | 135 | home.hero | StringLiteral | power3.out |
| frontend/src/components/sections/HeroSection.tsx | 142 | home.hero | StringLiteral | flex min-w-0 items-center gap-1 md:gap-5 |
| frontend/src/components/sections/HeroSection.tsx | 143 | home.hero | StringLiteral | relative aspect-[35/13] w-28 shrink-0 md:w-[240px] |
| frontend/src/components/sections/HeroSection.tsx | 143 | home.hero | StringLiteral | group |
| frontend/src/components/sections/HeroSection.tsx | 143 | home.hero | StringLiteral | Choose a slide along the day-to-night arc |
| frontend/src/components/sections/HeroSection.tsx | 144 | home.hero | StringLiteral | 0 0 280 104 |
| frontend/src/components/sections/HeroSection.tsx | 144 | home.hero | StringLiteral | pointer-events-none absolute inset-0 size-full overflow-visible |
| frontend/src/components/sections/HeroSection.tsx | 144 | home.hero | StringLiteral | true |
| frontend/src/components/sections/HeroSection.tsx | 145 | home.hero | StringLiteral | none |
| frontend/src/components/sections/HeroSection.tsx | 145 | home.hero | StringLiteral | stroke-white/30 |
| frontend/src/components/sections/HeroSection.tsx | 145 | home.hero | StringLiteral | 1 |
| frontend/src/components/sections/HeroSection.tsx | 146 | home.hero | StringLiteral | none |
| frontend/src/components/sections/HeroSection.tsx | 146 | home.hero | StringLiteral | stroke-gold |
| frontend/src/components/sections/HeroSection.tsx | 146 | home.hero | StringLiteral | 1.5 |
| frontend/src/components/sections/HeroSection.tsx | 146 | home.hero | StringLiteral | 1000 |
| frontend/src/components/sections/HeroSection.tsx | 146 | home.hero | StringLiteral | 1000 |
| frontend/src/components/sections/HeroSection.tsx | 147 | home.hero | StringLiteral | translate(20 76) |
| frontend/src/components/sections/HeroSection.tsx | 148 | home.hero | StringLiteral | 15 |
| frontend/src/components/sections/HeroSection.tsx | 148 | home.hero | StringLiteral | fill-gold/10 |
| frontend/src/components/sections/HeroSection.tsx | 149 | home.hero | StringLiteral | 6 |
| frontend/src/components/sections/HeroSection.tsx | 149 | home.hero | StringLiteral | fill-gold |
| frontend/src/components/sections/HeroSection.tsx | 149 | home.hero | StringLiteral | drop-shadow(0 0 7px var(--color-gold)) |
| frontend/src/components/sections/HeroSection.tsx | 150 | home.hero | StringLiteral | 0 |
| frontend/src/components/sections/HeroSection.tsx | 151 | home.hero | StringLiteral | 6 |
| frontend/src/components/sections/HeroSection.tsx | 151 | home.hero | StringLiteral | fill-white |
| frontend/src/components/sections/HeroSection.tsx | 152 | home.hero | StringLiteral | -2 |
| frontend/src/components/sections/HeroSection.tsx | 152 | home.hero | StringLiteral | -1 |
| frontend/src/components/sections/HeroSection.tsx | 152 | home.hero | StringLiteral | 1.5 |
| frontend/src/components/sections/HeroSection.tsx | 152 | home.hero | StringLiteral | fill-navy-800/20 |
| frontend/src/components/sections/HeroSection.tsx | 153 | home.hero | StringLiteral | 2 |
| frontend/src/components/sections/HeroSection.tsx | 153 | home.hero | StringLiteral | 2 |
| frontend/src/components/sections/HeroSection.tsx | 153 | home.hero | StringLiteral | 1 |
| frontend/src/components/sections/HeroSection.tsx | 153 | home.hero | StringLiteral | fill-navy-800/20 |
| frontend/src/components/sections/HeroSection.tsx | 155 | home.hero | StringLiteral | 11 |
| frontend/src/components/sections/HeroSection.tsx | 155 | home.hero | StringLiteral | none |
| frontend/src/components/sections/HeroSection.tsx | 155 | home.hero | StringLiteral | stroke-white/25 |
| frontend/src/components/sections/HeroSection.tsx | 155 | home.hero | StringLiteral | 1 |
| frontend/src/components/sections/HeroSection.tsx | 156 | home.hero | StringLiteral | 11 |
| frontend/src/components/sections/HeroSection.tsx | 156 | home.hero | StringLiteral | rotate(-90) |
| frontend/src/components/sections/HeroSection.tsx | 156 | home.hero | StringLiteral | none |
| frontend/src/components/sections/HeroSection.tsx | 156 | home.hero | StringLiteral | stroke-gold |
| frontend/src/components/sections/HeroSection.tsx | 156 | home.hero | StringLiteral | 1.7 |
| frontend/src/components/sections/HeroSection.tsx | 156 | home.hero | StringLiteral | round |
| frontend/src/components/sections/HeroSection.tsx | 166 | home.hero | StringLiteral | button |
| frontend/src/components/sections/HeroSection.tsx | 167 | home.hero | TemplateMiddle | — slide |
| frontend/src/components/sections/HeroSection.tsx | 168 | home.hero | StringLiteral | step |
| frontend/src/components/sections/HeroSection.tsx | 171 | home.hero | StringLiteral | absolute grid size-7 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full md:size-8 |
| frontend/src/components/sections/HeroSection.tsx | 172 | home.hero | LastTemplateToken | % |
| frontend/src/components/sections/HeroSection.tsx | 172 | home.hero | LastTemplateToken | % |
| frontend/src/components/sections/HeroSection.tsx | 174 | home.hero | StringLiteral | true |
| frontend/src/components/sections/HeroSection.tsx | 174 | home.hero | StringLiteral | size-1.5 rounded-full transition-colors motion-reduce:transition-none |
| frontend/src/components/sections/HeroSection.tsx | 174 | home.hero | StringLiteral | bg-transparent |
| frontend/src/components/sections/HeroSection.tsx | 174 | home.hero | StringLiteral | bg-white/70 |
| frontend/src/components/sections/HeroSection.tsx | 179 | home.hero | StringLiteral | true |
| frontend/src/components/sections/HeroSection.tsx | 179 | home.hero | StringLiteral | flex shrink-0 items-center gap-1 font-display text-xs whitespace-nowrap text-white/70 tabular-nums md:gap-2 md:text-sm |
| frontend/src/components/sections/HeroSection.tsx | 180 | home.hero | StringLiteral | block h-[1.4em] overflow-hidden text-white |
| frontend/src/components/sections/HeroSection.tsx | 180 | home.hero | StringLiteral | block |
| frontend/src/components/sections/HeroSection.tsx | 180 | home.hero | StringLiteral | 0 |
| frontend/src/components/sections/HeroSection.tsx | 181 | home.hero | JsxText | / |
| frontend/src/components/sections/HeroSection.tsx | 181 | home.hero | StringLiteral | 0 |
| frontend/src/components/sections/HeroSection.tsx | 188 | home.hero | StringLiteral | true |
| frontend/src/components/sections/HeroSection.tsx | 188 | home.hero | StringLiteral | pointer-events-none absolute -inset-y-1/2 left-0 z-30 w-[22%] rotate-[25deg] bg-gradient-to-r from-transparent via-gold/30 to-transparent opacity-0 blur-lg motion-reduce:hidden |
| frontend/src/components/sections/HeroSection.tsx | 189 | home.hero | StringLiteral | mx-auto h-full w-[14%] bg-gradient-to-r from-gold/0 via-white/80 to-gold/0 blur-sm |
| frontend/src/components/sections/HeroSection.tsx | 198 | home.hero | StringLiteral | undefined |
| frontend/src/components/sections/HeroSection.tsx | 222 | home.hero | TemplateHead | [data-panel-index=" |
| frontend/src/components/sections/HeroSection.tsx | 222 | home.hero | LastTemplateToken | "] |
| frontend/src/components/sections/HeroSection.tsx | 225 | home.hero | StringLiteral | aria-hidden |
| frontend/src/components/sections/HeroSection.tsx | 225 | home.hero | StringLiteral | true |
| frontend/src/components/sections/HeroSection.tsx | 237 | home.hero | StringLiteral | visibilitychange |
| frontend/src/components/sections/HeroSection.tsx | 238 | home.hero | StringLiteral | visibilitychange |
| frontend/src/components/sections/HeroSection.tsx | 281 | home.hero | TemplateHead | [data-media=" |
| frontend/src/components/sections/HeroSection.tsx | 281 | home.hero | LastTemplateToken | "] |
| frontend/src/components/sections/HeroSection.tsx | 282 | home.hero | TemplateHead | [data-content=" |
| frontend/src/components/sections/HeroSection.tsx | 282 | home.hero | LastTemplateToken | "] |
| frontend/src/components/sections/HeroSection.tsx | 283 | home.hero | TemplateHead | [data-media=" |
| frontend/src/components/sections/HeroSection.tsx | 283 | home.hero | LastTemplateToken | "] |
| frontend/src/components/sections/HeroSection.tsx | 284 | home.hero | TemplateHead | [data-content=" |
| frontend/src/components/sections/HeroSection.tsx | 284 | home.hero | LastTemplateToken | "] |
| frontend/src/components/sections/HeroSection.tsx | 285 | home.hero | StringLiteral | [data-light-sweep] |
| frontend/src/components/sections/HeroSection.tsx | 286 | home.hero | StringLiteral | [data-promotion] |
| frontend/src/components/sections/HeroSection.tsx | 288 | home.hero | StringLiteral | [data-media], [data-content] |
| frontend/src/components/sections/HeroSection.tsx | 288 | home.hero | StringLiteral | clipPath,transform |
| frontend/src/components/sections/HeroSection.tsx | 300 | home.hero | StringLiteral | power2.inOut |
| frontend/src/components/sections/HeroSection.tsx | 303 | home.hero | StringLiteral | polygon(0 0, 0 0, 0 100%, 0 100%) |
| frontend/src/components/sections/HeroSection.tsx | 304 | home.hero | StringLiteral | polygon(0 0, 120% 0, 100% 100%, 0 100%) |
| frontend/src/components/sections/HeroSection.tsx | 304 | home.hero | StringLiteral | power2.inOut |
| frontend/src/components/sections/HeroSection.tsx | 307 | home.hero | StringLiteral | power2.inOut |
| frontend/src/components/sections/HeroSection.tsx | 315 | home.hero | StringLiteral | power3.inOut |
| frontend/src/components/sections/HeroSection.tsx | 320 | home.hero | StringLiteral | [data-headline-line] |
| frontend/src/components/sections/HeroSection.tsx | 321 | home.hero | StringLiteral | [data-detail] |
| frontend/src/components/sections/HeroSection.tsx | 324 | home.hero | StringLiteral | power3.out |
| frontend/src/components/sections/HeroSection.tsx | 327 | home.hero | StringLiteral | [data-grade-warm] |
| frontend/src/components/sections/HeroSection.tsx | 328 | home.hero | StringLiteral | [data-grade-night] |
| frontend/src/components/sections/HeroSection.tsx | 330 | home.hero | StringLiteral | [data-panel-index] |
| frontend/src/components/sections/HeroSection.tsx | 337 | home.hero | StringLiteral | power3.inOut |
| frontend/src/components/sections/HeroSection.tsx | 344 | home.hero | StringLiteral | [data-autoplay-ring] |
| frontend/src/components/sections/HeroSection.tsx | 347 | home.hero | StringLiteral | none |
| frontend/src/components/sections/HeroSection.tsx | 363 | home.hero | StringLiteral | (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) |
| frontend/src/components/sections/HeroSection.tsx | 364 | home.hero | StringLiteral | [data-stack-parallax] |
| frontend/src/components/sections/HeroSection.tsx | 365 | home.hero | StringLiteral | [data-headline-parallax] |
| frontend/src/components/sections/HeroSection.tsx | 366 | home.hero | StringLiteral | x |
| frontend/src/components/sections/HeroSection.tsx | 366 | home.hero | StringLiteral | power3.out |
| frontend/src/components/sections/HeroSection.tsx | 367 | home.hero | StringLiteral | y |
| frontend/src/components/sections/HeroSection.tsx | 367 | home.hero | StringLiteral | power3.out |
| frontend/src/components/sections/HeroSection.tsx | 368 | home.hero | StringLiteral | x |
| frontend/src/components/sections/HeroSection.tsx | 368 | home.hero | StringLiteral | power3.out |
| frontend/src/components/sections/HeroSection.tsx | 369 | home.hero | StringLiteral | y |
| frontend/src/components/sections/HeroSection.tsx | 369 | home.hero | StringLiteral | power3.out |
| frontend/src/components/sections/HeroSection.tsx | 378 | home.hero | StringLiteral | pointermove |
| frontend/src/components/sections/HeroSection.tsx | 379 | home.hero | StringLiteral | pointerleave |
| frontend/src/components/sections/HeroSection.tsx | 381 | home.hero | StringLiteral | pointermove |
| frontend/src/components/sections/HeroSection.tsx | 382 | home.hero | StringLiteral | pointerleave |
| frontend/src/components/sections/HeroSection.tsx | 391 | home.hero | StringLiteral | relative isolate h-[calc(100dvh-77px)] min-h-[560px] w-full touch-pan-y overflow-hidden bg-navy-900 text-white |
| frontend/src/components/sections/HeroSection.tsx | 392 | home.hero | StringLiteral | carousel |
| frontend/src/components/sections/HeroSection.tsx | 392 | home.hero | StringLiteral | Solvix Group highlights |
| frontend/src/components/sections/HeroSection.tsx | 395 | home.hero | StringLiteral | ArrowLeft |
| frontend/src/components/sections/HeroSection.tsx | 395 | home.hero | StringLiteral | ArrowRight |
| frontend/src/components/sections/HeroSection.tsx | 398 | home.hero | StringLiteral | ArrowLeft |
| frontend/src/components/sections/HeroSection.tsx | 400 | home.hero | StringLiteral | :focus-visible |
| frontend/src/components/sections/HeroSection.tsx | 403 | home.hero | StringLiteral | touch |
| frontend/src/components/sections/HeroSection.tsx | 403 | home.hero | StringLiteral | button, a |
| frontend/src/components/sections/HeroSection.tsx | 418 | home.hero | StringLiteral | true |
| frontend/src/components/sections/HeroSection.tsx | 418 | home.hero | StringLiteral | pointer-events-none absolute inset-0 bg-gradient-to-br from-navy-800 to-navy-900 |
| frontend/src/components/sections/HeroSection.tsx | 425 | home.hero | StringLiteral | metadata |
| frontend/src/components/sections/HeroSection.tsx | 425 | home.hero | StringLiteral | none |
| frontend/src/components/sections/HeroSection.tsx | 427 | home.hero | StringLiteral | absolute inset-0 size-full scale-[1.06] object-cover |
| frontend/src/components/sections/HeroSection.tsx | 437 | home.hero | StringLiteral | video/webm |
| frontend/src/components/sections/HeroSection.tsx | 438 | home.hero | StringLiteral | video/mp4 |
| frontend/src/components/sections/HeroSection.tsx | 442 | home.hero | StringLiteral | true |
| frontend/src/components/sections/HeroSection.tsx | 442 | home.hero | StringLiteral | pointer-events-none absolute inset-0 z-3 bg-gold/20 mix-blend-soft-light |
| frontend/src/components/sections/HeroSection.tsx | 443 | home.hero | StringLiteral | true |
| frontend/src/components/sections/HeroSection.tsx | 443 | home.hero | StringLiteral | pointer-events-none absolute inset-0 z-3 bg-navy-800 opacity-0 |
| frontend/src/components/sections/HeroSection.tsx | 444 | home.hero | StringLiteral | true |
| frontend/src/components/sections/HeroSection.tsx | 444 | home.hero | StringLiteral | pointer-events-none absolute z-4 overflow-hidden rounded-2xl border border-gold/40 bg-navy-800 opacity-0 shadow-2xl motion-reduce:hidden |
| frontend/src/components/sections/HeroSection.tsx | 445 | home.hero | StringLiteral | size-full object-cover |
| frontend/src/components/sections/HeroSection.tsx | 447 | home.hero | StringLiteral | true |
| frontend/src/components/sections/HeroSection.tsx | 447 | home.hero | StringLiteral | pointer-events-none absolute inset-0 z-10 bg-navy-900/65 md:bg-navy-900/30 |
| frontend/src/components/sections/HeroSection.tsx | 448 | home.hero | StringLiteral | true |
| frontend/src/components/sections/HeroSection.tsx | 448 | home.hero | StringLiteral | pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-navy-900/90 via-navy-900/50 to-transparent |
| frontend/src/components/sections/HeroSection.tsx | 452 | home.hero | StringLiteral | group |
| frontend/src/components/sections/HeroSection.tsx | 452 | home.hero | StringLiteral | slide |
| frontend/src/components/sections/HeroSection.tsx | 452 | home.hero | TemplateMiddle | of |
| frontend/src/components/sections/HeroSection.tsx | 452 | home.hero | TemplateMiddle | : |
| frontend/src/components/sections/HeroSection.tsx | 454 | home.hero | StringLiteral | pointer-events-none absolute inset-0 z-20 |
| frontend/src/components/sections/HeroSection.tsx | 456 | home.hero | StringLiteral | wrap flex h-full flex-col justify-center pt-4 pb-48 md:pb-24 |
| frontend/src/components/sections/HeroSection.tsx | 457 | home.hero | StringLiteral | pointer-events-auto w-full md:max-w-[56%] lg:max-w-[58%] |
| frontend/src/components/sections/HeroSection.tsx | 458 | home.hero | StringLiteral | mb-4 font-display text-xs font-semibold tracking-[0.2em] text-gold uppercase md:text-sm |
| frontend/src/components/sections/HeroSection.tsx | 459 | home.hero | StringLiteral | font-display text-[clamp(30px,8.7vw,76px)] leading-[1.06] font-light tracking-[-0.025em] text-white md:text-[clamp(40px,5.4vw,76px)] |
| frontend/src/components/sections/HeroSection.tsx | 460 | home.hero | StringLiteral | block overflow-hidden pb-1 |
| frontend/src/components/sections/HeroSection.tsx | 460 | home.hero | StringLiteral | block font-light |
| frontend/src/components/sections/HeroSection.tsx | 461 | home.hero | StringLiteral | block overflow-hidden pb-2 |
| frontend/src/components/sections/HeroSection.tsx | 461 | home.hero | StringLiteral | block font-bold |
| frontend/src/components/sections/HeroSection.tsx | 463 | home.hero | StringLiteral | mt-4 max-w-[45ch] text-sm leading-relaxed text-white/90 md:text-base lg:text-lg |
| frontend/src/components/sections/HeroSection.tsx | 464 | home.hero | StringLiteral | mt-6 flex flex-wrap items-center gap-x-5 gap-y-4 md:mt-8 |
| frontend/src/components/sections/HeroSection.tsx | 465 | home.hero | StringLiteral | rounded-full bg-white px-6 py-6 text-sm text-navy-900 hover:bg-white/90 md:text-[15px] |
| frontend/src/components/sections/HeroSection.tsx | 468 | home.hero | StringLiteral | group inline-flex items-center gap-2 rounded-full font-display text-sm font-semibold text-white no-underline md:gap-3 md:text-[15px] |
| frontend/src/components/sections/HeroSection.tsx | 469 | home.hero | StringLiteral | grid size-10 place-items-center rounded-full border border-white/60 transition-colors group-hover:border-gold group-hover:bg-white/10 motion-reduce:transition-none md:size-11 |
| frontend/src/components/sections/HeroSection.tsx | 469 | home.hero | StringLiteral | size-3.5 fill-current |
| frontend/src/components/sections/HeroSection.tsx | 469 | home.hero | StringLiteral | true |
| frontend/src/components/sections/HeroSection.tsx | 480 | home.hero | StringLiteral | absolute inset-x-0 bottom-[132px] z-40 md:bottom-6 |
| frontend/src/components/sections/HeroSection.tsx | 481 | home.hero | StringLiteral | wrap flex items-center gap-2 md:gap-8 |
| frontend/src/components/sections/HeroSection.tsx | 485 | home.hero | StringLiteral | sr-only |
| frontend/src/components/sections/HeroSection.tsx | 485 | home.hero | StringLiteral | polite |
| frontend/src/components/sections/HeroSection.tsx | 485 | home.hero | StringLiteral | true |
| frontend/src/components/sections/HeroSection.tsx | 485 | home.hero | JsxText | Slide |
| frontend/src/components/sections/HeroSection.tsx | 485 | home.hero | JsxText | of |
| frontend/src/components/sections/HeroSection.tsx | 485 | home.hero | JsxText | : |
| frontend/src/components/sections/HeroSection.tsx | 485 | home.hero | JsxText | . |
| frontend/src/components/sections/ImpactSection.tsx | 20 | home.impact | StringLiteral | Clean Energy |
| frontend/src/components/sections/ImpactSection.tsx | 21 | home.impact | StringLiteral | Rooftop & commercial solar |
| frontend/src/components/sections/ImpactSection.tsx | 24 | home.impact | StringLiteral | font-bold |
| frontend/src/components/sections/ImpactSection.tsx | 24 | home.impact | JsxText | 250+ |
| frontend/src/components/sections/ImpactSection.tsx | 24 | home.impact | JsxText | households |
| frontend/src/components/sections/ImpactSection.tsx | 26 | home.impact | JsxText | and |
| frontend/src/components/sections/ImpactSection.tsx | 26 | home.impact | StringLiteral | font-bold |
| frontend/src/components/sections/ImpactSection.tsx | 26 | home.impact | JsxText | ~1 MW |
| frontend/src/components/sections/ImpactSection.tsx | 26 | home.impact | JsxText | installed |
| frontend/src/components/sections/ImpactSection.tsx | 30 | home.impact | StringLiteral | Residential and commercial solar plants across Chhattisgarh, built as EPC partner under PM Surya Ghar, PM Suryoday and CSPDCL. |
| frontend/src/components/sections/ImpactSection.tsx | 31 | home.impact | StringLiteral | See what solar can save you |
| frontend/src/components/sections/ImpactSection.tsx | 31 | home.impact | StringLiteral | /tools |
| frontend/src/components/sections/ImpactSection.tsx | 32 | home.impact | StringLiteral | scene_solar |
| frontend/src/components/sections/ImpactSection.tsx | 33 | home.impact | StringLiteral | Ground-mounted solar plant at sunrise |
| frontend/src/components/sections/ImpactSection.tsx | 36 | home.impact | StringLiteral | Research |
| frontend/src/components/sections/ImpactSection.tsx | 37 | home.impact | StringLiteral | Peer-reviewed engineering |
| frontend/src/components/sections/ImpactSection.tsx | 40 | home.impact | StringLiteral | font-bold |
| frontend/src/components/sections/ImpactSection.tsx | 40 | home.impact | JsxText | 2 |
| frontend/src/components/sections/ImpactSection.tsx | 40 | home.impact | JsxText | published |
| frontend/src/components/sections/ImpactSection.tsx | 42 | home.impact | JsxText | research papers |
| frontend/src/components/sections/ImpactSection.tsx | 46 | home.impact | StringLiteral | On cooling lithium-ion batteries and solar PV panels — the two biggest levers on plant life in Indian heat. |
| frontend/src/components/sections/ImpactSection.tsx | 47 | home.impact | StringLiteral | Read our research |
| frontend/src/components/sections/ImpactSection.tsx | 47 | home.impact | StringLiteral | #research |
| frontend/src/components/sections/ImpactSection.tsx | 48 | home.impact | StringLiteral | scene_bess |
| frontend/src/components/sections/ImpactSection.tsx | 49 | home.impact | StringLiteral | Battery energy storage containers |
| frontend/src/components/sections/ImpactSection.tsx | 52 | home.impact | StringLiteral | Industry |
| frontend/src/components/sections/ImpactSection.tsx | 53 | home.impact | StringLiteral | Trusted by business |
| frontend/src/components/sections/ImpactSection.tsx | 56 | home.impact | StringLiteral | font-bold |
| frontend/src/components/sections/ImpactSection.tsx | 56 | home.impact | JsxText | 11+ |
| frontend/src/components/sections/ImpactSection.tsx | 56 | home.impact | JsxText | corporate |
| frontend/src/components/sections/ImpactSection.tsx | 58 | home.impact | JsxText | clients served |
| frontend/src/components/sections/ImpactSection.tsx | 62 | home.impact | StringLiteral | Panels, power equipment, lighting and software for manufacturers, hotels and businesses across the region. |
| frontend/src/components/sections/ImpactSection.tsx | 63 | home.impact | StringLiteral | See our clients |
| frontend/src/components/sections/ImpactSection.tsx | 63 | home.impact | StringLiteral | #clients |
| frontend/src/components/sections/ImpactSection.tsx | 64 | home.impact | StringLiteral | scene_industrial |
| frontend/src/components/sections/ImpactSection.tsx | 65 | home.impact | StringLiteral | Engineers reviewing a factory rooftop solar installation |
| frontend/src/components/sections/ImpactSection.tsx | 71 | home.impact | StringLiteral | impact |
| frontend/src/components/sections/ImpactSection.tsx | 72 | home.impact | StringLiteral | Impact |
| frontend/src/components/sections/ImpactSection.tsx | 72 | home.impact | StringLiteral | For a |
| frontend/src/components/sections/ImpactSection.tsx | 72 | home.impact | StringLiteral | sustainable tomorrow. |
| frontend/src/components/sections/ImpactSection.tsx | 74 | home.impact | StringLiteral | grid gap-[clamp(48px,6vw,88px)] |
| frontend/src/components/sections/ImpactSection.tsx | 78 | home.impact | StringLiteral | grid items-center gap-[clamp(28px,5vw,72px)] md:grid-cols-2 |
| frontend/src/components/sections/ImpactSection.tsx | 83 | home.impact | TemplateHead | aspect-[16/10] overflow-hidden rounded-lg |
| frontend/src/components/sections/ImpactSection.tsx | 84 | home.impact | StringLiteral | md:order-2 |
| frontend/src/components/sections/ImpactSection.tsx | 90 | home.impact | StringLiteral | (max-width: 768px) 100vw, 46vw |
| frontend/src/components/sections/ImpactSection.tsx | 95 | home.impact | StringLiteral | font-display text-[13px] font-semibold tracking-[0.16em] text-blue uppercase |
| frontend/src/components/sections/ImpactSection.tsx | 98 | home.impact | StringLiteral | mt-1.5 mb-4.5 text-[15px] text-sub |
| frontend/src/components/sections/ImpactSection.tsx | 99 | home.impact | StringLiteral | text-[clamp(36px,4.6vw,64px)] leading-[1.05] font-light text-ink |
| frontend/src/components/sections/ImpactSection.tsx | 102 | home.impact | StringLiteral | my-4.5 max-w-[48ch] text-sub |
| frontend/src/components/sections/InvestorsSection.tsx | 1 | home.investors | StringLiteral | use client |
| frontend/src/components/sections/InvestorsSection.tsx | 21 | home.investors | StringLiteral | 250+ households · ~1 MW |
| frontend/src/components/sections/InvestorsSection.tsx | 22 | home.investors | StringLiteral | Rooftop and commercial solar delivered as EPC partner across Chhattisgarh |
| frontend/src/components/sections/InvestorsSection.tsx | 25 | home.investors | StringLiteral | 11+ corporate clients |
| frontend/src/components/sections/InvestorsSection.tsx | 26 | home.investors | StringLiteral | Manufacturers, hotels and businesses served with solar, panels and lighting |
| frontend/src/components/sections/InvestorsSection.tsx | 29 | home.investors | StringLiteral | Five verticals, one team |
| frontend/src/components/sections/InvestorsSection.tsx | 30 | home.investors | StringLiteral | Solar, energy storage, wind, electrical capex and electronics under Solvix Group |
| frontend/src/components/sections/InvestorsSection.tsx | 33 | home.investors | StringLiteral | Research-led |
| frontend/src/components/sections/InvestorsSection.tsx | 34 | home.investors | StringLiteral | Two published papers on battery and solar panel cooling shape our engineering |
| frontend/src/components/sections/InvestorsSection.tsx | 37 | home.investors | StringLiteral | Government scheme partner |
| frontend/src/components/sections/InvestorsSection.tsx | 38 | home.investors | StringLiteral | PM Surya Ghar, PM Suryoday and CSPDCL programmes |
| frontend/src/components/sections/InvestorsSection.tsx | 43 | home.investors | StringLiteral | Battery storage & mobile BESS |
| frontend/src/components/sections/InvestorsSection.tsx | 44 | home.investors | StringLiteral | Solar–wind hybrid parks |
| frontend/src/components/sections/InvestorsSection.tsx | 45 | home.investors | StringLiteral | Smart monitoring for industry |
| frontend/src/components/sections/InvestorsSection.tsx | 46 | home.investors | StringLiteral | DC-ready solar housing |
| frontend/src/components/sections/InvestorsSection.tsx | 47 | home.investors | StringLiteral | EV charging on solar |
| frontend/src/components/sections/InvestorsSection.tsx | 48 | home.investors | StringLiteral | Agrivoltaics & PM-KUSUM |
| frontend/src/components/sections/InvestorsSection.tsx | 52 | home.investors | StringLiteral | Investment |
| frontend/src/components/sections/InvestorsSection.tsx | 52 | home.investors | StringLiteral | Equity or project finance for solar, BESS and hybrid plants |
| frontend/src/components/sections/InvestorsSection.tsx | 53 | home.investors | StringLiteral | Strategic partnership |
| frontend/src/components/sections/InvestorsSection.tsx | 53 | home.investors | StringLiteral | Joint bids, EPC subcontracting, technology tie-ups |
| frontend/src/components/sections/InvestorsSection.tsx | 54 | home.investors | StringLiteral | Dealership & channel |
| frontend/src/components/sections/InvestorsSection.tsx | 54 | home.investors | StringLiteral | Become a Solvix partner in your district |
| frontend/src/components/sections/InvestorsSection.tsx | 55 | home.investors | StringLiteral | Government & PSU |
| frontend/src/components/sections/InvestorsSection.tsx | 55 | home.investors | StringLiteral | DPRs, tenders, public lighting and rural solar programmes |
| frontend/src/components/sections/InvestorsSection.tsx | 59 | home.investors | StringLiteral | Investor (angel / VC / family office) |
| frontend/src/components/sections/InvestorsSection.tsx | 60 | home.investors | StringLiteral | Strategic partner / company |
| frontend/src/components/sections/InvestorsSection.tsx | 61 | home.investors | StringLiteral | Dealer / channel partner |
| frontend/src/components/sections/InvestorsSection.tsx | 62 | home.investors | StringLiteral | Government / PSU |
| frontend/src/components/sections/InvestorsSection.tsx | 63 | home.investors | StringLiteral | Supplier / manufacturer (OEM) |
| frontend/src/components/sections/InvestorsSection.tsx | 64 | home.investors | StringLiteral | Research / academic institution |
| frontend/src/components/sections/InvestorsSection.tsx | 65 | home.investors | StringLiteral | Media |
| frontend/src/components/sections/InvestorsSection.tsx | 66 | home.investors | StringLiteral | Other |
| frontend/src/components/sections/InvestorsSection.tsx | 70 | home.investors | StringLiteral | Solvix Group overall |
| frontend/src/components/sections/InvestorsSection.tsx | 71 | home.investors | StringLiteral | Solar EPC |
| frontend/src/components/sections/InvestorsSection.tsx | 72 | home.investors | StringLiteral | Battery storage (BESS) |
| frontend/src/components/sections/InvestorsSection.tsx | 73 | home.investors | StringLiteral | Wind & hybrid |
| frontend/src/components/sections/InvestorsSection.tsx | 74 | home.investors | StringLiteral | Electrical capex |
| frontend/src/components/sections/InvestorsSection.tsx | 75 | home.investors | StringLiteral | Electronics & lighting |
| frontend/src/components/sections/InvestorsSection.tsx | 76 | home.investors | StringLiteral | Technologies & consultancy |
| frontend/src/components/sections/InvestorsSection.tsx | 80 | home.investors | StringLiteral | Prefer to discuss |
| frontend/src/components/sections/InvestorsSection.tsx | 81 | home.investors | StringLiteral | Up to ₹50 lakh |
| frontend/src/components/sections/InvestorsSection.tsx | 82 | home.investors | StringLiteral | ₹50 lakh – ₹2 crore |
| frontend/src/components/sections/InvestorsSection.tsx | 83 | home.investors | StringLiteral | ₹2 crore – ₹10 crore |
| frontend/src/components/sections/InvestorsSection.tsx | 84 | home.investors | StringLiteral | ₹10 crore + |
| frontend/src/components/sections/InvestorsSection.tsx | 88 | home.investors | StringLiteral | Video call |
| frontend/src/components/sections/InvestorsSection.tsx | 89 | home.investors | StringLiteral | In person at our Bhilai office |
| frontend/src/components/sections/InvestorsSection.tsx | 90 | home.investors | StringLiteral | Phone call |
| frontend/src/components/sections/InvestorsSection.tsx | 91 | home.investors | StringLiteral | Site visit to a project |
| frontend/src/components/sections/InvestorsSection.tsx | 94 | home.investors | StringLiteral | Morning (10 am – 1 pm) |
| frontend/src/components/sections/InvestorsSection.tsx | 94 | home.investors | StringLiteral | Afternoon (2 pm – 5 pm) |
| frontend/src/components/sections/InvestorsSection.tsx | 94 | home.investors | StringLiteral | Evening (5 pm – 7 pm) |
| frontend/src/components/sections/InvestorsSection.tsx | 112 | home.investors | StringLiteral | name |
| frontend/src/components/sections/InvestorsSection.tsx | 113 | home.investors | StringLiteral | phone |
| frontend/src/components/sections/InvestorsSection.tsx | 115 | home.investors | StringLiteral | Please enter your name and phone number. |
| frontend/src/components/sections/InvestorsSection.tsx | 116 | home.investors | StringLiteral | Please enter your name and phone number. |
| frontend/src/components/sections/InvestorsSection.tsx | 124 | home.investors | StringLiteral | /api/investor-requests |
| frontend/src/components/sections/InvestorsSection.tsx | 126 | home.investors | StringLiteral | organisation |
| frontend/src/components/sections/InvestorsSection.tsx | 128 | home.investors | StringLiteral | email |
| frontend/src/components/sections/InvestorsSection.tsx | 130 | home.investors | StringLiteral | area |
| frontend/src/components/sections/InvestorsSection.tsx | 131 | home.investors | StringLiteral | ticket |
| frontend/src/components/sections/InvestorsSection.tsx | 132 | home.investors | StringLiteral | mode |
| frontend/src/components/sections/InvestorsSection.tsx | 133 | home.investors | StringLiteral | date |
| frontend/src/components/sections/InvestorsSection.tsx | 134 | home.investors | StringLiteral | time |
| frontend/src/components/sections/InvestorsSection.tsx | 135 | home.investors | StringLiteral | message |
| frontend/src/components/sections/InvestorsSection.tsx | 138 | home.investors | StringLiteral | Could not save your meeting request. Please try again. |
| frontend/src/components/sections/InvestorsSection.tsx | 140 | home.investors | StringLiteral | Meeting request not saved |
| frontend/src/components/sections/InvestorsSection.tsx | 146 | home.investors | TemplateHead | *Meeting request |
| frontend/src/components/sections/InvestorsSection.tsx | 146 | home.investors | LastTemplateToken | * |
| frontend/src/components/sections/InvestorsSection.tsx | 146 | home.investors | TemplateHead | Name: |
| frontend/src/components/sections/InvestorsSection.tsx | 147 | home.investors | StringLiteral | organisation |
| frontend/src/components/sections/InvestorsSection.tsx | 147 | home.investors | TemplateHead | Organisation: |
| frontend/src/components/sections/InvestorsSection.tsx | 147 | home.investors | StringLiteral | organisation |
| frontend/src/components/sections/InvestorsSection.tsx | 148 | home.investors | TemplateHead | Phone: |
| frontend/src/components/sections/InvestorsSection.tsx | 149 | home.investors | StringLiteral | email |
| frontend/src/components/sections/InvestorsSection.tsx | 149 | home.investors | TemplateHead | Email: |
| frontend/src/components/sections/InvestorsSection.tsx | 149 | home.investors | StringLiteral | email |
| frontend/src/components/sections/InvestorsSection.tsx | 150 | home.investors | TemplateHead | Type: |
| frontend/src/components/sections/InvestorsSection.tsx | 150 | home.investors | TemplateHead | Interest: |
| frontend/src/components/sections/InvestorsSection.tsx | 150 | home.investors | StringLiteral | area |
| frontend/src/components/sections/InvestorsSection.tsx | 151 | home.investors | TemplateHead | Investment size: |
| frontend/src/components/sections/InvestorsSection.tsx | 151 | home.investors | StringLiteral | ticket |
| frontend/src/components/sections/InvestorsSection.tsx | 153 | home.investors | TemplateHead | Meeting: |
| frontend/src/components/sections/InvestorsSection.tsx | 153 | home.investors | StringLiteral | mode |
| frontend/src/components/sections/InvestorsSection.tsx | 153 | home.investors | StringLiteral | date |
| frontend/src/components/sections/InvestorsSection.tsx | 153 | home.investors | TemplateHead | , |
| frontend/src/components/sections/InvestorsSection.tsx | 153 | home.investors | StringLiteral | date |
| frontend/src/components/sections/InvestorsSection.tsx | 153 | home.investors | TemplateMiddle | , |
| frontend/src/components/sections/InvestorsSection.tsx | 153 | home.investors | StringLiteral | time |
| frontend/src/components/sections/InvestorsSection.tsx | 155 | home.investors | StringLiteral | message |
| frontend/src/components/sections/InvestorsSection.tsx | 155 | home.investors | TemplateHead | Message: |
| frontend/src/components/sections/InvestorsSection.tsx | 155 | home.investors | StringLiteral | message |
| frontend/src/components/sections/InvestorsSection.tsx | 158 | home.investors | TemplateMiddle | ?text= |
| frontend/src/components/sections/InvestorsSection.tsx | 159 | home.investors | TemplateHead | mailto: |
| frontend/src/components/sections/InvestorsSection.tsx | 159 | home.investors | TemplateMiddle | ?subject= |
| frontend/src/components/sections/InvestorsSection.tsx | 160 | home.investors | TemplateHead | Meeting request |
| frontend/src/components/sections/InvestorsSection.tsx | 160 | home.investors | TemplateMiddle | – |
| frontend/src/components/sections/InvestorsSection.tsx | 161 | home.investors | TemplateMiddle | &body= |
| frontend/src/components/sections/InvestorsSection.tsx | 164 | home.investors | StringLiteral | Meeting request saved |
| frontend/src/components/sections/InvestorsSection.tsx | 164 | home.investors | TemplateHead | Reference |
| frontend/src/components/sections/InvestorsSection.tsx | 164 | home.investors | LastTemplateToken | . We'll contact you to confirm an appointment. |
| frontend/src/components/sections/InvestorsSection.tsx | 169 | home.investors | StringLiteral | investors |
| frontend/src/components/sections/InvestorsSection.tsx | 170 | home.investors | StringLiteral | section-y relative scroll-mt-[76px] overflow-hidden bg-ink text-[#C9D5E6] |
| frontend/src/components/sections/InvestorsSection.tsx | 173 | home.investors | StringLiteral | bg_dark_grid |
| frontend/src/components/sections/InvestorsSection.tsx | 175 | home.investors | StringLiteral | pointer-events-none absolute inset-0 size-full opacity-50 |
| frontend/src/components/sections/InvestorsSection.tsx | 178 | home.investors | StringLiteral | pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,var(--ink)_0%,rgba(10,27,51,0.9)_50%,rgba(10,27,51,0.95)_100%)] |
| frontend/src/components/sections/InvestorsSection.tsx | 179 | home.investors | StringLiteral | true |
| frontend/src/components/sections/InvestorsSection.tsx | 182 | home.investors | StringLiteral | wrap relative |
| frontend/src/components/sections/InvestorsSection.tsx | 184 | home.investors | StringLiteral | Investors & Partnerships |
| frontend/src/components/sections/InvestorsSection.tsx | 185 | home.investors | StringLiteral | Grow with us. |
| frontend/src/components/sections/InvestorsSection.tsx | 185 | home.investors | StringLiteral | Let's meet. |
| frontend/src/components/sections/InvestorsSection.tsx | 186 | home.investors | StringLiteral | For investors, strategic partners, dealers, government and PSU teams, suppliers and research institutions who want to build India's clean-energy future with Solvix. |
| frontend/src/components/sections/InvestorsSection.tsx | 190 | home.investors | StringLiteral | grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] |
| frontend/src/components/sections/InvestorsSection.tsx | 192 | home.investors | StringLiteral | mb-4 font-display text-[13px] font-semibold tracking-[0.16em] text-amber-ink uppercase |
| frontend/src/components/sections/InvestorsSection.tsx | 193 | home.investors | JsxText | Why Solvix |
| frontend/src/components/sections/InvestorsSection.tsx | 195 | home.investors | StringLiteral | grid |
| frontend/src/components/sections/InvestorsSection.tsx | 197 | home.investors | StringLiteral | border-b border-white/12 py-3.5 |
| frontend/src/components/sections/InvestorsSection.tsx | 198 | home.investors | StringLiteral | block font-display text-lg font-semibold text-white |
| frontend/src/components/sections/InvestorsSection.tsx | 199 | home.investors | StringLiteral | text-[14.5px] text-[#B5C3D8] |
| frontend/src/components/sections/InvestorsSection.tsx | 204 | home.investors | StringLiteral | mt-7.5 mb-3.5 font-display text-[13px] font-semibold tracking-[0.16em] text-amber-ink uppercase |
| frontend/src/components/sections/InvestorsSection.tsx | 205 | home.investors | JsxText | Growth areas |
| frontend/src/components/sections/InvestorsSection.tsx | 207 | home.investors | StringLiteral | flex flex-wrap gap-2 |
| frontend/src/components/sections/InvestorsSection.tsx | 211 | home.investors | StringLiteral | rounded-full border border-white/25 px-3.5 py-1.5 text-[13.5px] text-[#DCE6F3] |
| frontend/src/components/sections/InvestorsSection.tsx | 218 | home.investors | StringLiteral | mt-7.5 mb-3.5 font-display text-[13px] font-semibold tracking-[0.16em] text-amber-ink uppercase |
| frontend/src/components/sections/InvestorsSection.tsx | 219 | home.investors | JsxText | Ways to work with us |
| frontend/src/components/sections/InvestorsSection.tsx | 221 | home.investors | StringLiteral | grid gap-3 sm:grid-cols-2 |
| frontend/src/components/sections/InvestorsSection.tsx | 225 | home.investors | StringLiteral | rounded-lg border border-white/10 bg-white/5 p-4 |
| frontend/src/components/sections/InvestorsSection.tsx | 227 | home.investors | StringLiteral | block font-display text-base font-semibold text-white |
| frontend/src/components/sections/InvestorsSection.tsx | 230 | home.investors | StringLiteral | text-[13.5px] text-[#B5C3D8] |
| frontend/src/components/sections/InvestorsSection.tsx | 236 | home.investors | StringLiteral | /assets/solvix-company-profile.pdf |
| frontend/src/components/sections/InvestorsSection.tsx | 237 | home.investors | StringLiteral | _blank |
| frontend/src/components/sections/InvestorsSection.tsx | 238 | home.investors | StringLiteral | noopener noreferrer |
| frontend/src/components/sections/InvestorsSection.tsx | 239 | home.investors | StringLiteral | mt-6.5 inline-flex items-center gap-2.5 border-b-[1.5px] border-amber-ink pb-[3px] font-display font-semibold text-amber-ink no-underline transition-colors hover:border-white hover:text-white |
| frontend/src/components/sections/InvestorsSection.tsx | 241 | home.investors | StringLiteral | size-4.5 |
| frontend/src/components/sections/InvestorsSection.tsx | 241 | home.investors | StringLiteral | true |
| frontend/src/components/sections/InvestorsSection.tsx | 242 | home.investors | JsxText | Company profile (PDF) |
| frontend/src/components/sections/InvestorsSection.tsx | 246 | home.investors | StringLiteral | min-w-0 |
| frontend/src/components/sections/InvestorsSection.tsx | 250 | home.investors | StringLiteral | rounded-lg border border-line bg-white p-8 text-body |
| frontend/src/components/sections/InvestorsSection.tsx | 254 | home.investors | StringLiteral | mb-1.5 text-2xl font-semibold text-ink |
| frontend/src/components/sections/InvestorsSection.tsx | 254 | home.investors | JsxText | Request a meeting |
| frontend/src/components/sections/InvestorsSection.tsx | 255 | home.investors | StringLiteral | mb-5 text-[13px] text-sub |
| frontend/src/components/sections/InvestorsSection.tsx | 256 | home.investors | JsxText | Our founder&apos;s office replies within two working days. |
| frontend/src/components/sections/InvestorsSection.tsx | 259 | home.investors | StringLiteral | grid gap-x-4 sm:grid-cols-2 |
| frontend/src/components/sections/InvestorsSection.tsx | 260 | home.investors | StringLiteral | name |
| frontend/src/components/sections/InvestorsSection.tsx | 260 | home.investors | StringLiteral | Full name * |
| frontend/src/components/sections/InvestorsSection.tsx | 260 | home.investors | StringLiteral | name |
| frontend/src/components/sections/InvestorsSection.tsx | 261 | home.investors | StringLiteral | organisation |
| frontend/src/components/sections/InvestorsSection.tsx | 261 | home.investors | StringLiteral | Organisation |
| frontend/src/components/sections/InvestorsSection.tsx | 261 | home.investors | StringLiteral | organization |
| frontend/src/components/sections/InvestorsSection.tsx | 262 | home.investors | StringLiteral | phone |
| frontend/src/components/sections/InvestorsSection.tsx | 262 | home.investors | StringLiteral | Phone / WhatsApp * |
| frontend/src/components/sections/InvestorsSection.tsx | 262 | home.investors | StringLiteral | tel |
| frontend/src/components/sections/InvestorsSection.tsx | 262 | home.investors | StringLiteral | tel |
| frontend/src/components/sections/InvestorsSection.tsx | 263 | home.investors | StringLiteral | email |
| frontend/src/components/sections/InvestorsSection.tsx | 263 | home.investors | StringLiteral | Email |
| frontend/src/components/sections/InvestorsSection.tsx | 263 | home.investors | StringLiteral | email |
| frontend/src/components/sections/InvestorsSection.tsx | 263 | home.investors | StringLiteral | email |
| frontend/src/components/sections/InvestorsSection.tsx | 265 | home.investors | StringLiteral | mb-4.5 flex flex-col gap-2 |
| frontend/src/components/sections/InvestorsSection.tsx | 266 | home.investors | StringLiteral | iv-type |
| frontend/src/components/sections/InvestorsSection.tsx | 266 | home.investors | StringLiteral | font-display text-[15px] font-semibold text-ink |
| frontend/src/components/sections/InvestorsSection.tsx | 267 | home.investors | JsxText | I am a |
| frontend/src/components/sections/InvestorsSection.tsx | 270 | home.investors | StringLiteral | iv-type |
| frontend/src/components/sections/InvestorsSection.tsx | 277 | home.investors | StringLiteral | area |
| frontend/src/components/sections/InvestorsSection.tsx | 277 | home.investors | StringLiteral | Area of interest |
| frontend/src/components/sections/InvestorsSection.tsx | 279 | home.investors | StringLiteral | ticket |
| frontend/src/components/sections/InvestorsSection.tsx | 279 | home.investors | StringLiteral | Indicative investment size |
| frontend/src/components/sections/InvestorsSection.tsx | 281 | home.investors | StringLiteral | mode |
| frontend/src/components/sections/InvestorsSection.tsx | 281 | home.investors | StringLiteral | Meeting preference |
| frontend/src/components/sections/InvestorsSection.tsx | 282 | home.investors | StringLiteral | date |
| frontend/src/components/sections/InvestorsSection.tsx | 282 | home.investors | StringLiteral | Preferred date |
| frontend/src/components/sections/InvestorsSection.tsx | 282 | home.investors | StringLiteral | date |
| frontend/src/components/sections/InvestorsSection.tsx | 283 | home.investors | StringLiteral | time |
| frontend/src/components/sections/InvestorsSection.tsx | 283 | home.investors | StringLiteral | Preferred time |
| frontend/src/components/sections/InvestorsSection.tsx | 286 | home.investors | StringLiteral | mb-4.5 flex flex-col gap-2 |
| frontend/src/components/sections/InvestorsSection.tsx | 287 | home.investors | StringLiteral | iv-message |
| frontend/src/components/sections/InvestorsSection.tsx | 287 | home.investors | StringLiteral | font-display text-[15px] font-semibold text-ink |
| frontend/src/components/sections/InvestorsSection.tsx | 288 | home.investors | JsxText | What would you like to discuss? |
| frontend/src/components/sections/InvestorsSection.tsx | 291 | home.investors | StringLiteral | iv-message |
| frontend/src/components/sections/InvestorsSection.tsx | 292 | home.investors | StringLiteral | message |
| frontend/src/components/sections/InvestorsSection.tsx | 293 | home.investors | StringLiteral | A few lines about your interest, timeline or proposal… |
| frontend/src/components/sections/InvestorsSection.tsx | 294 | home.investors | StringLiteral | h-auto min-h-24 resize-y |
| frontend/src/components/sections/InvestorsSection.tsx | 298 | home.investors | StringLiteral | flex flex-wrap items-center gap-4.5 |
| frontend/src/components/sections/InvestorsSection.tsx | 299 | home.investors | StringLiteral | submit |
| frontend/src/components/sections/InvestorsSection.tsx | 299 | home.investors | StringLiteral | rounded-full px-6 py-6 text-[15px] |
| frontend/src/components/sections/InvestorsSection.tsx | 300 | home.investors | StringLiteral | true |
| frontend/src/components/sections/InvestorsSection.tsx | 301 | home.investors | StringLiteral | Saving… |
| frontend/src/components/sections/InvestorsSection.tsx | 301 | home.investors | StringLiteral | Request meeting |
| frontend/src/components/sections/InvestorsSection.tsx | 304 | home.investors | TemplateHead | mailto: |
| frontend/src/components/sections/InvestorsSection.tsx | 304 | home.investors | TemplateMiddle | ?subject= |
| frontend/src/components/sections/InvestorsSection.tsx | 305 | home.investors | StringLiteral | Meeting request – Solvix Group |
| frontend/src/components/sections/InvestorsSection.tsx | 307 | home.investors | StringLiteral | font-display text-[15px] font-semibold |
| frontend/src/components/sections/InvestorsSection.tsx | 309 | home.investors | JsxText | or email |
| frontend/src/components/sections/InvestorsSection.tsx | 313 | home.investors | StringLiteral | alert |
| frontend/src/components/sections/InvestorsSection.tsx | 313 | home.investors | StringLiteral | mt-3 text-[13px] font-semibold text-destructive |
| frontend/src/components/sections/InvestorsSection.tsx | 317 | home.investors | StringLiteral | status |
| frontend/src/components/sections/InvestorsSection.tsx | 318 | home.investors | StringLiteral | mt-5 rounded-lg border-[1.5px] border-[#2E9D5B] bg-[#EFFAF3] px-5 py-4.5 text-[#14532D] |
| frontend/src/components/sections/InvestorsSection.tsx | 320 | home.investors | StringLiteral | font-display |
| frontend/src/components/sections/InvestorsSection.tsx | 320 | home.investors | JsxText | Reference |
| frontend/src/components/sections/InvestorsSection.tsx | 322 | home.investors | JsxText | Your meeting request has been saved (not yet a confirmed appointment). You can also |
| frontend/src/components/sections/InvestorsSection.tsx | 323 | home.investors | StringLiteral | font-semibold underline |
| frontend/src/components/sections/InvestorsSection.tsx | 324 | home.investors | JsxText | send it by email |
| frontend/src/components/sections/InvestorsSection.tsx | 326 | home.investors | JsxText | , or |
| frontend/src/components/sections/InvestorsSection.tsx | 329 | home.investors | StringLiteral | _blank |
| frontend/src/components/sections/InvestorsSection.tsx | 330 | home.investors | StringLiteral | noopener noreferrer |
| frontend/src/components/sections/InvestorsSection.tsx | 331 | home.investors | StringLiteral | font-semibold underline |
| frontend/src/components/sections/InvestorsSection.tsx | 333 | home.investors | JsxText | follow up on WhatsApp |
| frontend/src/components/sections/InvestorsSection.tsx | 335 | home.investors | JsxText | . |
| frontend/src/components/sections/InvestorsSection.tsx | 354 | home.investors | StringLiteral | mb-4.5 flex flex-col gap-2 |
| frontend/src/components/sections/InvestorsSection.tsx | 355 | home.investors | TemplateHead | iv- |
| frontend/src/components/sections/InvestorsSection.tsx | 355 | home.investors | StringLiteral | font-display text-[15px] font-semibold text-ink |
| frontend/src/components/sections/InvestorsSection.tsx | 358 | home.investors | StringLiteral | date |
| frontend/src/components/sections/InvestorsSection.tsx | 358 | home.investors | TemplateHead | iv- |
| frontend/src/components/sections/InvestorsSection.tsx | 359 | home.investors | TemplateHead | iv- |
| frontend/src/components/sections/InvestorsSection.tsx | 367 | home.investors | StringLiteral | mb-4.5 flex flex-col gap-2 |
| frontend/src/components/sections/InvestorsSection.tsx | 368 | home.investors | TemplateHead | iv- |
| frontend/src/components/sections/InvestorsSection.tsx | 368 | home.investors | StringLiteral | font-display text-[15px] font-semibold text-ink |
| frontend/src/components/sections/InvestorsSection.tsx | 371 | home.investors | TemplateHead | iv- |
| frontend/src/components/sections/PanelDesignerSection.tsx | 64 | home.panelDesigner | StringLiteral | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 68 | home.panelDesigner | StringLiteral | 1.6 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 69 | home.panelDesigner | StringLiteral | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 70 | home.panelDesigner | StringLiteral | 1.3 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 72 | home.panelDesigner | StringLiteral | 0.7 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 78 | home.panelDesigner | StringLiteral | 15 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 79 | home.panelDesigner | StringLiteral | 18 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 81 | home.panelDesigner | StringLiteral | wall |
| frontend/src/components/sections/PanelDesignerSection.tsx | 82 | home.panelDesigner | StringLiteral | al |
| frontend/src/components/sections/PanelDesignerSection.tsx | 88 | home.panelDesigner | StringLiteral | SPDB-1 to 32 (example) |
| frontend/src/components/sections/PanelDesignerSection.tsx | 89 | home.panelDesigner | StringLiteral | 32 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 90 | home.panelDesigner | StringLiteral | 800 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 91 | home.panelDesigner | StringLiteral | 600 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 92 | home.panelDesigner | StringLiteral | 250 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 93 | home.panelDesigner | StringLiteral | 1.6 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 94 | home.panelDesigner | StringLiteral | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 95 | home.panelDesigner | StringLiteral | 1.3 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 96 | home.panelDesigner | StringLiteral | 180 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 97 | home.panelDesigner | StringLiteral | 0.7 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 98 | home.panelDesigner | StringLiteral | 4500 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 99 | home.panelDesigner | StringLiteral | 2200 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 100 | home.panelDesigner | StringLiteral | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 101 | home.panelDesigner | StringLiteral | 1500 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 102 | home.panelDesigner | StringLiteral | 2500 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 103 | home.panelDesigner | StringLiteral | 15 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 104 | home.panelDesigner | StringLiteral | 18 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 106 | home.panelDesigner | StringLiteral | wall |
| frontend/src/components/sections/PanelDesignerSection.tsx | 107 | home.panelDesigner | StringLiteral | al |
| frontend/src/components/sections/PanelDesignerSection.tsx | 109 | home.panelDesigner | StringLiteral | MCB |
| frontend/src/components/sections/PanelDesignerSection.tsx | 109 | home.panelDesigner | StringLiteral | TPN |
| frontend/src/components/sections/PanelDesignerSection.tsx | 110 | home.panelDesigner | StringLiteral | MCB |
| frontend/src/components/sections/PanelDesignerSection.tsx | 110 | home.panelDesigner | StringLiteral | SP |
| frontend/src/components/sections/PanelDesignerSection.tsx | 111 | home.panelDesigner | StringLiteral | MCCB |
| frontend/src/components/sections/PanelDesignerSection.tsx | 111 | home.panelDesigner | StringLiteral | TPN |
| frontend/src/components/sections/PanelDesignerSection.tsx | 121 | home.panelDesigner | StringLiteral | en |
| frontend/src/components/sections/PanelDesignerSection.tsx | 130 | home.panelDesigner | StringLiteral | panel-jobs |
| frontend/src/components/sections/PanelDesignerSection.tsx | 130 | home.panelDesigner | StringLiteral | published |
| frontend/src/components/sections/PanelDesignerSection.tsx | 131 | home.panelDesigner | StringLiteral | /api/panel-jobs |
| frontend/src/components/sections/PanelDesignerSection.tsx | 168 | home.panelDesigner | StringLiteral | panel |
| frontend/src/components/sections/PanelDesignerSection.tsx | 170 | home.panelDesigner | StringLiteral | wall |
| frontend/src/components/sections/PanelDesignerSection.tsx | 171 | home.panelDesigner | StringLiteral | al |
| frontend/src/components/sections/PanelDesignerSection.tsx | 180 | home.panelDesigner | StringLiteral | size |
| frontend/src/components/sections/PanelDesignerSection.tsx | 180 | home.panelDesigner | StringLiteral | Panel size |
| frontend/src/components/sections/PanelDesignerSection.tsx | 181 | home.panelDesigner | StringLiteral | rate |
| frontend/src/components/sections/PanelDesignerSection.tsx | 181 | home.panelDesigner | StringLiteral | Fabrication rate |
| frontend/src/components/sections/PanelDesignerSection.tsx | 182 | home.panelDesigner | StringLiteral | feed |
| frontend/src/components/sections/PanelDesignerSection.tsx | 182 | home.panelDesigner | StringLiteral | Feeders |
| frontend/src/components/sections/PanelDesignerSection.tsx | 183 | home.panelDesigner | StringLiteral | price |
| frontend/src/components/sections/PanelDesignerSection.tsx | 183 | home.panelDesigner | StringLiteral | Price |
| frontend/src/components/sections/PanelDesignerSection.tsx | 184 | home.panelDesigner | StringLiteral | save |
| frontend/src/components/sections/PanelDesignerSection.tsx | 184 | home.panelDesigner | StringLiteral | First saved job |
| frontend/src/components/sections/PanelDesignerSection.tsx | 185 | home.panelDesigner | StringLiteral | save |
| frontend/src/components/sections/PanelDesignerSection.tsx | 197 | home.panelDesigner | StringLiteral | Copied. Paste it in WhatsApp. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 197 | home.panelDesigner | StringLiteral | Select the text above and copy it. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 203 | home.panelDesigner | StringLiteral | The example panel isn’t saved. Tap “New job” to start your own. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 208 | home.panelDesigner | TemplateHead | Panel |
| frontend/src/components/sections/PanelDesignerSection.tsx | 208 | home.panelDesigner | StringLiteral | ? |
| frontend/src/components/sections/PanelDesignerSection.tsx | 208 | home.panelDesigner | TemplateMiddle | × |
| frontend/src/components/sections/PanelDesignerSection.tsx | 208 | home.panelDesigner | StringLiteral | ? |
| frontend/src/components/sections/PanelDesignerSection.tsx | 208 | home.panelDesigner | TemplateMiddle | × |
| frontend/src/components/sections/PanelDesignerSection.tsx | 208 | home.panelDesigner | StringLiteral | ? |
| frontend/src/components/sections/PanelDesignerSection.tsx | 214 | home.panelDesigner | JsxText | You have |
| frontend/src/components/sections/PanelDesignerSection.tsx | 214 | home.panelDesigner | JsxText | saved jobs. Delete one to save this job, or |
| frontend/src/components/sections/PanelDesignerSection.tsx | 215 | home.panelDesigner | StringLiteral | #pd-pro |
| frontend/src/components/sections/PanelDesignerSection.tsx | 215 | home.panelDesigner | StringLiteral | font-semibold underline |
| frontend/src/components/sections/PanelDesignerSection.tsx | 216 | home.panelDesigner | JsxText | upgrade to Pro |
| frontend/src/components/sections/PanelDesignerSection.tsx | 218 | home.panelDesigner | JsxText | to see the upcoming subscription. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 224 | home.panelDesigner | StringLiteral | Saved. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 224 | home.panelDesigner | StringLiteral | This browser blocked saving. Copy the summary instead. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 230 | home.panelDesigner | StringLiteral | Replace the current panel inputs with this template? Save your job first if you want to keep it. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 244 | home.panelDesigner | TemplateHead | Loaded “ |
| frontend/src/components/sections/PanelDesignerSection.tsx | 244 | home.panelDesigner | LastTemplateToken | ”. Customise it, then save your own copy in this browser. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 248 | home.panelDesigner | StringLiteral | panel-designer |
| frontend/src/components/sections/PanelDesignerSection.tsx | 249 | home.panelDesigner | StringLiteral | mx-auto max-w-[900px] |
| frontend/src/components/sections/PanelDesignerSection.tsx | 250 | home.panelDesigner | StringLiteral | Published panel designs |
| frontend/src/components/sections/PanelDesignerSection.tsx | 250 | home.panelDesigner | StringLiteral | mb-6 rounded-lg border border-line bg-soft p-5 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 251 | home.panelDesigner | StringLiteral | font-display text-lg font-semibold text-ink |
| frontend/src/components/sections/PanelDesignerSection.tsx | 251 | home.panelDesigner | JsxText | Start from a Solvix panel design |
| frontend/src/components/sections/PanelDesignerSection.tsx | 252 | home.panelDesigner | StringLiteral | mt-1 text-sm text-sub |
| frontend/src/components/sections/PanelDesignerSection.tsx | 252 | home.panelDesigner | JsxText | Load a published template, then adjust its dimensions, feeders and costs for your job. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 254 | home.panelDesigner | StringLiteral | status |
| frontend/src/components/sections/PanelDesignerSection.tsx | 254 | home.panelDesigner | StringLiteral | mt-3 text-sm text-sub |
| frontend/src/components/sections/PanelDesignerSection.tsx | 254 | home.panelDesigner | JsxText | Loading panel designs… |
| frontend/src/components/sections/PanelDesignerSection.tsx | 256 | home.panelDesigner | StringLiteral | status |
| frontend/src/components/sections/PanelDesignerSection.tsx | 256 | home.panelDesigner | StringLiteral | mt-3 text-sm text-sub |
| frontend/src/components/sections/PanelDesignerSection.tsx | 257 | home.panelDesigner | JsxText | Published designs are unavailable. You can still design a panel below. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 258 | home.panelDesigner | StringLiteral | link |
| frontend/src/components/sections/PanelDesignerSection.tsx | 258 | home.panelDesigner | StringLiteral | h-auto p-0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 258 | home.panelDesigner | JsxText | Retry |
| frontend/src/components/sections/PanelDesignerSection.tsx | 261 | home.panelDesigner | StringLiteral | mt-4 divide-y divide-line |
| frontend/src/components/sections/PanelDesignerSection.tsx | 263 | home.panelDesigner | StringLiteral | flex flex-wrap items-center justify-between gap-3 py-3 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 265 | home.panelDesigner | StringLiteral | font-display font-semibold text-ink |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | home.panelDesigner | StringLiteral | text-sm text-sub |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | home.panelDesigner | JsxText | × |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | home.panelDesigner | JsxText | × |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | home.panelDesigner | JsxText | mm · |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | home.panelDesigner | StringLiteral | wall |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | home.panelDesigner | StringLiteral | Wall-mounted |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | home.panelDesigner | StringLiteral | Floor-standing |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | home.panelDesigner | JsxText | · |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | home.panelDesigner | JsxText | feeder rows |
| frontend/src/components/sections/PanelDesignerSection.tsx | 268 | home.panelDesigner | StringLiteral | outline |
| frontend/src/components/sections/PanelDesignerSection.tsx | 268 | home.panelDesigner | TemplateHead | Load design: |
| frontend/src/components/sections/PanelDesignerSection.tsx | 268 | home.panelDesigner | JsxText | Load design |
| frontend/src/components/sections/PanelDesignerSection.tsx | 272 | home.panelDesigner | StringLiteral | mt-3 text-sm text-sub |
| frontend/src/components/sections/PanelDesignerSection.tsx | 272 | home.panelDesigner | JsxText | No published designs yet. Start a new panel below. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 275 | home.panelDesigner | StringLiteral | mb-4 flex flex-wrap items-center gap-2.5 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 284 | home.panelDesigner | JsxText | New job |
| frontend/src/components/sections/PanelDesignerSection.tsx | 294 | home.panelDesigner | JsxText | Load example panel |
| frontend/src/components/sections/PanelDesignerSection.tsx | 297 | home.panelDesigner | StringLiteral | flex-1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 300 | home.panelDesigner | StringLiteral | inline-flex overflow-hidden rounded-full border-[1.5px] border-line bg-white |
| frontend/src/components/sections/PanelDesignerSection.tsx | 301 | home.panelDesigner | StringLiteral | group |
| frontend/src/components/sections/PanelDesignerSection.tsx | 302 | home.panelDesigner | StringLiteral | Help language |
| frontend/src/components/sections/PanelDesignerSection.tsx | 304 | home.panelDesigner | StringLiteral | en |
| frontend/src/components/sections/PanelDesignerSection.tsx | 304 | home.panelDesigner | StringLiteral | hi |
| frontend/src/components/sections/PanelDesignerSection.tsx | 306 | home.panelDesigner | StringLiteral | outline |
| frontend/src/components/sections/PanelDesignerSection.tsx | 308 | home.panelDesigner | StringLiteral | button |
| frontend/src/components/sections/PanelDesignerSection.tsx | 312 | home.panelDesigner | StringLiteral | cursor-pointer px-3.5 py-2 font-display text-[13.5px] font-semibold transition-colors |
| frontend/src/components/sections/PanelDesignerSection.tsx | 313 | home.panelDesigner | StringLiteral | bg-ink text-white |
| frontend/src/components/sections/PanelDesignerSection.tsx | 313 | home.panelDesigner | StringLiteral | text-ink |
| frontend/src/components/sections/PanelDesignerSection.tsx | 316 | home.panelDesigner | StringLiteral | en |
| frontend/src/components/sections/PanelDesignerSection.tsx | 316 | home.panelDesigner | StringLiteral | English |
| frontend/src/components/sections/PanelDesignerSection.tsx | 316 | home.panelDesigner | StringLiteral | Hinglish |
| frontend/src/components/sections/PanelDesignerSection.tsx | 321 | home.panelDesigner | TemplateMiddle | ?text= |
| frontend/src/components/sections/PanelDesignerSection.tsx | 321 | home.panelDesigner | StringLiteral | Hi Solvix, I need help with the Panel Designer. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 322 | home.panelDesigner | JsxText | WhatsApp help |
| frontend/src/components/sections/PanelDesignerSection.tsx | 327 | home.panelDesigner | StringLiteral | status |
| frontend/src/components/sections/PanelDesignerSection.tsx | 327 | home.panelDesigner | StringLiteral | mb-5 text-sm text-sub |
| frontend/src/components/sections/PanelDesignerSection.tsx | 327 | home.panelDesigner | JsxText | Enter your panel inputs below, then submit to see weight, recommendations, price and summary. Editing or saving inputs does not use credits. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 331 | home.panelDesigner | StringLiteral | mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-[#C9D6E8] bg-[#FAFCFF] px-3.5 py-3 text-[13.5px] text-sub |
| frontend/src/components/sections/PanelDesignerSection.tsx | 332 | home.panelDesigner | StringLiteral | mr-1 font-display text-ink |
| frontend/src/components/sections/PanelDesignerSection.tsx | 332 | home.panelDesigner | JsxText | Getting started |
| frontend/src/components/sections/PanelDesignerSection.tsx | 337 | home.panelDesigner | StringLiteral | inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 339 | home.panelDesigner | StringLiteral | border-[#BFE5CD] bg-[#EFFAF3] text-[#14532D] |
| frontend/src/components/sections/PanelDesignerSection.tsx | 340 | home.panelDesigner | StringLiteral | border-line bg-white |
| frontend/src/components/sections/PanelDesignerSection.tsx | 345 | home.panelDesigner | StringLiteral | size-2 rounded-full border-[1.5px] |
| frontend/src/components/sections/PanelDesignerSection.tsx | 346 | home.panelDesigner | StringLiteral | border-[#2E9D5B] bg-[#2E9D5B] |
| frontend/src/components/sections/PanelDesignerSection.tsx | 346 | home.panelDesigner | StringLiteral | border-[#A9B8CD] |
| frontend/src/components/sections/PanelDesignerSection.tsx | 348 | home.panelDesigner | StringLiteral | true |
| frontend/src/components/sections/PanelDesignerSection.tsx | 357 | home.panelDesigner | StringLiteral | mb-3.5 rounded-xl border border-line bg-white p-[clamp(20px,3vw,30px)] |
| frontend/src/components/sections/PanelDesignerSection.tsx | 358 | home.panelDesigner | StringLiteral | grid gap-3.5 sm:grid-cols-2 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 359 | home.panelDesigner | StringLiteral | pd-name |
| frontend/src/components/sections/PanelDesignerSection.tsx | 359 | home.panelDesigner | StringLiteral | Panel name |
| frontend/src/components/sections/PanelDesignerSection.tsx | 359 | home.panelDesigner | StringLiteral | name |
| frontend/src/components/sections/PanelDesignerSection.tsx | 361 | home.panelDesigner | StringLiteral | pd-name |
| frontend/src/components/sections/PanelDesignerSection.tsx | 363 | home.panelDesigner | StringLiteral | name |
| frontend/src/components/sections/PanelDesignerSection.tsx | 364 | home.panelDesigner | StringLiteral | e.g. SPDB-1 to 32 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 368 | home.panelDesigner | StringLiteral | pd-qty |
| frontend/src/components/sections/PanelDesignerSection.tsx | 368 | home.panelDesigner | StringLiteral | Order quantity |
| frontend/src/components/sections/PanelDesignerSection.tsx | 368 | home.panelDesigner | StringLiteral | qty |
| frontend/src/components/sections/PanelDesignerSection.tsx | 368 | home.panelDesigner | StringLiteral | nos |
| frontend/src/components/sections/PanelDesignerSection.tsx | 370 | home.panelDesigner | StringLiteral | pd-qty |
| frontend/src/components/sections/PanelDesignerSection.tsx | 371 | home.panelDesigner | StringLiteral | number |
| frontend/src/components/sections/PanelDesignerSection.tsx | 374 | home.panelDesigner | StringLiteral | numeric |
| frontend/src/components/sections/PanelDesignerSection.tsx | 376 | home.panelDesigner | StringLiteral | qty |
| frontend/src/components/sections/PanelDesignerSection.tsx | 377 | home.panelDesigner | StringLiteral | pr-12 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 384 | home.panelDesigner | StringLiteral | pd-step-1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 384 | home.panelDesigner | StringLiteral | Panel size |
| frontend/src/components/sections/PanelDesignerSection.tsx | 385 | home.panelDesigner | StringLiteral | grid grid-cols-3 gap-3.5 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 386 | home.panelDesigner | StringLiteral | H |
| frontend/src/components/sections/PanelDesignerSection.tsx | 386 | home.panelDesigner | StringLiteral | W |
| frontend/src/components/sections/PanelDesignerSection.tsx | 386 | home.panelDesigner | StringLiteral | D |
| frontend/src/components/sections/PanelDesignerSection.tsx | 389 | home.panelDesigner | TemplateHead | pd- |
| frontend/src/components/sections/PanelDesignerSection.tsx | 390 | home.panelDesigner | StringLiteral | Height |
| frontend/src/components/sections/PanelDesignerSection.tsx | 390 | home.panelDesigner | StringLiteral | Width |
| frontend/src/components/sections/PanelDesignerSection.tsx | 390 | home.panelDesigner | StringLiteral | Depth |
| frontend/src/components/sections/PanelDesignerSection.tsx | 393 | home.panelDesigner | StringLiteral | mm |
| frontend/src/components/sections/PanelDesignerSection.tsx | 396 | home.panelDesigner | TemplateHead | pd- |
| frontend/src/components/sections/PanelDesignerSection.tsx | 397 | home.panelDesigner | StringLiteral | number |
| frontend/src/components/sections/PanelDesignerSection.tsx | 400 | home.panelDesigner | StringLiteral | numeric |
| frontend/src/components/sections/PanelDesignerSection.tsx | 401 | home.panelDesigner | StringLiteral | 800 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 401 | home.panelDesigner | StringLiteral | 600 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 401 | home.panelDesigner | StringLiteral | 250 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 404 | home.panelDesigner | StringLiteral | pr-10 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 410 | home.panelDesigner | StringLiteral | mt-3.5 grid gap-3.5 sm:grid-cols-3 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 412 | home.panelDesigner | StringLiteral | Mounting |
| frontend/src/components/sections/PanelDesignerSection.tsx | 413 | home.panelDesigner | StringLiteral | mount |
| frontend/src/components/sections/PanelDesignerSection.tsx | 418 | home.panelDesigner | StringLiteral | wall |
| frontend/src/components/sections/PanelDesignerSection.tsx | 418 | home.panelDesigner | StringLiteral | Wall |
| frontend/src/components/sections/PanelDesignerSection.tsx | 419 | home.panelDesigner | StringLiteral | floor |
| frontend/src/components/sections/PanelDesignerSection.tsx | 419 | home.panelDesigner | StringLiteral | Floor |
| frontend/src/components/sections/PanelDesignerSection.tsx | 422 | home.panelDesigner | StringLiteral | pd-t |
| frontend/src/components/sections/PanelDesignerSection.tsx | 422 | home.panelDesigner | StringLiteral | Sheet thickness |
| frontend/src/components/sections/PanelDesignerSection.tsx | 422 | home.panelDesigner | StringLiteral | t |
| frontend/src/components/sections/PanelDesignerSection.tsx | 422 | home.panelDesigner | StringLiteral | mm |
| frontend/src/components/sections/PanelDesignerSection.tsx | 424 | home.panelDesigner | StringLiteral | pd-t |
| frontend/src/components/sections/PanelDesignerSection.tsx | 425 | home.panelDesigner | StringLiteral | number |
| frontend/src/components/sections/PanelDesignerSection.tsx | 428 | home.panelDesigner | StringLiteral | decimal |
| frontend/src/components/sections/PanelDesignerSection.tsx | 430 | home.panelDesigner | StringLiteral | t |
| frontend/src/components/sections/PanelDesignerSection.tsx | 431 | home.panelDesigner | StringLiteral | pr-10 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 434 | home.panelDesigner | StringLiteral | pd-doors |
| frontend/src/components/sections/PanelDesignerSection.tsx | 434 | home.panelDesigner | StringLiteral | Doors |
| frontend/src/components/sections/PanelDesignerSection.tsx | 434 | home.panelDesigner | StringLiteral | doors |
| frontend/src/components/sections/PanelDesignerSection.tsx | 435 | home.panelDesigner | StringLiteral | doors |
| frontend/src/components/sections/PanelDesignerSection.tsx | 436 | home.panelDesigner | StringLiteral | pd-doors |
| frontend/src/components/sections/PanelDesignerSection.tsx | 437 | home.panelDesigner | StringLiteral | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 437 | home.panelDesigner | StringLiteral | 2 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 437 | home.panelDesigner | StringLiteral | 3 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 437 | home.panelDesigner | StringLiteral | 4 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 446 | home.panelDesigner | StringLiteral | pd-step-2 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 446 | home.panelDesigner | StringLiteral | Weight & fabrication |
| frontend/src/components/sections/PanelDesignerSection.tsx | 447 | home.panelDesigner | StringLiteral | grid gap-3.5 sm:grid-cols-2 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 448 | home.panelDesigner | StringLiteral | pd-wf |
| frontend/src/components/sections/PanelDesignerSection.tsx | 448 | home.panelDesigner | StringLiteral | Wastage factor |
| frontend/src/components/sections/PanelDesignerSection.tsx | 448 | home.panelDesigner | StringLiteral | wf |
| frontend/src/components/sections/PanelDesignerSection.tsx | 448 | home.panelDesigner | StringLiteral | × |
| frontend/src/components/sections/PanelDesignerSection.tsx | 450 | home.panelDesigner | StringLiteral | pd-wf |
| frontend/src/components/sections/PanelDesignerSection.tsx | 451 | home.panelDesigner | StringLiteral | number |
| frontend/src/components/sections/PanelDesignerSection.tsx | 454 | home.panelDesigner | StringLiteral | decimal |
| frontend/src/components/sections/PanelDesignerSection.tsx | 456 | home.panelDesigner | StringLiteral | wastage |
| frontend/src/components/sections/PanelDesignerSection.tsx | 457 | home.panelDesigner | StringLiteral | pr-10 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 461 | home.panelDesigner | StringLiteral | pd-fab |
| frontend/src/components/sections/PanelDesignerSection.tsx | 462 | home.panelDesigner | StringLiteral | Fabrication rate |
| frontend/src/components/sections/PanelDesignerSection.tsx | 463 | home.panelDesigner | StringLiteral | fab |
| frontend/src/components/sections/PanelDesignerSection.tsx | 465 | home.panelDesigner | StringLiteral | ₹/kg |
| frontend/src/components/sections/PanelDesignerSection.tsx | 468 | home.panelDesigner | StringLiteral | rounded-full bg-destructive px-2 py-0.5 font-display text-[11px] font-semibold tracking-[0.06em] text-white |
| frontend/src/components/sections/PanelDesignerSection.tsx | 469 | home.panelDesigner | JsxText | Enter rate |
| frontend/src/components/sections/PanelDesignerSection.tsx | 475 | home.panelDesigner | StringLiteral | pd-fab |
| frontend/src/components/sections/PanelDesignerSection.tsx | 476 | home.panelDesigner | StringLiteral | number |
| frontend/src/components/sections/PanelDesignerSection.tsx | 479 | home.panelDesigner | StringLiteral | decimal |
| frontend/src/components/sections/PanelDesignerSection.tsx | 480 | home.panelDesigner | StringLiteral | e.g. 180 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 482 | home.panelDesigner | StringLiteral | fabRate |
| frontend/src/components/sections/PanelDesignerSection.tsx | 483 | home.panelDesigner | StringLiteral | pr-14 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 490 | home.panelDesigner | StringLiteral | mt-4 w-full border-collapse text-[14.5px] |
| frontend/src/components/sections/PanelDesignerSection.tsx | 496 | home.panelDesigner | StringLiteral | border-b border-line py-2 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 497 | home.panelDesigner | StringLiteral | border-b border-line py-2 text-right font-display font-semibold text-ink tabular |
| frontend/src/components/sections/PanelDesignerSection.tsx | 498 | home.panelDesigner | JsxText | kg |
| frontend/src/components/sections/PanelDesignerSection.tsx | 503 | home.panelDesigner | StringLiteral | pt-3 font-bold text-ink |
| frontend/src/components/sections/PanelDesignerSection.tsx | 503 | home.panelDesigner | JsxText | Net sheet weight |
| frontend/src/components/sections/PanelDesignerSection.tsx | 504 | home.panelDesigner | StringLiteral | pt-3 text-right font-display font-bold text-ink tabular |
| frontend/src/components/sections/PanelDesignerSection.tsx | 505 | home.panelDesigner | JsxText | kg |
| frontend/src/components/sections/PanelDesignerSection.tsx | 511 | home.panelDesigner | StringLiteral | py-2 text-sub |
| frontend/src/components/sections/PanelDesignerSection.tsx | 512 | home.panelDesigner | JsxText | Enter your panel inputs, then submit to see the weight. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 520 | home.panelDesigner | StringLiteral | mt-4 grid gap-2.5 sm:grid-cols-2 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 522 | home.panelDesigner | LastTemplateToken | kg |
| frontend/src/components/sections/PanelDesignerSection.tsx | 522 | home.panelDesigner | StringLiteral | — |
| frontend/src/components/sections/PanelDesignerSection.tsx | 523 | home.panelDesigner | StringLiteral | Billed weight per panel |
| frontend/src/components/sections/PanelDesignerSection.tsx | 530 | home.panelDesigner | StringLiteral | Enter rate |
| frontend/src/components/sections/PanelDesignerSection.tsx | 531 | home.panelDesigner | StringLiteral | — |
| frontend/src/components/sections/PanelDesignerSection.tsx | 533 | home.panelDesigner | StringLiteral | Fabrication cost per panel |
| frontend/src/components/sections/PanelDesignerSection.tsx | 540 | home.panelDesigner | StringLiteral | pd-step-3 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 540 | home.panelDesigner | StringLiteral | Feeders |
| frontend/src/components/sections/PanelDesignerSection.tsx | 547 | home.panelDesigner | StringLiteral | mt-4 grid gap-3.5 sm:grid-cols-2 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 548 | home.panelDesigner | StringLiteral | pd-div |
| frontend/src/components/sections/PanelDesignerSection.tsx | 548 | home.panelDesigner | StringLiteral | Diversity factor |
| frontend/src/components/sections/PanelDesignerSection.tsx | 548 | home.panelDesigner | StringLiteral | div |
| frontend/src/components/sections/PanelDesignerSection.tsx | 550 | home.panelDesigner | StringLiteral | pd-div |
| frontend/src/components/sections/PanelDesignerSection.tsx | 551 | home.panelDesigner | StringLiteral | number |
| frontend/src/components/sections/PanelDesignerSection.tsx | 554 | home.panelDesigner | StringLiteral | decimal |
| frontend/src/components/sections/PanelDesignerSection.tsx | 556 | home.panelDesigner | StringLiteral | diversity |
| frontend/src/components/sections/PanelDesignerSection.tsx | 561 | home.panelDesigner | StringLiteral | Busbar material |
| frontend/src/components/sections/PanelDesignerSection.tsx | 562 | home.panelDesigner | StringLiteral | mat |
| frontend/src/components/sections/PanelDesignerSection.tsx | 567 | home.panelDesigner | StringLiteral | al |
| frontend/src/components/sections/PanelDesignerSection.tsx | 567 | home.panelDesigner | StringLiteral | Aluminium |
| frontend/src/components/sections/PanelDesignerSection.tsx | 568 | home.panelDesigner | StringLiteral | cu |
| frontend/src/components/sections/PanelDesignerSection.tsx | 568 | home.panelDesigner | StringLiteral | Copper |
| frontend/src/components/sections/PanelDesignerSection.tsx | 575 | home.panelDesigner | StringLiteral | mt-4 grid gap-2.5 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 579 | home.panelDesigner | TemplateHead | Incomer: |
| frontend/src/components/sections/PanelDesignerSection.tsx | 579 | home.panelDesigner | TemplateMiddle | A |
| frontend/src/components/sections/PanelDesignerSection.tsx | 579 | home.panelDesigner | TemplateMiddle | , |
| frontend/src/components/sections/PanelDesignerSection.tsx | 581 | home.panelDesigner | JsxText | Why: connected load |
| frontend/src/components/sections/PanelDesignerSection.tsx | 581 | home.panelDesigner | JsxText | A per phase × diversity |
| frontend/src/components/sections/PanelDesignerSection.tsx | 582 | home.panelDesigner | JsxText | = |
| frontend/src/components/sections/PanelDesignerSection.tsx | 582 | home.panelDesigner | JsxText | A; ↵                   largest outgoing |
| frontend/src/components/sections/PanelDesignerSection.tsx | 583 | home.panelDesigner | JsxText | A. Next standard rating above ↵                   both is |
| frontend/src/components/sections/PanelDesignerSection.tsx | 584 | home.panelDesigner | JsxText | A. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 589 | home.panelDesigner | TemplateHead | Busbar: |
| frontend/src/components/sections/PanelDesignerSection.tsx | 589 | home.panelDesigner | TemplateMiddle | per phase |
| frontend/src/components/sections/PanelDesignerSection.tsx | 591 | home.panelDesigner | TemplateHead | , neutral |
| frontend/src/components/sections/PanelDesignerSection.tsx | 595 | home.panelDesigner | JsxText | Why: |
| frontend/src/components/sections/PanelDesignerSection.tsx | 595 | home.panelDesigner | JsxText | A ÷ |
| frontend/src/components/sections/PanelDesignerSection.tsx | 595 | home.panelDesigner | StringLiteral | al |
| frontend/src/components/sections/PanelDesignerSection.tsx | 595 | home.panelDesigner | JsxText | A/mm² = |
| frontend/src/components/sections/PanelDesignerSection.tsx | 596 | home.panelDesigner | JsxText | mm² needed; |
| frontend/src/components/sections/PanelDesignerSection.tsx | 597 | home.panelDesigner | LastTemplateToken | runs of |
| frontend/src/components/sections/PanelDesignerSection.tsx | 598 | home.panelDesigner | JsxText | × |
| frontend/src/components/sections/PanelDesignerSection.tsx | 598 | home.panelDesigner | JsxText | gives |
| frontend/src/components/sections/PanelDesignerSection.tsx | 598 | home.panelDesigner | JsxText | mm². |
| frontend/src/components/sections/PanelDesignerSection.tsx | 599 | home.panelDesigner | StringLiteral | Neutral sized at half of phase. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 602 | home.panelDesigner | StringLiteral | Busbar: special design needed |
| frontend/src/components/sections/PanelDesignerSection.tsx | 603 | home.panelDesigner | JsxText | Above |
| frontend/src/components/sections/PanelDesignerSection.tsx | 603 | home.panelDesigner | JsxText | A, get the busbar designed for your enclosure. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 608 | home.panelDesigner | StringLiteral | Incomer and busbar |
| frontend/src/components/sections/PanelDesignerSection.tsx | 609 | home.panelDesigner | StringLiteral | Add at least one feeder with a rating and submit again to get a suggested incomer and busbar. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 609 | home.panelDesigner | StringLiteral | Submit your panel inputs to see the suggested incomer and busbar. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 616 | home.panelDesigner | StringLiteral | pd-step-4 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 616 | home.panelDesigner | StringLiteral | Quick price |
| frontend/src/components/sections/PanelDesignerSection.tsx | 617 | home.panelDesigner | StringLiteral | grid gap-3.5 sm:grid-cols-3 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 620 | home.panelDesigner | StringLiteral | busbar |
| frontend/src/components/sections/PanelDesignerSection.tsx | 620 | home.panelDesigner | StringLiteral | Busbar |
| frontend/src/components/sections/PanelDesignerSection.tsx | 620 | home.panelDesigner | StringLiteral | cbus |
| frontend/src/components/sections/PanelDesignerSection.tsx | 621 | home.panelDesigner | StringLiteral | wiring |
| frontend/src/components/sections/PanelDesignerSection.tsx | 621 | home.panelDesigner | StringLiteral | Wiring |
| frontend/src/components/sections/PanelDesignerSection.tsx | 621 | home.panelDesigner | StringLiteral | cwire |
| frontend/src/components/sections/PanelDesignerSection.tsx | 622 | home.panelDesigner | StringLiteral | switchgear |
| frontend/src/components/sections/PanelDesignerSection.tsx | 622 | home.panelDesigner | StringLiteral | Switchgear |
| frontend/src/components/sections/PanelDesignerSection.tsx | 622 | home.panelDesigner | StringLiteral | csw |
| frontend/src/components/sections/PanelDesignerSection.tsx | 623 | home.panelDesigner | StringLiteral | accessories |
| frontend/src/components/sections/PanelDesignerSection.tsx | 623 | home.panelDesigner | StringLiteral | Accessories |
| frontend/src/components/sections/PanelDesignerSection.tsx | 623 | home.panelDesigner | StringLiteral | cacc |
| frontend/src/components/sections/PanelDesignerSection.tsx | 624 | home.panelDesigner | StringLiteral | labour |
| frontend/src/components/sections/PanelDesignerSection.tsx | 624 | home.panelDesigner | StringLiteral | Labour |
| frontend/src/components/sections/PanelDesignerSection.tsx | 624 | home.panelDesigner | StringLiteral | clab |
| frontend/src/components/sections/PanelDesignerSection.tsx | 629 | home.panelDesigner | TemplateHead | pd- |
| frontend/src/components/sections/PanelDesignerSection.tsx | 633 | home.panelDesigner | StringLiteral | ₹ |
| frontend/src/components/sections/PanelDesignerSection.tsx | 634 | home.panelDesigner | StringLiteral | start |
| frontend/src/components/sections/PanelDesignerSection.tsx | 637 | home.panelDesigner | TemplateHead | pd- |
| frontend/src/components/sections/PanelDesignerSection.tsx | 638 | home.panelDesigner | StringLiteral | number |
| frontend/src/components/sections/PanelDesignerSection.tsx | 641 | home.panelDesigner | StringLiteral | decimal |
| frontend/src/components/sections/PanelDesignerSection.tsx | 642 | home.panelDesigner | StringLiteral | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 645 | home.panelDesigner | StringLiteral | pl-7 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 651 | home.panelDesigner | StringLiteral | pd-fabcost |
| frontend/src/components/sections/PanelDesignerSection.tsx | 652 | home.panelDesigner | StringLiteral | Fabrication (from step 2) |
| frontend/src/components/sections/PanelDesignerSection.tsx | 654 | home.panelDesigner | StringLiteral | ₹ |
| frontend/src/components/sections/PanelDesignerSection.tsx | 655 | home.panelDesigner | StringLiteral | start |
| frontend/src/components/sections/PanelDesignerSection.tsx | 658 | home.panelDesigner | StringLiteral | pd-fabcost |
| frontend/src/components/sections/PanelDesignerSection.tsx | 661 | home.panelDesigner | StringLiteral | en-IN |
| frontend/src/components/sections/PanelDesignerSection.tsx | 661 | home.panelDesigner | StringLiteral | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 662 | home.panelDesigner | StringLiteral | bg-soft pl-7 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 667 | home.panelDesigner | StringLiteral | mt-3.5 grid gap-3.5 sm:grid-cols-2 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 668 | home.panelDesigner | StringLiteral | pd-profit |
| frontend/src/components/sections/PanelDesignerSection.tsx | 668 | home.panelDesigner | StringLiteral | Profit |
| frontend/src/components/sections/PanelDesignerSection.tsx | 668 | home.panelDesigner | StringLiteral | profit |
| frontend/src/components/sections/PanelDesignerSection.tsx | 668 | home.panelDesigner | StringLiteral | % |
| frontend/src/components/sections/PanelDesignerSection.tsx | 670 | home.panelDesigner | StringLiteral | pd-profit |
| frontend/src/components/sections/PanelDesignerSection.tsx | 671 | home.panelDesigner | StringLiteral | number |
| frontend/src/components/sections/PanelDesignerSection.tsx | 674 | home.panelDesigner | StringLiteral | decimal |
| frontend/src/components/sections/PanelDesignerSection.tsx | 676 | home.panelDesigner | StringLiteral | profit |
| frontend/src/components/sections/PanelDesignerSection.tsx | 677 | home.panelDesigner | StringLiteral | pr-10 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 680 | home.panelDesigner | StringLiteral | pd-gst |
| frontend/src/components/sections/PanelDesignerSection.tsx | 680 | home.panelDesigner | StringLiteral | GST |
| frontend/src/components/sections/PanelDesignerSection.tsx | 680 | home.panelDesigner | StringLiteral | gst |
| frontend/src/components/sections/PanelDesignerSection.tsx | 680 | home.panelDesigner | StringLiteral | % |
| frontend/src/components/sections/PanelDesignerSection.tsx | 682 | home.panelDesigner | StringLiteral | pd-gst |
| frontend/src/components/sections/PanelDesignerSection.tsx | 683 | home.panelDesigner | StringLiteral | number |
| frontend/src/components/sections/PanelDesignerSection.tsx | 686 | home.panelDesigner | StringLiteral | decimal |
| frontend/src/components/sections/PanelDesignerSection.tsx | 688 | home.panelDesigner | StringLiteral | gst |
| frontend/src/components/sections/PanelDesignerSection.tsx | 689 | home.panelDesigner | StringLiteral | pr-10 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 696 | home.panelDesigner | StringLiteral | mt-4 grid gap-2.5 sm:grid-cols-2 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 698 | home.panelDesigner | StringLiteral | — |
| frontend/src/components/sections/PanelDesignerSection.tsx | 699 | home.panelDesigner | StringLiteral | Your cost per panel (internal) |
| frontend/src/components/sections/PanelDesignerSection.tsx | 702 | home.panelDesigner | StringLiteral | — |
| frontend/src/components/sections/PanelDesignerSection.tsx | 703 | home.panelDesigner | StringLiteral | Selling price per panel, before GST |
| frontend/src/components/sections/PanelDesignerSection.tsx | 706 | home.panelDesigner | StringLiteral | — |
| frontend/src/components/sections/PanelDesignerSection.tsx | 707 | home.panelDesigner | TemplateHead | Selling price per panel, with |
| frontend/src/components/sections/PanelDesignerSection.tsx | 707 | home.panelDesigner | LastTemplateToken | % GST |
| frontend/src/components/sections/PanelDesignerSection.tsx | 711 | home.panelDesigner | StringLiteral | — |
| frontend/src/components/sections/PanelDesignerSection.tsx | 712 | home.panelDesigner | TemplateHead | Total for |
| frontend/src/components/sections/PanelDesignerSection.tsx | 712 | home.panelDesigner | TemplateMiddle | panel |
| frontend/src/components/sections/PanelDesignerSection.tsx | 712 | home.panelDesigner | StringLiteral | s |
| frontend/src/components/sections/PanelDesignerSection.tsx | 712 | home.panelDesigner | LastTemplateToken | , with GST |
| frontend/src/components/sections/PanelDesignerSection.tsx | 718 | home.panelDesigner | StringLiteral | mt-3 rounded-lg bg-[#FDEDED] px-3 py-2.5 text-[13.5px] text-[#7A1F1F] |
| frontend/src/components/sections/PanelDesignerSection.tsx | 719 | home.panelDesigner | JsxText | Fabrication rate is missing in step 2, so this price leaves out fabrication cost. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 725 | home.panelDesigner | StringLiteral | pd-step-5 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 725 | home.panelDesigner | StringLiteral | WhatsApp summary |
| frontend/src/components/sections/PanelDesignerSection.tsx | 726 | home.panelDesigner | StringLiteral | pd-summary |
| frontend/src/components/sections/PanelDesignerSection.tsx | 726 | home.panelDesigner | StringLiteral | sr-only |
| frontend/src/components/sections/PanelDesignerSection.tsx | 727 | home.panelDesigner | JsxText | Summary to send |
| frontend/src/components/sections/PanelDesignerSection.tsx | 730 | home.panelDesigner | StringLiteral | pd-summary |
| frontend/src/components/sections/PanelDesignerSection.tsx | 733 | home.panelDesigner | StringLiteral | min-h-[220px] w-full resize-y rounded-lg border-[1.5px] border-line bg-[#FAFCFF] px-3.5 py-3 font-mono text-sm leading-[1.55] text-body |
| frontend/src/components/sections/PanelDesignerSection.tsx | 735 | home.panelDesigner | StringLiteral | mt-3 flex flex-wrap items-center gap-2.5 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 737 | home.panelDesigner | JsxText | Copy summary |
| frontend/src/components/sections/PanelDesignerSection.tsx | 739 | home.panelDesigner | TemplateHead | https://wa.me/?text= |
| frontend/src/components/sections/PanelDesignerSection.tsx | 740 | home.panelDesigner | JsxText | Open in WhatsApp |
| frontend/src/components/sections/PanelDesignerSection.tsx | 742 | home.panelDesigner | StringLiteral | text-[13.5px] text-[#14532D] |
| frontend/src/components/sections/PanelDesignerSection.tsx | 742 | home.panelDesigner | StringLiteral | polite |
| frontend/src/components/sections/PanelDesignerSection.tsx | 746 | home.panelDesigner | StringLiteral | mt-2.5 text-[13px] text-sub |
| frontend/src/components/sections/PanelDesignerSection.tsx | 747 | home.panelDesigner | JsxText | Your costs and profit never appear in this summary. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 752 | home.panelDesigner | StringLiteral | pd-step-6 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 752 | home.panelDesigner | StringLiteral | Saved jobs |
| frontend/src/components/sections/PanelDesignerSection.tsx | 753 | home.panelDesigner | StringLiteral | -mt-3 mb-3 text-[15px] text-sub |
| frontend/src/components/sections/PanelDesignerSection.tsx | 754 | home.panelDesigner | JsxText | ( |
| frontend/src/components/sections/PanelDesignerSection.tsx | 754 | home.panelDesigner | JsxText | of |
| frontend/src/components/sections/PanelDesignerSection.tsx | 754 | home.panelDesigner | JsxText | ) |
| frontend/src/components/sections/PanelDesignerSection.tsx | 757 | home.panelDesigner | StringLiteral | grid gap-2 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 762 | home.panelDesigner | StringLiteral | flex items-center gap-3 rounded-lg border border-line px-3 py-2.5 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 764 | home.panelDesigner | StringLiteral | min-w-0 flex-1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 765 | home.panelDesigner | StringLiteral | font-display text-ink |
| frontend/src/components/sections/PanelDesignerSection.tsx | 766 | home.panelDesigner | StringLiteral | block text-[12.5px] text-sub |
| frontend/src/components/sections/PanelDesignerSection.tsx | 767 | home.panelDesigner | JsxText | Saved |
| frontend/src/components/sections/PanelDesignerSection.tsx | 768 | home.panelDesigner | StringLiteral | en-IN |
| frontend/src/components/sections/PanelDesignerSection.tsx | 769 | home.panelDesigner | StringLiteral | numeric |
| frontend/src/components/sections/PanelDesignerSection.tsx | 770 | home.panelDesigner | StringLiteral | short |
| frontend/src/components/sections/PanelDesignerSection.tsx | 771 | home.panelDesigner | StringLiteral | numeric |
| frontend/src/components/sections/PanelDesignerSection.tsx | 773 | home.panelDesigner | StringLiteral | · open now |
| frontend/src/components/sections/PanelDesignerSection.tsx | 783 | home.panelDesigner | StringLiteral | pd-step-1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 783 | home.panelDesigner | StringLiteral | smooth |
| frontend/src/components/sections/PanelDesignerSection.tsx | 786 | home.panelDesigner | JsxText | Open |
| frontend/src/components/sections/PanelDesignerSection.tsx | 789 | home.panelDesigner | JsxText | Delete |
| frontend/src/components/sections/PanelDesignerSection.tsx | 794 | home.panelDesigner | StringLiteral | rounded-lg border border-dashed border-line p-3.5 text-sm text-sub |
| frontend/src/components/sections/PanelDesignerSection.tsx | 795 | home.panelDesigner | JsxText | No saved jobs yet. Fill in a panel and tap “Save this job”. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 800 | home.panelDesigner | StringLiteral | mt-3 flex flex-wrap items-center gap-2.5 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 802 | home.panelDesigner | JsxText | Save this job |
| frontend/src/components/sections/PanelDesignerSection.tsx | 804 | home.panelDesigner | StringLiteral | text-[13.5px] text-[#14532D] |
| frontend/src/components/sections/PanelDesignerSection.tsx | 804 | home.panelDesigner | StringLiteral | polite |
| frontend/src/components/sections/PanelDesignerSection.tsx | 808 | home.panelDesigner | StringLiteral | mt-2.5 text-[13px] text-sub |
| frontend/src/components/sections/PanelDesignerSection.tsx | 809 | home.panelDesigner | JsxText | Jobs are saved in this browser on this device. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 837 | home.panelDesigner | StringLiteral | inline-flex cursor-pointer items-center gap-2 rounded-full border-[1.5px] font-display font-semibold no-underline transition-colors |
| frontend/src/components/sections/PanelDesignerSection.tsx | 838 | home.panelDesigner | StringLiteral | px-3 py-1.5 text-[13px] |
| frontend/src/components/sections/PanelDesignerSection.tsx | 838 | home.panelDesigner | StringLiteral | px-4 py-2.5 text-sm |
| frontend/src/components/sections/PanelDesignerSection.tsx | 840 | home.panelDesigner | StringLiteral | border-blue bg-blue text-white hover:bg-blue-dark |
| frontend/src/components/sections/PanelDesignerSection.tsx | 841 | home.panelDesigner | StringLiteral | border-line bg-white text-ink hover:border-ink |
| frontend/src/components/sections/PanelDesignerSection.tsx | 842 | home.panelDesigner | StringLiteral | hover:border-destructive hover:text-destructive |
| frontend/src/components/sections/PanelDesignerSection.tsx | 847 | home.panelDesigner | StringLiteral | outline |
| frontend/src/components/sections/PanelDesignerSection.tsx | 847 | home.panelDesigner | StringLiteral | _blank |
| frontend/src/components/sections/PanelDesignerSection.tsx | 847 | home.panelDesigner | StringLiteral | noopener noreferrer |
| frontend/src/components/sections/PanelDesignerSection.tsx | 853 | home.panelDesigner | StringLiteral | outline |
| frontend/src/components/sections/PanelDesignerSection.tsx | 853 | home.panelDesigner | StringLiteral | button |
| frontend/src/components/sections/PanelDesignerSection.tsx | 871 | home.panelDesigner | StringLiteral | rounded-lg border border-line border-l-4 px-3.5 py-3 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 872 | home.panelDesigner | StringLiteral | border-l-line |
| frontend/src/components/sections/PanelDesignerSection.tsx | 872 | home.panelDesigner | StringLiteral | border-l-blue |
| frontend/src/components/sections/PanelDesignerSection.tsx | 875 | home.panelDesigner | StringLiteral | font-display text-lg font-bold |
| frontend/src/components/sections/PanelDesignerSection.tsx | 875 | home.panelDesigner | StringLiteral | text-sub |
| frontend/src/components/sections/PanelDesignerSection.tsx | 875 | home.panelDesigner | StringLiteral | text-ink |
| frontend/src/components/sections/PanelDesignerSection.tsx | 878 | home.panelDesigner | StringLiteral | mt-1 text-[13.5px] text-sub |
| frontend/src/components/sections/PricingSection.tsx | 18 | home.pricing | StringLiteral | (prefers-reduced-motion: reduce) |
| frontend/src/components/sections/PricingSection.tsx | 19 | home.pricing | StringLiteral | (max-width: 767px) |
| frontend/src/components/sections/PricingSection.tsx | 20 | home.pricing | StringLiteral | (min-width: 768px) |
| frontend/src/components/sections/PricingSection.tsx | 33 | home.pricing | StringLiteral | 50% 0% |
| frontend/src/components/sections/PricingSection.tsx | 39 | home.pricing | StringLiteral | power3.out |
| frontend/src/components/sections/PricingSection.tsx | 47 | home.pricing | StringLiteral | top 85% |
| frontend/src/components/sections/PricingSection.tsx | 48 | home.pricing | StringLiteral | bottom top |
| frontend/src/components/sections/PricingSection.tsx | 59 | home.pricing | StringLiteral | pricing |
| frontend/src/components/sections/PricingSection.tsx | 59 | home.pricing | StringLiteral | soft |
| frontend/src/components/sections/PricingSection.tsx | 59 | home.pricing | StringLiteral | overflow-hidden |
| frontend/src/components/sections/PricingSection.tsx | 60 | home.pricing | StringLiteral | [perspective:1250px] [perspective-origin:50%_0%] |
| frontend/src/components/sections/PricingSection.tsx | 61 | home.pricing | StringLiteral | relative isolate rounded-[24px] border border-line bg-white px-4 pt-12 pb-6 sm:px-8 sm:pt-16 sm:pb-8 lg:px-10 |
| frontend/src/components/sections/PricingSection.tsx | 62 | home.pricing | StringLiteral | true |
| frontend/src/components/sections/PricingSection.tsx | 62 | home.pricing | StringLiteral | pointer-events-none absolute top-0 right-0 -z-10 h-56 w-56 rounded-bl-full opacity-50 [background-image:radial-gradient(#CAD6E8_1px,transparent_1px)] [background-size:7px_7px] |
| frontend/src/components/sections/PricingSection.tsx | 63 | home.pricing | StringLiteral | mx-auto max-w-3xl text-center |
| frontend/src/components/sections/PricingSection.tsx | 64 | home.pricing | StringLiteral | outline |
| frontend/src/components/sections/PricingSection.tsx | 64 | home.pricing | StringLiteral | gap-2 rounded-full border-line bg-white px-3 py-1.5 font-normal |
| frontend/src/components/sections/PricingSection.tsx | 64 | home.pricing | StringLiteral | size-3.5 text-blue |
| frontend/src/components/sections/PricingSection.tsx | 64 | home.pricing | StringLiteral | true |
| frontend/src/components/sections/PricingSection.tsx | 64 | home.pricing | JsxText | Solvix Premium |
| frontend/src/components/sections/PricingSection.tsx | 65 | home.pricing | StringLiteral | mt-6 font-display text-[clamp(30px,3.5vw,46px)] leading-[1.15] font-semibold tracking-tight text-ink |
| frontend/src/components/sections/PricingSection.tsx | 65 | home.pricing | JsxText | Better tools for your next big project. |
| frontend/src/components/sections/PricingSection.tsx | 66 | home.pricing | StringLiteral | mx-auto mt-4 max-w-xl text-base leading-relaxed text-sub |
| frontend/src/components/sections/PricingSection.tsx | 66 | home.pricing | JsxText | From renewable energy planning to electrical panel design. Start free, then choose the plan that fits the way you work. |
| frontend/src/components/sections/PricingSection.tsx | 67 | home.pricing | StringLiteral | mt-7 mb-10 flex flex-wrap justify-center gap-3 sm:mb-12 |
| frontend/src/components/sections/PricingSection.tsx | 68 | home.pricing | StringLiteral | outline |
| frontend/src/components/sections/PricingSection.tsx | 68 | home.pricing | StringLiteral | h-11 rounded-lg bg-white px-5 |
| frontend/src/components/sections/PricingSection.tsx | 68 | home.pricing | StringLiteral | /login |
| frontend/src/components/sections/PricingSection.tsx | 68 | home.pricing | JsxText | Start free trial |
| frontend/src/components/sections/PricingSection.tsx | 69 | home.pricing | StringLiteral | h-11 rounded-lg bg-ink px-5 text-white hover:bg-navy |
| frontend/src/components/sections/PricingSection.tsx | 69 | home.pricing | StringLiteral | #premium-plans |
| frontend/src/components/sections/PricingSection.tsx | 69 | home.pricing | JsxText | Explore plans |
| frontend/src/components/sections/PricingSection.tsx | 72 | home.pricing | StringLiteral | premium-plans |
| frontend/src/components/sections/PricingSection.tsx | 72 | home.pricing | StringLiteral | scroll-mt-24 border-t border-line pt-5 |
| frontend/src/components/sections/PricingSection.tsx | 73 | home.pricing | StringLiteral | mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 border-t border-line pt-7 text-sub sm:gap-x-12 |
| frontend/src/components/sections/PricingSection.tsx | 73 | home.pricing | StringLiteral | Engineering disciplines |
| frontend/src/components/sections/PricingSection.tsx | 74 | home.pricing | StringLiteral | Solar energy |
| frontend/src/components/sections/PricingSection.tsx | 74 | home.pricing | StringLiteral | Wind power |
| frontend/src/components/sections/PricingSection.tsx | 74 | home.pricing | StringLiteral | Energy storage |
| frontend/src/components/sections/PricingSection.tsx | 74 | home.pricing | StringLiteral | Electrical panels |
| frontend/src/components/sections/PricingSection.tsx | 74 | home.pricing | StringLiteral | flex items-center gap-2 font-display text-sm font-semibold |
| frontend/src/components/sections/PricingSection.tsx | 74 | home.pricing | StringLiteral | size-5 text-ink |
| frontend/src/components/sections/PricingSection.tsx | 74 | home.pricing | StringLiteral | true |
| frontend/src/components/sections/ProjectsSection.tsx | 12 | home.projects | StringLiteral | solar2 |
| frontend/src/components/sections/ProjectsSection.tsx | 12 | home.projects | StringLiteral | Solar · 16 kW on-grid |
| frontend/src/components/sections/ProjectsSection.tsx | 12 | home.projects | StringLiteral | Balod, Chhattisgarh |
| frontend/src/components/sections/ProjectsSection.tsx | 13 | home.projects | StringLiteral | solar1 |
| frontend/src/components/sections/ProjectsSection.tsx | 13 | home.projects | StringLiteral | Solar |
| frontend/src/components/sections/ProjectsSection.tsx | 13 | home.projects | StringLiteral | Residential rooftop |
| frontend/src/components/sections/ProjectsSection.tsx | 14 | home.projects | StringLiteral | el_mast |
| frontend/src/components/sections/ProjectsSection.tsx | 14 | home.projects | StringLiteral | Electronics |
| frontend/src/components/sections/ProjectsSection.tsx | 14 | home.projects | StringLiteral | High mast lighting |
| frontend/src/components/sections/ProjectsSection.tsx | 15 | home.projects | StringLiteral | el_street |
| frontend/src/components/sections/ProjectsSection.tsx | 15 | home.projects | StringLiteral | Electronics |
| frontend/src/components/sections/ProjectsSection.tsx | 15 | home.projects | StringLiteral | LED street lighting |
| frontend/src/components/sections/ProjectsSection.tsx | 16 | home.projects | StringLiteral | el_night |
| frontend/src/components/sections/ProjectsSection.tsx | 16 | home.projects | StringLiteral | Solar lighting |
| frontend/src/components/sections/ProjectsSection.tsx | 16 | home.projects | StringLiteral | Solar light installation |
| frontend/src/components/sections/ProjectsSection.tsx | 17 | home.projects | StringLiteral | el_solarmast |
| frontend/src/components/sections/ProjectsSection.tsx | 17 | home.projects | StringLiteral | Solar lighting |
| frontend/src/components/sections/ProjectsSection.tsx | 17 | home.projects | StringLiteral | Solar high mast |
| frontend/src/components/sections/ProjectsSection.tsx | 18 | home.projects | StringLiteral | cx_panel |
| frontend/src/components/sections/ProjectsSection.tsx | 18 | home.projects | StringLiteral | Electrical capex |
| frontend/src/components/sections/ProjectsSection.tsx | 18 | home.projects | StringLiteral | PCC panel |
| frontend/src/components/sections/ProjectsSection.tsx | 19 | home.projects | StringLiteral | cx_wiring |
| frontend/src/components/sections/ProjectsSection.tsx | 19 | home.projects | StringLiteral | Electrical capex |
| frontend/src/components/sections/ProjectsSection.tsx | 19 | home.projects | StringLiteral | MCC panel wiring |
| frontend/src/components/sections/ProjectsSection.tsx | 20 | home.projects | StringLiteral | cx_apfc |
| frontend/src/components/sections/ProjectsSection.tsx | 20 | home.projects | StringLiteral | Electrical capex |
| frontend/src/components/sections/ProjectsSection.tsx | 20 | home.projects | StringLiteral | APFC panel |
| frontend/src/components/sections/ProjectsSection.tsx | 21 | home.projects | StringLiteral | cx_open |
| frontend/src/components/sections/ProjectsSection.tsx | 21 | home.projects | StringLiteral | Electrical capex |
| frontend/src/components/sections/ProjectsSection.tsx | 21 | home.projects | StringLiteral | Distribution panel on site |
| frontend/src/components/sections/ProjectsSection.tsx | 22 | home.projects | StringLiteral | dl_dg |
| frontend/src/components/sections/ProjectsSection.tsx | 22 | home.projects | StringLiteral | Equipment |
| frontend/src/components/sections/ProjectsSection.tsx | 22 | home.projects | StringLiteral | 125 kVA DG set |
| frontend/src/components/sections/ProjectsSection.tsx | 23 | home.projects | StringLiteral | dl_worker |
| frontend/src/components/sections/ProjectsSection.tsx | 23 | home.projects | StringLiteral | Workshop |
| frontend/src/components/sections/ProjectsSection.tsx | 23 | home.projects | StringLiteral | Transformer coil winding |
| frontend/src/components/sections/ProjectsSection.tsx | 28 | home.projects | StringLiteral | projects |
| frontend/src/components/sections/ProjectsSection.tsx | 28 | home.projects | StringLiteral | soft |
| frontend/src/components/sections/ProjectsSection.tsx | 30 | home.projects | StringLiteral | Our Deliverables |
| frontend/src/components/sections/ProjectsSection.tsx | 31 | home.projects | StringLiteral | Real work, |
| frontend/src/components/sections/ProjectsSection.tsx | 31 | home.projects | StringLiteral | delivered on site. |
| frontend/src/components/sections/ProjectsSection.tsx | 32 | home.projects | StringLiteral | Photos from our own project sites across Chhattisgarh — solar plants, panels, lighting and power equipment. |
| frontend/src/components/sections/ProjectsSection.tsx | 36 | home.projects | StringLiteral | grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 |
| frontend/src/components/sections/ProjectsSection.tsx | 42 | home.projects | StringLiteral | group m-0 overflow-hidden rounded-lg border border-line bg-white |
| frontend/src/components/sections/ProjectsSection.tsx | 44 | home.projects | StringLiteral | overflow-hidden |
| frontend/src/components/sections/ProjectsSection.tsx | 46 | home.projects | TemplateHead | /assets/ |
| frontend/src/components/sections/ProjectsSection.tsx | 46 | home.projects | LastTemplateToken | .jpg |
| frontend/src/components/sections/ProjectsSection.tsx | 48 | home.projects | StringLiteral | lazy |
| frontend/src/components/sections/ProjectsSection.tsx | 49 | home.projects | StringLiteral | async |
| frontend/src/components/sections/ProjectsSection.tsx | 50 | home.projects | StringLiteral | aspect-[4/3] w-full object-cover transition-transform duration-[600ms] group-hover:scale-[1.06] |
| frontend/src/components/sections/ProjectsSection.tsx | 53 | home.projects | StringLiteral | px-3.5 pt-3 pb-3.5 |
| frontend/src/components/sections/ProjectsSection.tsx | 54 | home.projects | StringLiteral | block font-display text-[11px] font-semibold tracking-[0.14em] text-blue uppercase |
| frontend/src/components/sections/ProjectsSection.tsx | 57 | home.projects | StringLiteral | font-display text-[15px] font-semibold text-ink |
| frontend/src/components/sections/ResearchSection.tsx | 16 | home.research | StringLiteral | IJRAR |
| frontend/src/components/sections/ResearchSection.tsx | 17 | home.research | StringLiteral | October 2026 |
| frontend/src/components/sections/ResearchSection.tsx | 18 | home.research | StringLiteral | Cooling Techniques for Lithium-ion Batteries in Renewable Energy Systems |
| frontend/src/components/sections/ResearchSection.tsx | 19 | home.research | StringLiteral | Vol. 13, Issue 4 · pp. 806–813 · Paper ID IJRAR26D1315 · UGC Approved Journal No. 43602 |
| frontend/src/components/sections/ResearchSection.tsx | 20 | home.research | StringLiteral | http://www.ijrar.org/viewfull.php?&p_id=IJRAR26D1315 |
| frontend/src/components/sections/ResearchSection.tsx | 23 | home.research | StringLiteral | Dogo Rangsang Research Journal |
| frontend/src/components/sections/ResearchSection.tsx | 24 | home.research | StringLiteral | April 2023 |
| frontend/src/components/sections/ResearchSection.tsx | 26 | home.research | StringLiteral | Sustainable Passive Cooling Techniques for Power Improvement and Temperature Reduction of PV Panels — An Experimental Comparative Approach |
| frontend/src/components/sections/ResearchSection.tsx | 27 | home.research | StringLiteral | Vol. 13, Issue 4, No. 05 · UGC CARE Group I · ISSN 2347-7180 |
| frontend/src/components/sections/ResearchSection.tsx | 33 | home.research | StringLiteral | research |
| frontend/src/components/sections/ResearchSection.tsx | 35 | home.research | StringLiteral | Research & Publications |
| frontend/src/components/sections/ResearchSection.tsx | 36 | home.research | StringLiteral | Engineering |
| frontend/src/components/sections/ResearchSection.tsx | 36 | home.research | StringLiteral | backed by research. |
| frontend/src/components/sections/ResearchSection.tsx | 39 | home.research | StringLiteral | border-t border-line |
| frontend/src/components/sections/ResearchSection.tsx | 43 | home.research | StringLiteral | grid items-baseline gap-2 border-b border-line py-7.5 md:grid-cols-[200px_minmax(0,1fr)_auto] md:gap-7 |
| frontend/src/components/sections/ResearchSection.tsx | 45 | home.research | StringLiteral | text-sm text-sub |
| frontend/src/components/sections/ResearchSection.tsx | 46 | home.research | StringLiteral | block font-display text-[13px] font-semibold tracking-[0.12em] text-blue uppercase |
| frontend/src/components/sections/ResearchSection.tsx | 53 | home.research | StringLiteral | text-[clamp(19px,1.8vw,24px)] leading-[1.35] font-medium text-ink |
| frontend/src/components/sections/ResearchSection.tsx | 56 | home.research | StringLiteral | mt-2 text-[15px] text-sub |
| frontend/src/components/sections/ResearchSection.tsx | 62 | home.research | StringLiteral | _blank |
| frontend/src/components/sections/ResearchSection.tsx | 63 | home.research | StringLiteral | noopener noreferrer |
| frontend/src/components/sections/ResearchSection.tsx | 64 | home.research | StringLiteral | group inline-flex items-center gap-2 self-start border-b-[1.5px] border-ink pb-[3px] font-display text-[15px] font-semibold text-ink no-underline transition-colors hover:border-blue hover:text-blue md:self-auto |
| frontend/src/components/sections/ResearchSection.tsx | 66 | home.research | JsxText | Read |
| frontend/src/components/sections/ResearchSection.tsx | 68 | home.research | StringLiteral | size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 |
| frontend/src/components/sections/ResearchSection.tsx | 69 | home.research | StringLiteral | true |
| frontend/src/components/sections/ServiceRequestSection.tsx | 1 | home.serviceRequest | StringLiteral | use client |
| frontend/src/components/sections/ServiceRequestSection.tsx | 25 | home.serviceRequest | StringLiteral | solar |
| frontend/src/components/sections/ServiceRequestSection.tsx | 25 | home.serviceRequest | StringLiteral | Solar |
| frontend/src/components/sections/ServiceRequestSection.tsx | 26 | home.serviceRequest | StringLiteral | electrical |
| frontend/src/components/sections/ServiceRequestSection.tsx | 26 | home.serviceRequest | StringLiteral | Electrical |
| frontend/src/components/sections/ServiceRequestSection.tsx | 27 | home.serviceRequest | StringLiteral | electronics |
| frontend/src/components/sections/ServiceRequestSection.tsx | 27 | home.serviceRequest | StringLiteral | Electronics & Lighting |
| frontend/src/components/sections/ServiceRequestSection.tsx | 28 | home.serviceRequest | StringLiteral | bess |
| frontend/src/components/sections/ServiceRequestSection.tsx | 28 | home.serviceRequest | StringLiteral | Battery / BESS |
| frontend/src/components/sections/ServiceRequestSection.tsx | 29 | home.serviceRequest | StringLiteral | wind |
| frontend/src/components/sections/ServiceRequestSection.tsx | 29 | home.serviceRequest | StringLiteral | Wind / Hybrid |
| frontend/src/components/sections/ServiceRequestSection.tsx | 33 | home.serviceRequest | StringLiteral | solar |
| frontend/src/components/sections/ServiceRequestSection.tsx | 45 | home.serviceRequest | StringLiteral | [data-service] |
| frontend/src/components/sections/ServiceRequestSection.tsx | 46 | home.serviceRequest | StringLiteral | data-service |
| frontend/src/components/sections/ServiceRequestSection.tsx | 52 | home.serviceRequest | StringLiteral | click |
| frontend/src/components/sections/ServiceRequestSection.tsx | 53 | home.serviceRequest | StringLiteral | click |
| frontend/src/components/sections/ServiceRequestSection.tsx | 63 | home.serviceRequest | StringLiteral | name |
| frontend/src/components/sections/ServiceRequestSection.tsx | 64 | home.serviceRequest | StringLiteral | phone |
| frontend/src/components/sections/ServiceRequestSection.tsx | 66 | home.serviceRequest | StringLiteral | Please enter your name and phone number. |
| frontend/src/components/sections/ServiceRequestSection.tsx | 67 | home.serviceRequest | StringLiteral | Please enter your name and phone number. |
| frontend/src/components/sections/ServiceRequestSection.tsx | 73 | home.serviceRequest | StringLiteral | select |
| frontend/src/components/sections/ServiceRequestSection.tsx | 78 | home.serviceRequest | StringLiteral | /api/service-requests |
| frontend/src/components/sections/ServiceRequestSection.tsx | 83 | home.serviceRequest | StringLiteral | address |
| frontend/src/components/sections/ServiceRequestSection.tsx | 84 | home.serviceRequest | StringLiteral | visitDate |
| frontend/src/components/sections/ServiceRequestSection.tsx | 85 | home.serviceRequest | StringLiteral | urgency |
| frontend/src/components/sections/ServiceRequestSection.tsx | 86 | home.serviceRequest | StringLiteral | customerType |
| frontend/src/components/sections/ServiceRequestSection.tsx | 87 | home.serviceRequest | StringLiteral | message |
| frontend/src/components/sections/ServiceRequestSection.tsx | 90 | home.serviceRequest | StringLiteral | Could not save your request. Please try again. |
| frontend/src/components/sections/ServiceRequestSection.tsx | 92 | home.serviceRequest | StringLiteral | Service request not saved |
| frontend/src/components/sections/ServiceRequestSection.tsx | 98 | home.serviceRequest | TemplateHead | *Service request |
| frontend/src/components/sections/ServiceRequestSection.tsx | 98 | home.serviceRequest | LastTemplateToken | * |
| frontend/src/components/sections/ServiceRequestSection.tsx | 98 | home.serviceRequest | TemplateHead | Service: |
| frontend/src/components/sections/ServiceRequestSection.tsx | 102 | home.serviceRequest | TemplateMiddle | : |
| frontend/src/components/sections/ServiceRequestSection.tsx | 105 | home.serviceRequest | TemplateHead | Name: |
| frontend/src/components/sections/ServiceRequestSection.tsx | 105 | home.serviceRequest | TemplateHead | Phone: |
| frontend/src/components/sections/ServiceRequestSection.tsx | 106 | home.serviceRequest | StringLiteral | address |
| frontend/src/components/sections/ServiceRequestSection.tsx | 106 | home.serviceRequest | TemplateHead | Site: |
| frontend/src/components/sections/ServiceRequestSection.tsx | 106 | home.serviceRequest | StringLiteral | address |
| frontend/src/components/sections/ServiceRequestSection.tsx | 107 | home.serviceRequest | StringLiteral | visitDate |
| frontend/src/components/sections/ServiceRequestSection.tsx | 107 | home.serviceRequest | TemplateHead | Preferred date: |
| frontend/src/components/sections/ServiceRequestSection.tsx | 107 | home.serviceRequest | StringLiteral | visitDate |
| frontend/src/components/sections/ServiceRequestSection.tsx | 108 | home.serviceRequest | TemplateHead | Urgency: |
| frontend/src/components/sections/ServiceRequestSection.tsx | 108 | home.serviceRequest | StringLiteral | urgency |
| frontend/src/components/sections/ServiceRequestSection.tsx | 108 | home.serviceRequest | TemplateHead | Customer: |
| frontend/src/components/sections/ServiceRequestSection.tsx | 108 | home.serviceRequest | StringLiteral | customerType |
| frontend/src/components/sections/ServiceRequestSection.tsx | 109 | home.serviceRequest | StringLiteral | message |
| frontend/src/components/sections/ServiceRequestSection.tsx | 109 | home.serviceRequest | TemplateHead | Problem: |
| frontend/src/components/sections/ServiceRequestSection.tsx | 109 | home.serviceRequest | StringLiteral | message |
| frontend/src/components/sections/ServiceRequestSection.tsx | 111 | home.serviceRequest | TemplateMiddle | ?text= |
| frontend/src/components/sections/ServiceRequestSection.tsx | 114 | home.serviceRequest | StringLiteral | Service request saved |
| frontend/src/components/sections/ServiceRequestSection.tsx | 114 | home.serviceRequest | TemplateHead | Reference |
| frontend/src/components/sections/ServiceRequestSection.tsx | 118 | home.serviceRequest | StringLiteral | service-request |
| frontend/src/components/sections/ServiceRequestSection.tsx | 120 | home.serviceRequest | StringLiteral | Request a Service |
| frontend/src/components/sections/ServiceRequestSection.tsx | 121 | home.serviceRequest | StringLiteral | Tell us what needs fixing. |
| frontend/src/components/sections/ServiceRequestSection.tsx | 121 | home.serviceRequest | StringLiteral | We'll take it from there. |
| frontend/src/components/sections/ServiceRequestSection.tsx | 122 | home.serviceRequest | StringLiteral | Pick your service and answer a few quick questions. We'll save your request with a reference number. You can then share photos or follow up on WhatsApp. |
| frontend/src/components/sections/ServiceRequestSection.tsx | 129 | home.serviceRequest | StringLiteral | rounded-lg border border-line bg-white p-8 |
| frontend/src/components/sections/ServiceRequestSection.tsx | 134 | home.serviceRequest | StringLiteral | mb-6.5 flex flex-col gap-2.5 |
| frontend/src/components/sections/ServiceRequestSection.tsx | 135 | home.serviceRequest | StringLiteral | svc-label |
| frontend/src/components/sections/ServiceRequestSection.tsx | 135 | home.serviceRequest | StringLiteral | font-display text-[15px] font-semibold text-ink |
| frontend/src/components/sections/ServiceRequestSection.tsx | 136 | home.serviceRequest | JsxText | Service needed |
| frontend/src/components/sections/ServiceRequestSection.tsx | 138 | home.serviceRequest | StringLiteral | flex flex-wrap gap-2 |
| frontend/src/components/sections/ServiceRequestSection.tsx | 138 | home.serviceRequest | StringLiteral | group |
| frontend/src/components/sections/ServiceRequestSection.tsx | 138 | home.serviceRequest | StringLiteral | svc-label |
| frontend/src/components/sections/ServiceRequestSection.tsx | 142 | home.serviceRequest | StringLiteral | button |
| frontend/src/components/sections/ServiceRequestSection.tsx | 143 | home.serviceRequest | StringLiteral | outline |
| frontend/src/components/sections/ServiceRequestSection.tsx | 150 | home.serviceRequest | StringLiteral | h-auto min-w-[130px] flex-1 cursor-pointer rounded-full border-[1.5px] p-3 font-display text-[15px] font-semibold transition-colors |
| frontend/src/components/sections/ServiceRequestSection.tsx | 152 | home.serviceRequest | StringLiteral | border-blue bg-[#EEF4FC] text-blue |
| frontend/src/components/sections/ServiceRequestSection.tsx | 153 | home.serviceRequest | StringLiteral | border-line bg-white text-body hover:border-ink |
| frontend/src/components/sections/ServiceRequestSection.tsx | 163 | home.serviceRequest | StringLiteral | mb-5.5 grid gap-x-4.5 rounded-lg bg-[#F5F8FC] p-5 md:grid-cols-3 |
| frontend/src/components/sections/ServiceRequestSection.tsx | 165 | home.serviceRequest | StringLiteral | mb-5.5 flex flex-col gap-2.5 |
| frontend/src/components/sections/ServiceRequestSection.tsx | 167 | home.serviceRequest | TemplateHead | sr- |
| frontend/src/components/sections/ServiceRequestSection.tsx | 168 | home.serviceRequest | StringLiteral | font-display text-[15px] font-semibold text-ink |
| frontend/src/components/sections/ServiceRequestSection.tsx | 172 | home.serviceRequest | StringLiteral | select |
| frontend/src/components/sections/ServiceRequestSection.tsx | 174 | home.serviceRequest | TemplateHead | sr- |
| frontend/src/components/sections/ServiceRequestSection.tsx | 183 | home.serviceRequest | TemplateHead | sr- |
| frontend/src/components/sections/ServiceRequestSection.tsx | 197 | home.serviceRequest | StringLiteral | grid gap-x-4.5 md:grid-cols-3 |
| frontend/src/components/sections/ServiceRequestSection.tsx | 198 | home.serviceRequest | StringLiteral | name |
| frontend/src/components/sections/ServiceRequestSection.tsx | 198 | home.serviceRequest | StringLiteral | Your name * |
| frontend/src/components/sections/ServiceRequestSection.tsx | 198 | home.serviceRequest | StringLiteral | name |
| frontend/src/components/sections/ServiceRequestSection.tsx | 199 | home.serviceRequest | StringLiteral | phone |
| frontend/src/components/sections/ServiceRequestSection.tsx | 199 | home.serviceRequest | StringLiteral | Phone / WhatsApp * |
| frontend/src/components/sections/ServiceRequestSection.tsx | 199 | home.serviceRequest | StringLiteral | tel |
| frontend/src/components/sections/ServiceRequestSection.tsx | 199 | home.serviceRequest | StringLiteral | tel |
| frontend/src/components/sections/ServiceRequestSection.tsx | 200 | home.serviceRequest | StringLiteral | address |
| frontend/src/components/sections/ServiceRequestSection.tsx | 200 | home.serviceRequest | StringLiteral | Site address / city |
| frontend/src/components/sections/ServiceRequestSection.tsx | 200 | home.serviceRequest | StringLiteral | street-address |
| frontend/src/components/sections/ServiceRequestSection.tsx | 201 | home.serviceRequest | StringLiteral | visitDate |
| frontend/src/components/sections/ServiceRequestSection.tsx | 201 | home.serviceRequest | StringLiteral | Preferred visit date |
| frontend/src/components/sections/ServiceRequestSection.tsx | 201 | home.serviceRequest | StringLiteral | date |
| frontend/src/components/sections/ServiceRequestSection.tsx | 202 | home.serviceRequest | StringLiteral | urgency |
| frontend/src/components/sections/ServiceRequestSection.tsx | 202 | home.serviceRequest | StringLiteral | Urgency |
| frontend/src/components/sections/ServiceRequestSection.tsx | 203 | home.serviceRequest | StringLiteral | customerType |
| frontend/src/components/sections/ServiceRequestSection.tsx | 203 | home.serviceRequest | StringLiteral | Customer type |
| frontend/src/components/sections/ServiceRequestSection.tsx | 206 | home.serviceRequest | StringLiteral | mb-5.5 flex flex-col gap-2.5 |
| frontend/src/components/sections/ServiceRequestSection.tsx | 207 | home.serviceRequest | StringLiteral | sr-message |
| frontend/src/components/sections/ServiceRequestSection.tsx | 207 | home.serviceRequest | StringLiteral | font-display text-[15px] font-semibold text-ink |
| frontend/src/components/sections/ServiceRequestSection.tsx | 208 | home.serviceRequest | JsxText | Describe the problem |
| frontend/src/components/sections/ServiceRequestSection.tsx | 211 | home.serviceRequest | StringLiteral | sr-message |
| frontend/src/components/sections/ServiceRequestSection.tsx | 212 | home.serviceRequest | StringLiteral | message |
| frontend/src/components/sections/ServiceRequestSection.tsx | 213 | home.serviceRequest | StringLiteral | What happened, since when, any error code shown… |
| frontend/src/components/sections/ServiceRequestSection.tsx | 214 | home.serviceRequest | StringLiteral | h-auto min-h-24 resize-y |
| frontend/src/components/sections/ServiceRequestSection.tsx | 218 | home.serviceRequest | StringLiteral | flex flex-wrap items-center gap-4.5 |
| frontend/src/components/sections/ServiceRequestSection.tsx | 219 | home.serviceRequest | StringLiteral | submit |
| frontend/src/components/sections/ServiceRequestSection.tsx | 219 | home.serviceRequest | StringLiteral | rounded-full px-6 py-6 text-[15px] |
| frontend/src/components/sections/ServiceRequestSection.tsx | 220 | home.serviceRequest | StringLiteral | true |
| frontend/src/components/sections/ServiceRequestSection.tsx | 221 | home.serviceRequest | StringLiteral | Saving… |
| frontend/src/components/sections/ServiceRequestSection.tsx | 221 | home.serviceRequest | StringLiteral | Submit service request |
| frontend/src/components/sections/ServiceRequestSection.tsx | 223 | home.serviceRequest | StringLiteral | polite |
| frontend/src/components/sections/ServiceRequestSection.tsx | 223 | home.serviceRequest | StringLiteral | text-[13px] |
| frontend/src/components/sections/ServiceRequestSection.tsx | 223 | home.serviceRequest | StringLiteral | font-semibold text-destructive |
| frontend/src/components/sections/ServiceRequestSection.tsx | 223 | home.serviceRequest | StringLiteral | text-sub |
| frontend/src/components/sections/ServiceRequestSection.tsx | 224 | home.serviceRequest | StringLiteral | You can send photos of the problem in the same WhatsApp chat. |
| frontend/src/components/sections/ServiceRequestSection.tsx | 230 | home.serviceRequest | StringLiteral | status |
| frontend/src/components/sections/ServiceRequestSection.tsx | 231 | home.serviceRequest | StringLiteral | mt-5 rounded-lg border-[1.5px] border-[#2E9D5B] bg-[#EFFAF3] px-5 py-4.5 text-[#14532D] |
| frontend/src/components/sections/ServiceRequestSection.tsx | 233 | home.serviceRequest | StringLiteral | font-display |
| frontend/src/components/sections/ServiceRequestSection.tsx | 233 | home.serviceRequest | JsxText | Reference |
| frontend/src/components/sections/ServiceRequestSection.tsx | 235 | home.serviceRequest | JsxText | Your request has been saved. To share photos or follow up, |
| frontend/src/components/sections/ServiceRequestSection.tsx | 238 | home.serviceRequest | StringLiteral | _blank |
| frontend/src/components/sections/ServiceRequestSection.tsx | 239 | home.serviceRequest | StringLiteral | noopener noreferrer |
| frontend/src/components/sections/ServiceRequestSection.tsx | 240 | home.serviceRequest | StringLiteral | font-semibold underline |
| frontend/src/components/sections/ServiceRequestSection.tsx | 242 | home.serviceRequest | JsxText | open WhatsApp |
| frontend/src/components/sections/ServiceRequestSection.tsx | 244 | home.serviceRequest | JsxText | or call |
| frontend/src/components/sections/ServiceRequestSection.tsx | 244 | home.serviceRequest | JsxText | and quote your reference. |
| frontend/src/components/sections/ServiceRequestSection.tsx | 263 | home.serviceRequest | StringLiteral | mb-5.5 flex flex-col gap-2.5 |
| frontend/src/components/sections/ServiceRequestSection.tsx | 264 | home.serviceRequest | TemplateHead | sr- |
| frontend/src/components/sections/ServiceRequestSection.tsx | 264 | home.serviceRequest | StringLiteral | font-display text-[15px] font-semibold text-ink |
| frontend/src/components/sections/ServiceRequestSection.tsx | 267 | home.serviceRequest | StringLiteral | date |
| frontend/src/components/sections/ServiceRequestSection.tsx | 267 | home.serviceRequest | TemplateHead | sr- |
| frontend/src/components/sections/ServiceRequestSection.tsx | 268 | home.serviceRequest | TemplateHead | sr- |
| frontend/src/components/sections/ServiceRequestSection.tsx | 284 | home.serviceRequest | StringLiteral | mb-5.5 flex flex-col gap-2.5 |
| frontend/src/components/sections/ServiceRequestSection.tsx | 285 | home.serviceRequest | TemplateHead | sr- |
| frontend/src/components/sections/ServiceRequestSection.tsx | 285 | home.serviceRequest | StringLiteral | font-display text-[15px] font-semibold text-ink |
| frontend/src/components/sections/ServiceRequestSection.tsx | 288 | home.serviceRequest | TemplateHead | sr- |
| frontend/src/components/sections/ServicesSection.tsx | 18 | home.services | StringLiteral | solar |
| frontend/src/components/sections/ServicesSection.tsx | 19 | home.services | StringLiteral | Solar Service |
| frontend/src/components/sections/ServicesSection.tsx | 22 | home.services | StringLiteral | Panel cleaning & washing |
| frontend/src/components/sections/ServicesSection.tsx | 23 | home.services | StringLiteral | Inverter repair & replacement |
| frontend/src/components/sections/ServicesSection.tsx | 24 | home.services | StringLiteral | Generation drop diagnosis |
| frontend/src/components/sections/ServicesSection.tsx | 25 | home.services | StringLiteral | Wiring, MC4 & earthing checks |
| frontend/src/components/sections/ServicesSection.tsx | 26 | home.services | StringLiteral | Net-meter & DISCOM support |
| frontend/src/components/sections/ServicesSection.tsx | 27 | home.services | StringLiteral | Annual Maintenance Contract |
| frontend/src/components/sections/ServicesSection.tsx | 29 | home.services | StringLiteral | Book solar service |
| frontend/src/components/sections/ServicesSection.tsx | 32 | home.services | StringLiteral | electrical |
| frontend/src/components/sections/ServicesSection.tsx | 33 | home.services | StringLiteral | Electrical Service |
| frontend/src/components/sections/ServicesSection.tsx | 36 | home.services | StringLiteral | Panel repair & breakdown support |
| frontend/src/components/sections/ServicesSection.tsx | 37 | home.services | StringLiteral | APFC tuning & capacitor replacement |
| frontend/src/components/sections/ServicesSection.tsx | 38 | home.services | StringLiteral | Industrial & commercial wiring |
| frontend/src/components/sections/ServicesSection.tsx | 39 | home.services | StringLiteral | Earthing & lightning protection |
| frontend/src/components/sections/ServicesSection.tsx | 40 | home.services | StringLiteral | DG set, UPS & stabilizer servicing |
| frontend/src/components/sections/ServicesSection.tsx | 41 | home.services | StringLiteral | Preventive maintenance & AMC |
| frontend/src/components/sections/ServicesSection.tsx | 43 | home.services | StringLiteral | Book electrical service |
| frontend/src/components/sections/ServicesSection.tsx | 46 | home.services | StringLiteral | electronics |
| frontend/src/components/sections/ServicesSection.tsx | 47 | home.services | StringLiteral | Electronics Service |
| frontend/src/components/sections/ServicesSection.tsx | 50 | home.services | StringLiteral | LED & street light repair |
| frontend/src/components/sections/ServicesSection.tsx | 51 | home.services | StringLiteral | High mast & flood light maintenance |
| frontend/src/components/sections/ServicesSection.tsx | 52 | home.services | StringLiteral | Solar street light battery replacement |
| frontend/src/components/sections/ServicesSection.tsx | 53 | home.services | StringLiteral | Driver & power supply repair |
| frontend/src/components/sections/ServicesSection.tsx | 54 | home.services | StringLiteral | Smart home device setup |
| frontend/src/components/sections/ServicesSection.tsx | 55 | home.services | StringLiteral | Lighting AMC for campuses |
| frontend/src/components/sections/ServicesSection.tsx | 57 | home.services | StringLiteral | Book electronics service |
| frontend/src/components/sections/ServicesSection.tsx | 63 | home.services | StringLiteral | services |
| frontend/src/components/sections/ServicesSection.tsx | 63 | home.services | StringLiteral | soft |
| frontend/src/components/sections/ServicesSection.tsx | 65 | home.services | StringLiteral | Service & Maintenance |
| frontend/src/components/sections/ServicesSection.tsx | 66 | home.services | StringLiteral | We keep it |
| frontend/src/components/sections/ServicesSection.tsx | 66 | home.services | StringLiteral | running. |
| frontend/src/components/sections/ServicesSection.tsx | 67 | home.services | StringLiteral | Repair, servicing and annual maintenance contracts — for systems we installed and systems we didn't. |
| frontend/src/components/sections/ServicesSection.tsx | 70 | home.services | StringLiteral | grid gap-5 md:grid-cols-3 |
| frontend/src/components/sections/ServicesSection.tsx | 74 | home.services | StringLiteral | flex flex-col gap-3 rounded-lg border border-line bg-white px-7.5 py-8.5 transition-[box-shadow,border-color] duration-250 hover:border-transparent hover:shadow-[0_18px_40px_rgba(10,27,51,0.08)] |
| frontend/src/components/sections/ServicesSection.tsx | 76 | home.services | StringLiteral | grid size-12 place-items-center rounded-full bg-[#EEF4FC] |
| frontend/src/components/sections/ServicesSection.tsx | 77 | home.services | StringLiteral | size-6 text-blue |
| frontend/src/components/sections/ServicesSection.tsx | 77 | home.services | StringLiteral | true |
| frontend/src/components/sections/ServicesSection.tsx | 80 | home.services | StringLiteral | text-[23px] font-semibold text-ink |
| frontend/src/components/sections/ServicesSection.tsx | 82 | home.services | StringLiteral | mt-1 mb-3.5 grid gap-2.5 |
| frontend/src/components/sections/ServicesSection.tsx | 84 | home.services | StringLiteral | relative pl-4.5 text-[15.5px] text-[#33435C] |
| frontend/src/components/sections/ServicesSection.tsx | 86 | home.services | StringLiteral | absolute top-[0.65em] left-0 size-[7px] rounded-full bg-sun |
| frontend/src/components/sections/ServicesSection.tsx | 87 | home.services | StringLiteral | true |
| frontend/src/components/sections/ServicesSection.tsx | 95 | home.services | StringLiteral | #service-request |
| frontend/src/components/sections/ServicesSection.tsx | 96 | home.services | StringLiteral | mt-auto |
| frontend/src/components/sections/UpdatesSection.tsx | 21 | home.updates | StringLiteral | news |
| frontend/src/components/sections/UpdatesSection.tsx | 29 | home.updates | StringLiteral | updates |
| frontend/src/components/sections/UpdatesSection.tsx | 29 | home.updates | StringLiteral | soft |
| frontend/src/components/sections/UpdatesSection.tsx | 31 | home.updates | StringLiteral | Recent Updates |
| frontend/src/components/sections/UpdatesSection.tsx | 32 | home.updates | StringLiteral | What's new in |
| frontend/src/components/sections/UpdatesSection.tsx | 32 | home.updates | StringLiteral | India's energy market. |
| frontend/src/components/sections/UpdatesSection.tsx | 33 | home.updates | StringLiteral | Latest news from across our domains, refreshed automatically from leading Indian publications. |
| frontend/src/components/sections/UpdatesSection.tsx | 37 | home.updates | StringLiteral | tablist |
| frontend/src/components/sections/UpdatesSection.tsx | 37 | home.updates | StringLiteral | Update topics |
| frontend/src/components/sections/UpdatesSection.tsx | 37 | home.updates | StringLiteral | mb-7 flex flex-wrap gap-2 |
| frontend/src/components/sections/UpdatesSection.tsx | 41 | home.updates | StringLiteral | button |
| frontend/src/components/sections/UpdatesSection.tsx | 42 | home.updates | StringLiteral | tab |
| frontend/src/components/sections/UpdatesSection.tsx | 46 | home.updates | StringLiteral | cursor-pointer rounded-full border-[1.5px] px-4.5 py-2.5 font-display text-[14.5px] font-semibold transition-colors |
| frontend/src/components/sections/UpdatesSection.tsx | 48 | home.updates | StringLiteral | border-ink bg-ink text-white |
| frontend/src/components/sections/UpdatesSection.tsx | 49 | home.updates | StringLiteral | border-line bg-white text-ink hover:border-ink |
| frontend/src/components/sections/UpdatesSection.tsx | 57 | home.updates | StringLiteral | grid min-h-[220px] gap-4 md:grid-cols-2 lg:grid-cols-3 |
| frontend/src/components/sections/UpdatesSection.tsx | 57 | home.updates | StringLiteral | polite |
| frontend/src/components/sections/UpdatesSection.tsx | 60 | home.updates | StringLiteral | min-h-[150px] rounded-lg |
| frontend/src/components/sections/UpdatesSection.tsx | 64 | home.updates | StringLiteral | col-span-full rounded-lg border border-dashed border-line bg-white p-7 text-sub |
| frontend/src/components/sections/UpdatesSection.tsx | 65 | home.updates | StringLiteral | text-ink |
| frontend/src/components/sections/UpdatesSection.tsx | 66 | home.updates | JsxText | Live |
| frontend/src/components/sections/UpdatesSection.tsx | 66 | home.updates | JsxText | news appears here on the Solvix website. |
| frontend/src/components/sections/UpdatesSection.tsx | 69 | home.updates | JsxText | This preview can&apos;t reach news sources. |
| frontend/src/components/sections/UpdatesSection.tsx | 71 | home.updates | TemplateHead | https://news.google.com/search?q= |
| frontend/src/components/sections/UpdatesSection.tsx | 73 | home.updates | LastTemplateToken | &hl=en-IN&gl=IN&ceid=IN:en |
| frontend/src/components/sections/UpdatesSection.tsx | 74 | home.updates | StringLiteral | _blank |
| frontend/src/components/sections/UpdatesSection.tsx | 75 | home.updates | StringLiteral | noopener noreferrer |
| frontend/src/components/sections/UpdatesSection.tsx | 76 | home.updates | StringLiteral | font-semibold |
| frontend/src/components/sections/UpdatesSection.tsx | 78 | home.updates | JsxText | See the latest |
| frontend/src/components/sections/UpdatesSection.tsx | 78 | home.updates | JsxText | news → |
| frontend/src/components/sections/UpdatesSection.tsx | 88 | home.updates | StringLiteral | _blank |
| frontend/src/components/sections/UpdatesSection.tsx | 89 | home.updates | StringLiteral | noopener noreferrer |
| frontend/src/components/sections/UpdatesSection.tsx | 90 | home.updates | StringLiteral | flex flex-col gap-2.5 rounded-lg border border-line bg-white p-5.5 text-ink no-underline transition-[box-shadow,border-color] duration-200 hover:border-transparent hover:shadow-[0_14px_30px_rgba(10,27,51,0.08)] |
| frontend/src/components/sections/UpdatesSection.tsx | 92 | home.updates | StringLiteral | flex justify-between gap-2.5 text-[12.5px] text-sub |
| frontend/src/components/sections/UpdatesSection.tsx | 93 | home.updates | StringLiteral | font-display text-xs font-semibold tracking-[0.1em] text-blue uppercase |
| frontend/src/components/sections/UpdatesSection.tsx | 98 | home.updates | StringLiteral | text-[17px] leading-[1.4] font-semibold |
| frontend/src/components/sections/UpdatesSection.tsx | 99 | home.updates | StringLiteral | mt-auto inline-flex items-center gap-1 text-[13.5px] text-sub |
| frontend/src/components/sections/UpdatesSection.tsx | 101 | home.updates | StringLiteral | size-3.5 |
| frontend/src/components/sections/UpdatesSection.tsx | 101 | home.updates | StringLiteral | true |
| frontend/src/components/sections/UpdatesSection.tsx | 107 | home.updates | StringLiteral | mt-4 text-[13px] text-sub |
| frontend/src/components/sections/UpdatesSection.tsx | 108 | home.updates | JsxText | Headlines link to the original publisher. Solvix is not responsible for third-party ↵           content. |
| frontend/src/components/sections/UpdatesSection.tsx | 112 | home.updates | StringLiteral | _blank |
| frontend/src/components/sections/UpdatesSection.tsx | 113 | home.updates | StringLiteral | noopener noreferrer |
| frontend/src/components/sections/UpdatesSection.tsx | 114 | home.updates | StringLiteral | font-medium |
| frontend/src/components/sections/UpdatesSection.tsx | 116 | home.updates | JsxText | Source feed |
| frontend/src/data/askSolvix.ts | 20 | site.assistant | StringLiteral | Solvix GreenCarb |
| frontend/src/data/askSolvix.ts | 21 | site.assistant | StringLiteral | supplies products recovered from end-of-life tyres, PAN-India: GreenCarb rCB (plastic and rubber grades) that replaces 10–50% of virgin carbon black, tyre pyrolysis oil for furnaces, boilers and kilns, and tyre steel wire for melting units. Every lot ships with a TDS and Certificate of Analysis, and you can start with a free 1 kg sample. |
| frontend/src/data/askSolvix.ts | 23 | site.assistant | StringLiteral | Book a free sample |
| frontend/src/data/askSolvix.ts | 24 | site.assistant | TemplateMiddle | ?text= |
| frontend/src/data/askSolvix.ts | 24 | site.assistant | StringLiteral | Hi Solvix, I want a free GreenCarb sample. |
| frontend/src/data/askSolvix.ts | 32 | site.assistant | StringLiteral | Industrial Solutions |
| frontend/src/data/askSolvix.ts | 33 | site.assistant | StringLiteral | we design, fabricate and install assembly-line and GT trolleys, storage racks, mesh bins, pallets, roller conveyors and low-cost automation (pick & place, auto loading, RFID/QR FIFO tracking) in MS and SS, to your plant layout. Plant visit → design → fabricate → install. |
| frontend/src/data/askSolvix.ts | 34 | site.assistant | StringLiteral | Talk to us |
| frontend/src/data/askSolvix.ts | 34 | site.assistant | StringLiteral | /contact |
| frontend/src/data/askSolvix.ts | 40 | site.assistant | StringLiteral | Under PM Surya Ghar: Muft Bijli Yojana, homes get ₹30,000/kW for the first 2 kW and ₹18,000 for the 3rd kW — up to ₹78,000 for 3 kW and above. State top-ups: Chhattisgarh adds ₹15,000 per kW, up to ₹30,000; Uttar Pradesh adds ₹15,000 per kW, up to ₹30,000. We handle the portal, DISCOM approval and net-metering for you. Farmers can also check PM-KUSUM. |
| frontend/src/data/askSolvix.ts | 41 | site.assistant | StringLiteral | See your subsidy in the calculator |
| frontend/src/data/askSolvix.ts | 41 | site.assistant | StringLiteral | /tools |
| frontend/src/data/askSolvix.ts | 47 | site.assistant | StringLiteral | Use the battery backup calculator: enter your load in kW and the hours you need. Example: 100 kW for 8 hours needs about 1.14 MWh of lithium battery and a 165 kW inverter. A typical 3–4 kW home pairs with 5–7.5 kWh of lithium storage for several hours of essential backup. Businesses usually store about 30% of daily solar for evening peaks. |
| frontend/src/data/askSolvix.ts | 48 | site.assistant | StringLiteral | Size your battery |
| frontend/src/data/askSolvix.ts | 48 | site.assistant | StringLiteral | /tools |
| frontend/src/data/askSolvix.ts | 54 | site.assistant | StringLiteral | Open-land (ground-mounted) solar needs roughly 4 acres per MW — so 1 acre fits about 250 kW, generating ~30,000 units a month in Chhattisgarh. Switch the calculator to "Land / roof area" for your exact plot. |
| frontend/src/data/askSolvix.ts | 55 | site.assistant | StringLiteral | Open the land calculator |
| frontend/src/data/askSolvix.ts | 55 | site.assistant | StringLiteral | /tools |
| frontend/src/data/askSolvix.ts | 61 | site.assistant | TemplateHead | Price depends on system size, panel and inverter brand, structure height and site. We give an itemised quotation with GST shown clearly after a free site survey. You can also WhatsApp |
| frontend/src/data/askSolvix.ts | 61 | site.assistant | LastTemplateToken | . |
| frontend/src/data/askSolvix.ts | 62 | site.assistant | StringLiteral | Request a survey |
| frontend/src/data/askSolvix.ts | 62 | site.assistant | StringLiteral | #service-request |
| frontend/src/data/askSolvix.ts | 68 | site.assistant | StringLiteral | With subsidy, home rooftop systems often pay back in around 4–6 years, then keep saving for 20+ more. Your exact figure depends on your tariff and usage — the calculator shows monthly and yearly savings. |
| frontend/src/data/askSolvix.ts | 69 | site.assistant | StringLiteral | Calculate |
| frontend/src/data/askSolvix.ts | 69 | site.assistant | StringLiteral | /tools |
| frontend/src/data/askSolvix.ts | 75 | site.assistant | StringLiteral | We service solar, electrical and electronics systems — panel cleaning, inverter repair, panel breakdowns, street lights and more, plus annual maintenance contracts. |
| frontend/src/data/askSolvix.ts | 76 | site.assistant | StringLiteral | Raise a service request |
| frontend/src/data/askSolvix.ts | 76 | site.assistant | StringLiteral | #service-request |
| frontend/src/data/askSolvix.ts | 82 | site.assistant | StringLiteral | Yes — we handle net-meter applications and DISCOM (CSPDCL) approvals as part of every on-grid installation. |
| frontend/src/data/askSolvix.ts | 88 | site.assistant | StringLiteral | Solar panels usually carry a 25-year performance warranty and keep working well beyond it. Inverters typically come with 5–10 year warranties, and lithium batteries last around 8–10 years. Exact warranties depend on the brand you choose. |
| frontend/src/data/askSolvix.ts | 94 | site.assistant | StringLiteral | A home rooftop system is usually installed in 2–4 days once material reaches site. Net-metering and subsidy steps take a few more weeks, which we follow up for you. |
| frontend/src/data/askSolvix.ts | 100 | site.assistant | StringLiteral | Solvix Wind builds wind and solar–wind hybrid systems with battery storage. Wind speed decides everything: below ~4.5 m/s a hybrid with solar is the better buy. |
| frontend/src/data/askSolvix.ts | 101 | site.assistant | StringLiteral | Try the wind turbine calculator |
| frontend/src/data/askSolvix.ts | 101 | site.assistant | StringLiteral | /tools |
| frontend/src/data/askSolvix.ts | 107 | site.assistant | StringLiteral | We work on what comes next too: EV charging on solar, agrivoltaics under PM-KUSUM, smart monitoring and green-hydrogen feasibility. |
| frontend/src/data/askSolvix.ts | 108 | site.assistant | StringLiteral | See Energy of Tomorrow |
| frontend/src/data/askSolvix.ts | 108 | site.assistant | StringLiteral | #future |
| frontend/src/data/askSolvix.ts | 114 | site.assistant | StringLiteral | Try our free Solvix Panel Designer: enter the panel size and feeders to get sheet weight, fabrication cost, a suggested incomer and busbar, and a price with GST. |
| frontend/src/data/askSolvix.ts | 115 | site.assistant | StringLiteral | Open Panel Designer |
| frontend/src/data/askSolvix.ts | 115 | site.assistant | StringLiteral | /tools?tab=panel-designer |
| frontend/src/data/askSolvix.ts | 121 | site.assistant | StringLiteral | Our Electrical Capex team builds LT/HT, APFC, MCC, PCC and distribution panels and supplies DG sets, transformers, UPS and stabilizers. |
| frontend/src/data/askSolvix.ts | 122 | site.assistant | StringLiteral | See Electrical Capex |
| frontend/src/data/askSolvix.ts | 122 | site.assistant | StringLiteral | #businesses |
| frontend/src/data/askSolvix.ts | 128 | site.assistant | StringLiteral | Solvix Electronics installs LED and solar street lights, high masts and flood lights, and maintains them under AMC. |
| frontend/src/data/askSolvix.ts | 129 | site.assistant | StringLiteral | See our work |
| frontend/src/data/askSolvix.ts | 129 | site.assistant | StringLiteral | #projects |
| frontend/src/data/askSolvix.ts | 135 | site.assistant | StringLiteral | Our founder has two published papers: Li-ion battery cooling for renewable systems (IJRAR, Oct 2026) and passive cooling of PV panels (Dogo Rangsang Research Journal, 2023). |
| frontend/src/data/askSolvix.ts | 136 | site.assistant | StringLiteral | Read more |
| frontend/src/data/askSolvix.ts | 136 | site.assistant | StringLiteral | #research |
| frontend/src/data/askSolvix.ts | 142 | site.assistant | TemplateHead | We welcome investors, strategic partners, dealers, government/PSU teams and suppliers. You can also email |
| frontend/src/data/askSolvix.ts | 142 | site.assistant | LastTemplateToken | . |
| frontend/src/data/askSolvix.ts | 143 | site.assistant | StringLiteral | Request a meeting |
| frontend/src/data/askSolvix.ts | 143 | site.assistant | StringLiteral | #investors |
| frontend/src/data/askSolvix.ts | 149 | site.assistant | TemplateHead | We hire engineers, technicians and sales staff, and take engineering interns. Send your CV to |
| frontend/src/data/askSolvix.ts | 149 | site.assistant | LastTemplateToken | . |
| frontend/src/data/askSolvix.ts | 150 | site.assistant | StringLiteral | Careers |
| frontend/src/data/askSolvix.ts | 150 | site.assistant | StringLiteral | #careers |
| frontend/src/data/askSolvix.ts | 156 | site.assistant | TemplateHead | Solvix Group, |
| frontend/src/data/askSolvix.ts | 156 | site.assistant | TemplateMiddle | , |
| frontend/src/data/askSolvix.ts | 156 | site.assistant | TemplateMiddle | . Call or WhatsApp |
| frontend/src/data/askSolvix.ts | 156 | site.assistant | TemplateMiddle | or |
| frontend/src/data/askSolvix.ts | 156 | site.assistant | TemplateMiddle | , or email |
| frontend/src/data/askSolvix.ts | 156 | site.assistant | LastTemplateToken | . |
| frontend/src/data/askSolvix.ts | 162 | site.assistant | StringLiteral | Namaste! Ask me about solar subsidy, battery storage, land-wise plant size, service or anything about Solvix. |
| frontend/src/data/askSolvix.ts | 168 | site.assistant | StringLiteral | Solar subsidy |
| frontend/src/data/askSolvix.ts | 169 | site.assistant | StringLiteral | Battery backup |
| frontend/src/data/askSolvix.ts | 170 | site.assistant | StringLiteral | Solar on 1 acre |
| frontend/src/data/askSolvix.ts | 171 | site.assistant | StringLiteral | Payback period |
| frontend/src/data/askSolvix.ts | 172 | site.assistant | StringLiteral | Book a service |
| frontend/src/data/askSolvix.ts | 173 | site.assistant | StringLiteral | Contact |
| frontend/src/data/askSolvix.ts | 177 | site.assistant | StringLiteral | Namaste! I'm the Solvix assistant. Ask me about solar, battery storage, subsidy, land-wise plants or service. |
| frontend/src/data/askSolvix.ts | 185 | site.assistant | StringLiteral | Good question — our team can answer that best. |
| frontend/src/data/askSolvix.ts | 187 | site.assistant | StringLiteral | Ask on WhatsApp |
| frontend/src/data/askSolvix.ts | 188 | site.assistant | TemplateMiddle | ?text= |
| frontend/src/data/askSolvix.ts | 188 | site.assistant | TemplateHead | Hi Solvix, |
| frontend/src/data/businesses.ts | 20 | site.businesses | StringLiteral | solar |
| frontend/src/data/businesses.ts | 21 | site.businesses | StringLiteral | Solvix Solar |
| frontend/src/data/businesses.ts | 22 | site.businesses | StringLiteral | Solar |
| frontend/src/data/businesses.ts | 22 | site.businesses | StringLiteral | EPC |
| frontend/src/data/businesses.ts | 24 | site.businesses | StringLiteral | Rooftop to utility-scale solar plants. We handle site survey, design, net-metering approvals, installation and lifetime service, as a vendor partner for PM Surya Ghar, PM Suryoday and CSPDCL. |
| frontend/src/data/businesses.ts | 26 | site.businesses | StringLiteral | Residential rooftop |
| frontend/src/data/businesses.ts | 27 | site.businesses | StringLiteral | Commercial solar |
| frontend/src/data/businesses.ts | 28 | site.businesses | StringLiteral | Industrial & ground-mounted |
| frontend/src/data/businesses.ts | 29 | site.businesses | StringLiteral | On-grid · Off-grid · Hybrid |
| frontend/src/data/businesses.ts | 30 | site.businesses | StringLiteral | Agrivoltaics & PM-KUSUM |
| frontend/src/data/businesses.ts | 31 | site.businesses | StringLiteral | Operation & maintenance |
| frontend/src/data/businesses.ts | 33 | site.businesses | StringLiteral | scene_solar |
| frontend/src/data/businesses.ts | 34 | site.businesses | StringLiteral | video_solar |
| frontend/src/data/businesses.ts | 37 | site.businesses | StringLiteral | bess |
| frontend/src/data/businesses.ts | 38 | site.businesses | StringLiteral | Solvix Energy Storage |
| frontend/src/data/businesses.ts | 39 | site.businesses | StringLiteral | Battery |
| frontend/src/data/businesses.ts | 39 | site.businesses | StringLiteral | Storage (BESS) |
| frontend/src/data/businesses.ts | 41 | site.businesses | StringLiteral | Lithium battery storage for homes, industry and solar parks: backup power, evening peak shaving and diesel replacement, designed with thermal management from our own battery-cooling research. |
| frontend/src/data/businesses.ts | 43 | site.businesses | StringLiteral | Home battery backup |
| frontend/src/data/businesses.ts | 44 | site.businesses | StringLiteral | Commercial peak shaving |
| frontend/src/data/businesses.ts | 45 | site.businesses | StringLiteral | Utility-scale BESS |
| frontend/src/data/businesses.ts | 46 | site.businesses | StringLiteral | Mobile battery units |
| frontend/src/data/businesses.ts | 47 | site.businesses | StringLiteral | Hybrid inverters & BMS |
| frontend/src/data/businesses.ts | 48 | site.businesses | StringLiteral | Thermal management |
| frontend/src/data/businesses.ts | 50 | site.businesses | StringLiteral | scene_bess |
| frontend/src/data/businesses.ts | 51 | site.businesses | StringLiteral | video_bess |
| frontend/src/data/businesses.ts | 54 | site.businesses | StringLiteral | wind |
| frontend/src/data/businesses.ts | 55 | site.businesses | StringLiteral | Solvix Wind |
| frontend/src/data/businesses.ts | 56 | site.businesses | StringLiteral | Wind & |
| frontend/src/data/businesses.ts | 56 | site.businesses | StringLiteral | Hybrid |
| frontend/src/data/businesses.ts | 58 | site.businesses | StringLiteral | Wind energy systems for homes, businesses and communities, paired with solar and mobile battery units for steadier, round-the-clock power. |
| frontend/src/data/businesses.ts | 60 | site.businesses | StringLiteral | Residential wind |
| frontend/src/data/businesses.ts | 61 | site.businesses | StringLiteral | Commercial wind |
| frontend/src/data/businesses.ts | 62 | site.businesses | StringLiteral | Community wind |
| frontend/src/data/businesses.ts | 63 | site.businesses | StringLiteral | Wind farm development |
| frontend/src/data/businesses.ts | 64 | site.businesses | StringLiteral | Solar–wind hybrid |
| frontend/src/data/businesses.ts | 65 | site.businesses | StringLiteral | Wind resource assessment |
| frontend/src/data/businesses.ts | 67 | site.businesses | StringLiteral | scene_wind |
| frontend/src/data/businesses.ts | 68 | site.businesses | StringLiteral | video_wind |
| frontend/src/data/businesses.ts | 71 | site.businesses | StringLiteral | capex |
| frontend/src/data/businesses.ts | 72 | site.businesses | StringLiteral | Solvix Electrical Capex |
| frontend/src/data/businesses.ts | 73 | site.businesses | StringLiteral | Panels & |
| frontend/src/data/businesses.ts | 73 | site.businesses | StringLiteral | Power |
| frontend/src/data/businesses.ts | 75 | site.businesses | StringLiteral | Electrical capital projects from design and procurement to installation and maintenance, including the LT/HT panels every solar plant depends on. Panels are fabricated, wired and tested by our own team. |
| frontend/src/data/businesses.ts | 77 | site.businesses | StringLiteral | Solar LT / HT panels |
| frontend/src/data/businesses.ts | 78 | site.businesses | StringLiteral | APFC panels |
| frontend/src/data/businesses.ts | 79 | site.businesses | StringLiteral | MCC & PCC panels |
| frontend/src/data/businesses.ts | 80 | site.businesses | StringLiteral | DB & PDB panels |
| frontend/src/data/businesses.ts | 81 | site.businesses | StringLiteral | Automatic star-delta & DOL starter panels |
| frontend/src/data/businesses.ts | 82 | site.businesses | StringLiteral | Process control panels |
| frontend/src/data/businesses.ts | 83 | site.businesses | StringLiteral | DG sets & transformers |
| frontend/src/data/businesses.ts | 84 | site.businesses | StringLiteral | Online UPS, servo stabilizers, inverters & industrial rectifiers |
| frontend/src/data/businesses.ts | 86 | site.businesses | StringLiteral | cx_panel |
| frontend/src/data/businesses.ts | 87 | site.businesses | StringLiteral | video_hybrid |
| frontend/src/data/businesses.ts | 88 | site.businesses | StringLiteral | Try Panel Designer Basic |
| frontend/src/data/businesses.ts | 88 | site.businesses | StringLiteral | /tools?tab=panel-designer |
| frontend/src/data/businesses.ts | 91 | site.businesses | StringLiteral | electronics |
| frontend/src/data/businesses.ts | 92 | site.businesses | StringLiteral | Solvix Electronics |
| frontend/src/data/businesses.ts | 93 | site.businesses | StringLiteral | Smart |
| frontend/src/data/businesses.ts | 93 | site.businesses | StringLiteral | Lighting |
| frontend/src/data/businesses.ts | 95 | site.businesses | StringLiteral | Energy-efficient LED and solar lighting, smart-home products and power electronics that cut running costs and last longer, for streets, campuses, factories, shops and homes. |
| frontend/src/data/businesses.ts | 97 | site.businesses | StringLiteral | LED street, flood & stadium lights |
| frontend/src/data/businesses.ts | 98 | site.businesses | StringLiteral | Panel, dual-colour, COB & tube lights |
| frontend/src/data/businesses.ts | 99 | site.businesses | StringLiteral | Solar street & garden post lamps |
| frontend/src/data/businesses.ts | 100 | site.businesses | StringLiteral | Solar high mast |
| frontend/src/data/businesses.ts | 101 | site.businesses | StringLiteral | Smart home & business solutions |
| frontend/src/data/businesses.ts | 102 | site.businesses | StringLiteral | Mobile chargers & DC power supplies |
| frontend/src/data/businesses.ts | 104 | site.businesses | StringLiteral | scene_night |
| frontend/src/data/businesses.ts | 105 | site.businesses | StringLiteral | video_night |
| frontend/src/data/businesses.ts | 108 | site.businesses | StringLiteral | technologies |
| frontend/src/data/businesses.ts | 109 | site.businesses | StringLiteral | Solvix Technologies |
| frontend/src/data/businesses.ts | 110 | site.businesses | StringLiteral | Consultancy & |
| frontend/src/data/businesses.ts | 110 | site.businesses | StringLiteral | Technologies |
| frontend/src/data/businesses.ts | 112 | site.businesses | StringLiteral | As a technical consultant we advise clients before they invest, and as a technology partner we build the software that runs their business: websites, apps, automation, MIS reports and live dashboards, plus monitoring that shows how every plant is performing. |
| frontend/src/data/businesses.ts | 114 | site.businesses | StringLiteral | Feasibility studies & DPRs |
| frontend/src/data/businesses.ts | 115 | site.businesses | StringLiteral | Energy audits & design review |
| frontend/src/data/businesses.ts | 116 | site.businesses | StringLiteral | Tender & government project advisory |
| frontend/src/data/businesses.ts | 117 | site.businesses | StringLiteral | Third-party inspection |
| frontend/src/data/businesses.ts | 118 | site.businesses | StringLiteral | Software & app development |
| frontend/src/data/businesses.ts | 119 | site.businesses | StringLiteral | Industrial automation |
| frontend/src/data/businesses.ts | 120 | site.businesses | StringLiteral | Web design & hosting |
| frontend/src/data/businesses.ts | 121 | site.businesses | StringLiteral | MIS & Power BI dashboards |
| frontend/src/data/businesses.ts | 123 | site.businesses | StringLiteral | team_install |
| frontend/src/data/businesses.ts | 124 | site.businesses | StringLiteral | video_solar |
| frontend/src/data/businesses.ts | 127 | site.businesses | StringLiteral | greencarb |
| frontend/src/data/businesses.ts | 128 | site.businesses | StringLiteral | Solvix GreenCarb |
| frontend/src/data/businesses.ts | 129 | site.businesses | StringLiteral | Carbon, fuel & steel |
| frontend/src/data/businesses.ts | 129 | site.businesses | StringLiteral | from end-of-life tyres |
| frontend/src/data/businesses.ts | 131 | site.businesses | StringLiteral | Solvix is an authorised PAN-India supplier of products recovered from end-of-life tyres by pyrolysis. We help factories cut raw-material and fuel cost with tested, consistent material, delivered from the plant straight to their gate. |
| frontend/src/data/businesses.ts | 133 | site.businesses | StringLiteral | GreenCarb rCB: plastic (P) & rubber (R) grades |
| frontend/src/data/businesses.ts | 134 | site.businesses | StringLiteral | Replaces 10–50% of virgin carbon black |
| frontend/src/data/businesses.ts | 135 | site.businesses | StringLiteral | Tyre pyrolysis oil for furnaces & boilers |
| frontend/src/data/businesses.ts | 136 | site.businesses | StringLiteral | Tyre steel wire for melting units |
| frontend/src/data/businesses.ts | 137 | site.businesses | StringLiteral | Free 1 kg sample with TDS & CoA |
| frontend/src/data/businesses.ts | 138 | site.businesses | StringLiteral | PAN-India dispatch on one GST bill |
| frontend/src/data/businesses.ts | 140 | site.businesses | StringLiteral | scene_greencarb |
| frontend/src/data/businesses.ts | 141 | site.businesses | StringLiteral | NEW |
| frontend/src/data/businesses.ts | 144 | site.businesses | StringLiteral | industrial |
| frontend/src/data/businesses.ts | 145 | site.businesses | StringLiteral | Industrial Solutions |
| frontend/src/data/businesses.ts | 146 | site.businesses | StringLiteral | Material handling & |
| frontend/src/data/businesses.ts | 146 | site.businesses | StringLiteral | low-cost automation |
| frontend/src/data/businesses.ts | 148 | site.businesses | StringLiteral | We design, fabricate and install material-handling equipment, storage systems and simple automation to your plant layout, in MS and SS. Our partner team brings 25+ years of experience setting up and running tyre, automobile and pharma plants. |
| frontend/src/data/businesses.ts | 150 | site.businesses | StringLiteral | Assembly-line, cassette & GT trolleys |
| frontend/src/data/businesses.ts | 151 | site.businesses | StringLiteral | AGV / AMR-ready trolley designs |
| frontend/src/data/businesses.ts | 152 | site.businesses | StringLiteral | Storage racks, mesh bins & pallets |
| frontend/src/data/businesses.ts | 153 | site.businesses | StringLiteral | Pick & place, auto loading & unloading |
| frontend/src/data/businesses.ts | 154 | site.businesses | StringLiteral | RFID / QR-based FIFO tracking |
| frontend/src/data/businesses.ts | 155 | site.businesses | StringLiteral | Special-purpose machines |
| frontend/src/data/businesses.ts | 156 | site.businesses | StringLiteral | SS ladders, trolleys & roller conveyors |
| frontend/src/data/businesses.ts | 157 | site.businesses | StringLiteral | Installation, commissioning & kaizen |
| frontend/src/data/businesses.ts | 159 | site.businesses | StringLiteral | scene_industrial |
| frontend/src/data/businesses.ts | 160 | site.businesses | StringLiteral | NEW |
| frontend/src/data/heroSlides.ts | 15 | site.heroSlides | StringLiteral | group |
| frontend/src/data/heroSlides.ts | 16 | site.heroSlides | StringLiteral | Solvix Group |
| frontend/src/data/heroSlides.ts | 17 | site.heroSlides | StringLiteral | Powering tomorrow, |
| frontend/src/data/heroSlides.ts | 17 | site.heroSlides | StringLiteral | sustainably. |
| frontend/src/data/heroSlides.ts | 18 | site.heroSlides | StringLiteral | Solar, wind, battery storage, electrical infrastructure, smart lighting, tyre-recovered materials and industrial automation — engineered in Chhattisgarh, backed by published research. |
| frontend/src/data/heroSlides.ts | 19 | site.heroSlides | StringLiteral | Explore our businesses |
| frontend/src/data/heroSlides.ts | 19 | site.heroSlides | StringLiteral | #businesses |
| frontend/src/data/heroSlides.ts | 20 | site.heroSlides | StringLiteral | Watch our film |
| frontend/src/data/heroSlides.ts | 20 | site.heroSlides | StringLiteral | #film |
| frontend/src/data/heroSlides.ts | 22 | site.heroSlides | StringLiteral | /assets/optimized/hero_sunrise.mp4 |
| frontend/src/data/heroSlides.ts | 23 | site.heroSlides | StringLiteral | /assets/optimized/hero_sunrise.webm |
| frontend/src/data/heroSlides.ts | 24 | site.heroSlides | StringLiteral | /assets/optimized/hero_sunrise-poster.jpg |
| frontend/src/data/heroSlides.ts | 28 | site.heroSlides | StringLiteral | solar |
| frontend/src/data/heroSlides.ts | 29 | site.heroSlides | StringLiteral | Solvix Solar |
| frontend/src/data/heroSlides.ts | 30 | site.heroSlides | StringLiteral | From rooftop |
| frontend/src/data/heroSlides.ts | 30 | site.heroSlides | StringLiteral | to megawatt. |
| frontend/src/data/heroSlides.ts | 31 | site.heroSlides | StringLiteral | Full solar EPC with PM Surya Ghar subsidy support and lifetime O&M. |
| frontend/src/data/heroSlides.ts | 32 | site.heroSlides | StringLiteral | Calculate your savings |
| frontend/src/data/heroSlides.ts | 32 | site.heroSlides | StringLiteral | /tools |
| frontend/src/data/heroSlides.ts | 34 | site.heroSlides | StringLiteral | /assets/optimized/video_solar.mp4 |
| frontend/src/data/heroSlides.ts | 35 | site.heroSlides | StringLiteral | /assets/optimized/video_solar.webm |
| frontend/src/data/heroSlides.ts | 36 | site.heroSlides | StringLiteral | /assets/optimized/video_solar-poster.jpg |
| frontend/src/data/heroSlides.ts | 40 | site.heroSlides | StringLiteral | storage |
| frontend/src/data/heroSlides.ts | 41 | site.heroSlides | StringLiteral | Solvix Energy Storage |
| frontend/src/data/heroSlides.ts | 42 | site.heroSlides | StringLiteral | Store the sun. |
| frontend/src/data/heroSlides.ts | 42 | site.heroSlides | StringLiteral | Use it after dark. |
| frontend/src/data/heroSlides.ts | 43 | site.heroSlides | StringLiteral | Battery energy storage (BESS) for homes, industry and solar parks — sized with our own battery-cooling research. |
| frontend/src/data/heroSlides.ts | 44 | site.heroSlides | StringLiteral | Size your battery |
| frontend/src/data/heroSlides.ts | 44 | site.heroSlides | StringLiteral | /tools |
| frontend/src/data/heroSlides.ts | 46 | site.heroSlides | StringLiteral | /assets/optimized/video_bess.mp4 |
| frontend/src/data/heroSlides.ts | 47 | site.heroSlides | StringLiteral | /assets/optimized/video_bess.webm |
| frontend/src/data/heroSlides.ts | 48 | site.heroSlides | StringLiteral | /assets/optimized/video_bess-poster.jpg |
| frontend/src/data/heroSlides.ts | 52 | site.heroSlides | StringLiteral | wind |
| frontend/src/data/heroSlides.ts | 53 | site.heroSlides | StringLiteral | Solvix Wind |
| frontend/src/data/heroSlides.ts | 54 | site.heroSlides | StringLiteral | Clean power, |
| frontend/src/data/heroSlides.ts | 54 | site.heroSlides | StringLiteral | day and night. |
| frontend/src/data/heroSlides.ts | 55 | site.heroSlides | StringLiteral | Solar–wind hybrid systems with battery storage that replace diesel generators. |
| frontend/src/data/heroSlides.ts | 56 | site.heroSlides | StringLiteral | Know more |
| frontend/src/data/heroSlides.ts | 56 | site.heroSlides | StringLiteral | #businesses |
| frontend/src/data/heroSlides.ts | 58 | site.heroSlides | StringLiteral | /assets/optimized/video_wind.mp4 |
| frontend/src/data/heroSlides.ts | 59 | site.heroSlides | StringLiteral | /assets/optimized/video_wind.webm |
| frontend/src/data/heroSlides.ts | 60 | site.heroSlides | StringLiteral | /assets/optimized/video_wind-poster.jpg |
| frontend/src/data/heroSlides.ts | 64 | site.heroSlides | StringLiteral | electronics |
| frontend/src/data/heroSlides.ts | 65 | site.heroSlides | StringLiteral | Solvix Electronics |
| frontend/src/data/heroSlides.ts | 66 | site.heroSlides | StringLiteral | Lighting up |
| frontend/src/data/heroSlides.ts | 66 | site.heroSlides | StringLiteral | cities and highways. |
| frontend/src/data/heroSlides.ts | 67 | site.heroSlides | StringLiteral | LED and solar street lights, high masts and flood lighting across Chhattisgarh. |
| frontend/src/data/heroSlides.ts | 68 | site.heroSlides | StringLiteral | Know more |
| frontend/src/data/heroSlides.ts | 68 | site.heroSlides | StringLiteral | #businesses |
| frontend/src/data/heroSlides.ts | 70 | site.heroSlides | StringLiteral | /assets/optimized/video_night.mp4 |
| frontend/src/data/heroSlides.ts | 71 | site.heroSlides | StringLiteral | /assets/optimized/video_night.webm |
| frontend/src/data/heroSlides.ts | 72 | site.heroSlides | StringLiteral | /assets/optimized/video_night-poster.jpg |
| frontend/src/data/navigation.ts | 30 | site.navigation | StringLiteral | about |
| frontend/src/data/navigation.ts | 31 | site.navigation | StringLiteral | About Us |
| frontend/src/data/navigation.ts | 32 | site.navigation | StringLiteral | About Us |
| frontend/src/data/navigation.ts | 33 | site.navigation | StringLiteral | A Bhilai-born group building |
| frontend/src/data/navigation.ts | 33 | site.navigation | StringLiteral | clean energy for India. |
| frontend/src/data/navigation.ts | 34 | site.navigation | StringLiteral | scene_hybrid |
| frontend/src/data/navigation.ts | 35 | site.navigation | StringLiteral | Solar and wind hybrid installation |
| frontend/src/data/navigation.ts | 37 | site.navigation | StringLiteral | Founder's Message |
| frontend/src/data/navigation.ts | 37 | site.navigation | StringLiteral | #about |
| frontend/src/data/navigation.ts | 37 | site.navigation | StringLiteral | Why Solvix exists |
| frontend/src/data/navigation.ts | 38 | site.navigation | StringLiteral | Impact |
| frontend/src/data/navigation.ts | 38 | site.navigation | StringLiteral | #impact |
| frontend/src/data/navigation.ts | 38 | site.navigation | StringLiteral | Households, megawatts, clients |
| frontend/src/data/navigation.ts | 39 | site.navigation | StringLiteral | Customers Served |
| frontend/src/data/navigation.ts | 39 | site.navigation | StringLiteral | #clients |
| frontend/src/data/navigation.ts | 39 | site.navigation | StringLiteral | Businesses that trust us |
| frontend/src/data/navigation.ts | 40 | site.navigation | StringLiteral | Careers |
| frontend/src/data/navigation.ts | 40 | site.navigation | StringLiteral | #careers |
| frontend/src/data/navigation.ts | 40 | site.navigation | StringLiteral | Build India's energy future |
| frontend/src/data/navigation.ts | 41 | site.navigation | StringLiteral | Investors & Partners |
| frontend/src/data/navigation.ts | 41 | site.navigation | StringLiteral | #investors |
| frontend/src/data/navigation.ts | 41 | site.navigation | StringLiteral | Request a meeting |
| frontend/src/data/navigation.ts | 45 | site.navigation | StringLiteral | businesses |
| frontend/src/data/navigation.ts | 46 | site.navigation | StringLiteral | Businesses |
| frontend/src/data/navigation.ts | 47 | site.navigation | StringLiteral | Businesses |
| frontend/src/data/navigation.ts | 48 | site.navigation | StringLiteral | One group. |
| frontend/src/data/navigation.ts | 48 | site.navigation | StringLiteral | Every part of the energy chain. |
| frontend/src/data/navigation.ts | 50 | site.navigation | StringLiteral | All businesses |
| frontend/src/data/navigation.ts | 50 | site.navigation | StringLiteral | #businesses |
| frontend/src/data/navigation.ts | 51 | site.navigation | StringLiteral | Panel Designer free trial |
| frontend/src/data/navigation.ts | 51 | site.navigation | StringLiteral | /tools?tab=panel-designer |
| frontend/src/data/navigation.ts | 54 | site.navigation | StringLiteral | scene_solar |
| frontend/src/data/navigation.ts | 55 | site.navigation | StringLiteral | Rooftop solar array at sunrise |
| frontend/src/data/navigation.ts | 57 | site.navigation | StringLiteral | Solvix Solar |
| frontend/src/data/navigation.ts | 57 | site.navigation | StringLiteral | #businesses |
| frontend/src/data/navigation.ts | 57 | site.navigation | StringLiteral | Rooftop to utility-scale EPC |
| frontend/src/data/navigation.ts | 58 | site.navigation | StringLiteral | Energy Storage |
| frontend/src/data/navigation.ts | 58 | site.navigation | StringLiteral | #businesses |
| frontend/src/data/navigation.ts | 58 | site.navigation | StringLiteral | BESS for homes & industry |
| frontend/src/data/navigation.ts | 59 | site.navigation | StringLiteral | Solvix Wind |
| frontend/src/data/navigation.ts | 59 | site.navigation | StringLiteral | #businesses |
| frontend/src/data/navigation.ts | 59 | site.navigation | StringLiteral | Wind & hybrid systems |
| frontend/src/data/navigation.ts | 60 | site.navigation | StringLiteral | Electrical Capex |
| frontend/src/data/navigation.ts | 60 | site.navigation | StringLiteral | #businesses |
| frontend/src/data/navigation.ts | 60 | site.navigation | StringLiteral | Panels & power equipment |
| frontend/src/data/navigation.ts | 61 | site.navigation | StringLiteral | Solvix Electronics |
| frontend/src/data/navigation.ts | 61 | site.navigation | StringLiteral | #businesses |
| frontend/src/data/navigation.ts | 61 | site.navigation | StringLiteral | LED & solar lighting |
| frontend/src/data/navigation.ts | 63 | site.navigation | StringLiteral | Solvix Technologies |
| frontend/src/data/navigation.ts | 64 | site.navigation | StringLiteral | #businesses |
| frontend/src/data/navigation.ts | 65 | site.navigation | StringLiteral | Consultancy, software & automation |
| frontend/src/data/navigation.ts | 69 | site.navigation | StringLiteral | Solvix GreenCarb |
| frontend/src/data/navigation.ts | 70 | site.navigation | StringLiteral | #businesses |
| frontend/src/data/navigation.ts | 71 | site.navigation | StringLiteral | Carbon, fuel & steel from tyres |
| frontend/src/data/navigation.ts | 73 | site.navigation | StringLiteral | NEW |
| frontend/src/data/navigation.ts | 76 | site.navigation | StringLiteral | Industrial Solutions |
| frontend/src/data/navigation.ts | 77 | site.navigation | StringLiteral | #businesses |
| frontend/src/data/navigation.ts | 78 | site.navigation | StringLiteral | Material handling & automation |
| frontend/src/data/navigation.ts | 80 | site.navigation | StringLiteral | NEW |
| frontend/src/data/navigation.ts | 85 | site.navigation | StringLiteral | sustainability |
| frontend/src/data/navigation.ts | 86 | site.navigation | StringLiteral | Sustainability |
| frontend/src/data/navigation.ts | 87 | site.navigation | StringLiteral | Sustainability |
| frontend/src/data/navigation.ts | 88 | site.navigation | StringLiteral | For a |
| frontend/src/data/navigation.ts | 88 | site.navigation | StringLiteral | sustainable tomorrow. |
| frontend/src/data/navigation.ts | 89 | site.navigation | StringLiteral | scene_wind |
| frontend/src/data/navigation.ts | 90 | site.navigation | StringLiteral | Wind turbines against an evening sky |
| frontend/src/data/navigation.ts | 92 | site.navigation | StringLiteral | Clean Energy |
| frontend/src/data/navigation.ts | 92 | site.navigation | StringLiteral | #impact |
| frontend/src/data/navigation.ts | 92 | site.navigation | StringLiteral | ~1 MW of solar installed |
| frontend/src/data/navigation.ts | 93 | site.navigation | StringLiteral | Research |
| frontend/src/data/navigation.ts | 93 | site.navigation | StringLiteral | #research |
| frontend/src/data/navigation.ts | 93 | site.navigation | StringLiteral | Peer-reviewed cooling studies |
| frontend/src/data/navigation.ts | 94 | site.navigation | StringLiteral | Energy of Tomorrow |
| frontend/src/data/navigation.ts | 94 | site.navigation | StringLiteral | #future |
| frontend/src/data/navigation.ts | 94 | site.navigation | StringLiteral | Hydrogen, storage, EV, agrivoltaics |
| frontend/src/data/navigation.ts | 95 | site.navigation | StringLiteral | Solar & BESS Calculator |
| frontend/src/data/navigation.ts | 95 | site.navigation | StringLiteral | /tools |
| frontend/src/data/navigation.ts | 95 | site.navigation | StringLiteral | Size by bill or by land area |
| frontend/src/data/navigation.ts | 96 | site.navigation | StringLiteral | Recent Updates |
| frontend/src/data/navigation.ts | 96 | site.navigation | StringLiteral | #updates |
| frontend/src/data/navigation.ts | 96 | site.navigation | StringLiteral | Latest energy market news |
| frontend/src/data/navigation.ts | 102 | site.navigation | StringLiteral | Services |
| frontend/src/data/navigation.ts | 102 | site.navigation | StringLiteral | #service-request |
| frontend/src/data/navigation.ts | 103 | site.navigation | StringLiteral | Investors |
| frontend/src/data/navigation.ts | 103 | site.navigation | StringLiteral | #investors |
| frontend/src/data/navigation.ts | 104 | site.navigation | StringLiteral | Careers |
| frontend/src/data/navigation.ts | 104 | site.navigation | StringLiteral | #careers |
| frontend/src/data/navigation.ts | 105 | site.navigation | StringLiteral | Contact |
| frontend/src/data/navigation.ts | 105 | site.navigation | StringLiteral | /contact |
| frontend/src/data/navigation.ts | 110 | site.navigation | StringLiteral | About Us |
| frontend/src/data/navigation.ts | 110 | site.navigation | StringLiteral | #about |
| frontend/src/data/navigation.ts | 111 | site.navigation | StringLiteral | Businesses |
| frontend/src/data/navigation.ts | 111 | site.navigation | StringLiteral | #businesses |
| frontend/src/data/navigation.ts | 112 | site.navigation | StringLiteral | Sustainability |
| frontend/src/data/navigation.ts | 112 | site.navigation | StringLiteral | #impact |
| frontend/src/data/navigation.ts | 113 | site.navigation | StringLiteral | Request a Service |
| frontend/src/data/navigation.ts | 113 | site.navigation | StringLiteral | #service-request |
| frontend/src/data/navigation.ts | 114 | site.navigation | StringLiteral | Energy of Tomorrow |
| frontend/src/data/navigation.ts | 114 | site.navigation | StringLiteral | #future |
| frontend/src/data/navigation.ts | 115 | site.navigation | StringLiteral | Solar & BESS Calculator |
| frontend/src/data/navigation.ts | 115 | site.navigation | StringLiteral | /tools |
| frontend/src/data/navigation.ts | 116 | site.navigation | StringLiteral | Panel Designer free trial |
| frontend/src/data/navigation.ts | 116 | site.navigation | StringLiteral | /tools?tab=panel-designer |
| frontend/src/data/navigation.ts | 117 | site.navigation | StringLiteral | Watch our Film |
| frontend/src/data/navigation.ts | 117 | site.navigation | StringLiteral | #film |
| frontend/src/data/navigation.ts | 118 | site.navigation | StringLiteral | Research |
| frontend/src/data/navigation.ts | 118 | site.navigation | StringLiteral | #research |
| frontend/src/data/navigation.ts | 119 | site.navigation | StringLiteral | Recent Updates |
| frontend/src/data/navigation.ts | 119 | site.navigation | StringLiteral | #updates |
| frontend/src/data/navigation.ts | 120 | site.navigation | StringLiteral | Investors & Partners |
| frontend/src/data/navigation.ts | 120 | site.navigation | StringLiteral | #investors |
| frontend/src/data/navigation.ts | 121 | site.navigation | StringLiteral | Careers |
| frontend/src/data/navigation.ts | 121 | site.navigation | StringLiteral | #careers |
| frontend/src/data/navigation.ts | 122 | site.navigation | StringLiteral | Contact |
| frontend/src/data/navigation.ts | 122 | site.navigation | StringLiteral | /contact |
| frontend/src/data/navigation.ts | 126 | site.navigation | StringLiteral | 918349702904 |
| frontend/src/data/navigation.ts | 127 | site.navigation | StringLiteral | https://wa.me/918349702904 |
| frontend/src/data/navigation.ts | 128 | site.navigation | StringLiteral | +91 70241 66025 |
| frontend/src/data/navigation.ts | 129 | site.navigation | StringLiteral | +91 83497 02904 |
| frontend/src/data/navigation.ts | 130 | site.navigation | StringLiteral | info@solvixgroup.in |
| frontend/src/data/navigation.ts | 131 | site.navigation | StringLiteral | Bhilai |
| frontend/src/data/navigation.ts | 131 | site.navigation | StringLiteral | District Durg, Chhattisgarh 491001 |
| frontend/src/data/panelDesignerText.ts | 21 | site.panelDesignerText | StringLiteral | What the customer calls this panel. |
| frontend/src/data/panelDesignerText.ts | 22 | site.panelDesignerText | StringLiteral | Example: SPDB-1 to 32, MLDB, APFC-1. |
| frontend/src/data/panelDesignerText.ts | 23 | site.panelDesignerText | StringLiteral | Don't use your internal job code; the customer reads this. |
| frontend/src/data/panelDesignerText.ts | 26 | site.panelDesignerText | StringLiteral | Total number of identical panels in the order. |
| frontend/src/data/panelDesignerText.ts | 27 | site.panelDesignerText | StringLiteral | Example: 32 for SPDB-1 to 32. |
| frontend/src/data/panelDesignerText.ts | 28 | site.panelDesignerText | StringLiteral | Don't enter quantity per floor; enter the total order. |
| frontend/src/data/panelDesignerText.ts | 31 | site.panelDesignerText | StringLiteral | Outside height of the enclosure in mm. |
| frontend/src/data/panelDesignerText.ts | 32 | site.panelDesignerText | StringLiteral | Typical: 400–1200 mm wall, 1800–2200 mm floor. |
| frontend/src/data/panelDesignerText.ts | 33 | site.panelDesignerText | StringLiteral | Don't include the base frame height. |
| frontend/src/data/panelDesignerText.ts | 36 | site.panelDesignerText | StringLiteral | Outside width of the enclosure in mm. |
| frontend/src/data/panelDesignerText.ts | 37 | site.panelDesignerText | StringLiteral | Typical: 300–800 mm wall, 600–1600 mm floor. |
| frontend/src/data/panelDesignerText.ts | 38 | site.panelDesignerText | StringLiteral | Don't enter the mounting-plate width; it is worked out for you. |
| frontend/src/data/panelDesignerText.ts | 41 | site.panelDesignerText | StringLiteral | Outside depth in mm. |
| frontend/src/data/panelDesignerText.ts | 42 | site.panelDesignerText | StringLiteral | Typical: 200–300 mm for MCB/MCCB boards, 400+ for ACB. |
| frontend/src/data/panelDesignerText.ts | 43 | site.panelDesignerText | StringLiteral | Don't go below the deepest device plus wiring space. |
| frontend/src/data/panelDesignerText.ts | 46 | site.panelDesignerText | StringLiteral | Wall panels hang on a wall; floor panels stand on a base frame. |
| frontend/src/data/panelDesignerText.ts | 47 | site.panelDesignerText | StringLiteral | Floor adds a 100 mm base frame and a top gland plate. |
| frontend/src/data/panelDesignerText.ts | 48 | site.panelDesignerText | StringLiteral | Don't pick wall for panels above about 1200 mm or 60 kg. |
| frontend/src/data/panelDesignerText.ts | 51 | site.panelDesignerText | StringLiteral | CRCA sheet thickness used for the body, doors and plates. |
| frontend/src/data/panelDesignerText.ts | 52 | site.panelDesignerText | StringLiteral | Typical: 1.2–2.0 mm; 1.6 mm is common. |
| frontend/src/data/panelDesignerText.ts | 53 | site.panelDesignerText | StringLiteral | Don't enter gauge numbers (16 SWG); enter mm. |
| frontend/src/data/panelDesignerText.ts | 56 | site.panelDesignerText | StringLiteral | Number of front doors. |
| frontend/src/data/panelDesignerText.ts | 57 | site.panelDesignerText | StringLiteral | Example: 1 door up to about 800 mm wide, 2 doors above. |
| frontend/src/data/panelDesignerText.ts | 58 | site.panelDesignerText | StringLiteral | Don't count gland plates or covers as doors. |
| frontend/src/data/panelDesignerText.ts | 61 | site.panelDesignerText | StringLiteral | Extra billed weight for cutting scrap, bends and fasteners. |
| frontend/src/data/panelDesignerText.ts | 62 | site.panelDesignerText | StringLiteral | Typical: 1.2–1.5. 1.3 is a safe start. |
| frontend/src/data/panelDesignerText.ts | 63 | site.panelDesignerText | StringLiteral | Don't use 1.0 unless you bill on actual sheet used. |
| frontend/src/data/panelDesignerText.ts | 66 | site.panelDesignerText | StringLiteral | Fabricator's rate per kg of billed weight. |
| frontend/src/data/panelDesignerText.ts | 67 | site.panelDesignerText | StringLiteral | Find it on your fabricator's bill, e.g. ₹160–220/kg. |
| frontend/src/data/panelDesignerText.ts | 68 | site.panelDesignerText | StringLiteral | Check whether it includes CNC and powder coating before you compare. |
| frontend/src/data/panelDesignerText.ts | 71 | site.panelDesignerText | StringLiteral | MCB for small breakers, MCCB for moulded-case, Motor for motor feeders. |
| frontend/src/data/panelDesignerText.ts | 72 | site.panelDesignerText | StringLiteral | Example: MCB TPN 32 A × 4 feeding 32 A 3-phase sockets. |
| frontend/src/data/panelDesignerText.ts | 73 | site.panelDesignerText | StringLiteral | Don't add the incomer here; it is suggested for you. |
| frontend/src/data/panelDesignerText.ts | 76 | site.panelDesignerText | StringLiteral | Breaker rating in A, or motor size in HP. |
| frontend/src/data/panelDesignerText.ts | 77 | site.panelDesignerText | StringLiteral | Example: 63 A MCCB, or 10 HP motor. |
| frontend/src/data/panelDesignerText.ts | 78 | site.panelDesignerText | StringLiteral | Don't enter kW in the HP box: 1 kW ≈ 1.34 HP. |
| frontend/src/data/panelDesignerText.ts | 81 | site.panelDesignerText | StringLiteral | Share of the connected load that runs at the same time. |
| frontend/src/data/panelDesignerText.ts | 82 | site.panelDesignerText | StringLiteral | Typical: 0.6–0.8 for distribution boards, 0.8–1.0 for motor control. |
| frontend/src/data/panelDesignerText.ts | 83 | site.panelDesignerText | StringLiteral | Don't use 1.0 for lighting and socket boards; it oversizes the incomer. |
| frontend/src/data/panelDesignerText.ts | 86 | site.panelDesignerText | StringLiteral | Busbar metal. Sized at Al 0.8 A/mm² or Cu 1.6 A/mm². |
| frontend/src/data/panelDesignerText.ts | 87 | site.panelDesignerText | StringLiteral | Aluminium is cheaper; copper is smaller for the same current. |
| frontend/src/data/panelDesignerText.ts | 88 | site.panelDesignerText | StringLiteral | Don't size busbar from its length; size it from the incomer rating. |
| frontend/src/data/panelDesignerText.ts | 91 | site.panelDesignerText | StringLiteral | Busbar material and fittings cost for one panel. |
| frontend/src/data/panelDesignerText.ts | 92 | site.panelDesignerText | StringLiteral | Example: ₹4,500. |
| frontend/src/data/panelDesignerText.ts | 93 | site.panelDesignerText | StringLiteral | Enter rates excluding GST. |
| frontend/src/data/panelDesignerText.ts | 96 | site.panelDesignerText | StringLiteral | Wires, lugs, ferrules and sleeves for one panel. |
| frontend/src/data/panelDesignerText.ts | 97 | site.panelDesignerText | StringLiteral | Example: ₹2,000. |
| frontend/src/data/panelDesignerText.ts | 98 | site.panelDesignerText | StringLiteral | Enter rates excluding GST. |
| frontend/src/data/panelDesignerText.ts | 101 | site.panelDesignerText | StringLiteral | Breakers and devices you supply for one panel. |
| frontend/src/data/panelDesignerText.ts | 102 | site.panelDesignerText | StringLiteral | Enter 0 if the customer supplies switchgear. |
| frontend/src/data/panelDesignerText.ts | 103 | site.panelDesignerText | StringLiteral | Don't include the customer's free-issue items. |
| frontend/src/data/panelDesignerText.ts | 106 | site.panelDesignerText | StringLiteral | Meters, indicating lamps, glands, DIN rail, hinges, locks. |
| frontend/src/data/panelDesignerText.ts | 107 | site.panelDesignerText | StringLiteral | Example: ₹1,500. |
| frontend/src/data/panelDesignerText.ts | 108 | site.panelDesignerText | StringLiteral | Enter rates excluding GST. |
| frontend/src/data/panelDesignerText.ts | 111 | site.panelDesignerText | StringLiteral | Assembly and wiring labour for one panel. |
| frontend/src/data/panelDesignerText.ts | 112 | site.panelDesignerText | StringLiteral | Example: ₹1,500–4,000. |
| frontend/src/data/panelDesignerText.ts | 113 | site.panelDesignerText | StringLiteral | Don't include fabrication labour; it is in the ₹/kg rate. |
| frontend/src/data/panelDesignerText.ts | 116 | site.panelDesignerText | StringLiteral | Markup on your cost. |
| frontend/src/data/panelDesignerText.ts | 117 | site.panelDesignerText | StringLiteral | Typical: 10–25%. |
| frontend/src/data/panelDesignerText.ts | 118 | site.panelDesignerText | StringLiteral | Above 60% is unusual. Check you haven't typed the selling price. |
| frontend/src/data/panelDesignerText.ts | 120 | site.panelDesignerText | StringLiteral | GST on the selling price. |
| frontend/src/data/panelDesignerText.ts | 120 | site.panelDesignerText | StringLiteral | Panels are usually 18%. |
| frontend/src/data/panelDesignerText.ts | 120 | site.panelDesignerText | StringLiteral | Don't add GST inside the cost lines as well. |
| frontend/src/data/panelDesignerText.ts | 123 | site.panelDesignerText | StringLiteral | Welcome to Solvix Panel Designer |
| frontend/src/data/panelDesignerText.ts | 124 | site.panelDesignerText | StringLiteral | Size an LT panel, its sheet weight and fabrication cost, and price the job in two minutes. |
| frontend/src/data/panelDesignerText.ts | 125 | site.panelDesignerText | StringLiteral | Help language |
| frontend/src/data/panelDesignerText.ts | 126 | site.panelDesignerText | StringLiteral | Start tour (2 min) |
| frontend/src/data/panelDesignerText.ts | 127 | site.panelDesignerText | StringLiteral | Load example panel |
| frontend/src/data/panelDesignerText.ts | 128 | site.panelDesignerText | StringLiteral | Skip |
| frontend/src/data/panelDesignerText.ts | 132 | site.panelDesignerText | StringLiteral | Panel size and sheet |
| frontend/src/data/panelDesignerText.ts | 133 | site.panelDesignerText | StringLiteral | Enter the outside height, width and depth in mm, wall or floor, and the sheet thickness. This gives the sheet weight. |
| frontend/src/data/panelDesignerText.ts | 134 | site.panelDesignerText | StringLiteral | Example: 800 × 600 × 250 mm, wall, 1.6 mm, 1 door. |
| frontend/src/data/panelDesignerText.ts | 135 | site.panelDesignerText | StringLiteral | Don't enter the mounting-plate size here; it is worked out for you. |
| frontend/src/data/panelDesignerText.ts | 136 | site.panelDesignerText | StringLiteral | pd-step-1 |
| frontend/src/data/panelDesignerText.ts | 139 | site.panelDesignerText | StringLiteral | Wastage and fabrication rate |
| frontend/src/data/panelDesignerText.ts | 140 | site.panelDesignerText | StringLiteral | Wastage factor covers cutting scrap and bends. Your ₹/kg rate turns billed weight into fabrication cost. |
| frontend/src/data/panelDesignerText.ts | 141 | site.panelDesignerText | StringLiteral | Example: wastage 1.3, fabrication ₹180/kg. |
| frontend/src/data/panelDesignerText.ts | 142 | site.panelDesignerText | StringLiteral | Don't leave the rate empty, or the cost is understated. |
| frontend/src/data/panelDesignerText.ts | 143 | site.panelDesignerText | StringLiteral | pd-step-2 |
| frontend/src/data/panelDesignerText.ts | 146 | site.panelDesignerText | StringLiteral | Feeders give incomer and busbar |
| frontend/src/data/panelDesignerText.ts | 147 | site.panelDesignerText | StringLiteral | One row per feeder type with quantity: A for breakers, HP for motors. The incomer and busbar are suggested with a reason. |
| frontend/src/data/panelDesignerText.ts | 148 | site.panelDesignerText | StringLiteral | Example: MCB TPN 32 A × 4. |
| frontend/src/data/panelDesignerText.ts | 149 | site.panelDesignerText | StringLiteral | Don't add the incomer as a feeder. |
| frontend/src/data/panelDesignerText.ts | 150 | site.panelDesignerText | StringLiteral | pd-step-3 |
| frontend/src/data/panelDesignerText.ts | 153 | site.panelDesignerText | StringLiteral | Lump-sum costs give the price |
| frontend/src/data/panelDesignerText.ts | 154 | site.panelDesignerText | StringLiteral | Enter per-panel costs, then profit % (markup on cost) and GST %. You get the price per panel and the total. |
| frontend/src/data/panelDesignerText.ts | 155 | site.panelDesignerText | StringLiteral | Example: profit 15%, GST 18%. |
| frontend/src/data/panelDesignerText.ts | 156 | site.panelDesignerText | StringLiteral | Don't put GST inside the cost lines. |
| frontend/src/data/panelDesignerText.ts | 157 | site.panelDesignerText | StringLiteral | pd-step-4 |
| frontend/src/data/panelDesignerText.ts | 160 | site.panelDesignerText | StringLiteral | Copy the WhatsApp summary |
| frontend/src/data/panelDesignerText.ts | 161 | site.panelDesignerText | StringLiteral | Copy a clean summary for your customer. Your costs and profit are not included. |
| frontend/src/data/panelDesignerText.ts | 162 | site.panelDesignerText | StringLiteral | Upgrade for drawings, cutting plan and PDF quotations. |
| frontend/src/data/panelDesignerText.ts | 164 | site.panelDesignerText | StringLiteral | pd-step-5 |
| frontend/src/data/panelDesignerText.ts | 167 | site.panelDesignerText | StringLiteral | Back |
| frontend/src/data/panelDesignerText.ts | 167 | site.panelDesignerText | StringLiteral | Next |
| frontend/src/data/panelDesignerText.ts | 167 | site.panelDesignerText | StringLiteral | Done |
| frontend/src/data/panelDesignerText.ts | 167 | site.panelDesignerText | StringLiteral | Skip tour |
| frontend/src/data/panelDesignerText.ts | 167 | site.panelDesignerText | StringLiteral | Tip |
| frontend/src/data/panelDesignerText.ts | 173 | site.panelDesignerText | StringLiteral | Customer is panel ko jis naam se bulata hai. |
| frontend/src/data/panelDesignerText.ts | 174 | site.panelDesignerText | StringLiteral | Example: SPDB-1 to 32, MLDB, APFC-1. |
| frontend/src/data/panelDesignerText.ts | 175 | site.panelDesignerText | StringLiteral | Apna internal job code mat daalo, customer ye naam padhega. |
| frontend/src/data/panelDesignerText.ts | 178 | site.panelDesignerText | StringLiteral | Order mein ek jaise kitne panel hain, total. |
| frontend/src/data/panelDesignerText.ts | 179 | site.panelDesignerText | StringLiteral | Example: SPDB-1 to 32 ke liye 32. |
| frontend/src/data/panelDesignerText.ts | 180 | site.panelDesignerText | StringLiteral | Floor-wise quantity mat daalo, poore order ki total daalo. |
| frontend/src/data/panelDesignerText.ts | 183 | site.panelDesignerText | StringLiteral | Enclosure ki bahar ki height, mm mein. |
| frontend/src/data/panelDesignerText.ts | 184 | site.panelDesignerText | StringLiteral | Aam taur pe: wall 400–1200 mm, floor 1800–2200 mm. |
| frontend/src/data/panelDesignerText.ts | 185 | site.panelDesignerText | StringLiteral | Base frame ki height isme mat jodo. |
| frontend/src/data/panelDesignerText.ts | 188 | site.panelDesignerText | StringLiteral | Enclosure ki bahar ki width, mm mein. |
| frontend/src/data/panelDesignerText.ts | 189 | site.panelDesignerText | StringLiteral | Aam taur pe: wall 300–800 mm, floor 600–1600 mm. |
| frontend/src/data/panelDesignerText.ts | 190 | site.panelDesignerText | StringLiteral | Mounting plate ki width mat daalo, wo apne aap nikalti hai. |
| frontend/src/data/panelDesignerText.ts | 193 | site.panelDesignerText | StringLiteral | Bahar ki depth, mm mein. |
| frontend/src/data/panelDesignerText.ts | 194 | site.panelDesignerText | StringLiteral | MCB/MCCB board ke liye 200–300 mm, ACB ke liye 400+. |
| frontend/src/data/panelDesignerText.ts | 195 | site.panelDesignerText | StringLiteral | Sabse gehre device + wiring jagah se kam mat rakho. |
| frontend/src/data/panelDesignerText.ts | 198 | site.panelDesignerText | StringLiteral | Wall panel deewar pe lagta hai, floor panel base frame pe khada hota hai. |
| frontend/src/data/panelDesignerText.ts | 199 | site.panelDesignerText | StringLiteral | Floor chunne pe 100 mm base frame aur upar ki gland plate judti hai. |
| frontend/src/data/panelDesignerText.ts | 200 | site.panelDesignerText | StringLiteral | Lagbhag 1200 mm ya 60 kg se bade panel ko wall mat chuno. |
| frontend/src/data/panelDesignerText.ts | 203 | site.panelDesignerText | StringLiteral | Body, door aur plates ki CRCA sheet ki thickness. |
| frontend/src/data/panelDesignerText.ts | 204 | site.panelDesignerText | StringLiteral | Aam taur pe 1.2–2.0 mm; 1.6 mm sabse common. |
| frontend/src/data/panelDesignerText.ts | 205 | site.panelDesignerText | StringLiteral | Gauge number (16 SWG) mat daalo, mm mein daalo. |
| frontend/src/data/panelDesignerText.ts | 208 | site.panelDesignerText | StringLiteral | Aage kitne darwaze hain. |
| frontend/src/data/panelDesignerText.ts | 209 | site.panelDesignerText | StringLiteral | Example: ~800 mm width tak 1 door, usse zyada pe 2. |
| frontend/src/data/panelDesignerText.ts | 210 | site.panelDesignerText | StringLiteral | Gland plate ya cover ko door mat gino. |
| frontend/src/data/panelDesignerText.ts | 213 | site.panelDesignerText | StringLiteral | Cutting scrap, bend aur fasteners ke liye extra billed weight. |
| frontend/src/data/panelDesignerText.ts | 214 | site.panelDesignerText | StringLiteral | Aam taur pe 1.2–1.5. Shuru 1.3 se karo. |
| frontend/src/data/panelDesignerText.ts | 215 | site.panelDesignerText | StringLiteral | 1.0 tabhi lo jab actual sheet ke hisaab se bill karte ho. |
| frontend/src/data/panelDesignerText.ts | 218 | site.panelDesignerText | StringLiteral | Fabricator ka rate, billed weight ke har kg pe. |
| frontend/src/data/panelDesignerText.ts | 219 | site.panelDesignerText | StringLiteral | Fabricator ke bill pe milega, jaise ₹160–220/kg. |
| frontend/src/data/panelDesignerText.ts | 220 | site.panelDesignerText | StringLiteral | Dekh lo isme CNC aur powder coating shamil hai ya nahi. |
| frontend/src/data/panelDesignerText.ts | 223 | site.panelDesignerText | StringLiteral | Chhote breaker ke liye MCB, moulded-case ke liye MCCB, motor feeder ke liye Motor. |
| frontend/src/data/panelDesignerText.ts | 224 | site.panelDesignerText | StringLiteral | Example: MCB TPN 32 A × 4, 32 A 3-phase socket ke liye. |
| frontend/src/data/panelDesignerText.ts | 225 | site.panelDesignerText | StringLiteral | Incomer yahan mat jodo, wo apne aap suggest hota hai. |
| frontend/src/data/panelDesignerText.ts | 228 | site.panelDesignerText | StringLiteral | Breaker ki rating A mein, ya motor ka size HP mein. |
| frontend/src/data/panelDesignerText.ts | 229 | site.panelDesignerText | StringLiteral | Example: 63 A MCCB, ya 10 HP motor. |
| frontend/src/data/panelDesignerText.ts | 230 | site.panelDesignerText | StringLiteral | HP ki jagah kW mat daalo: 1 kW ≈ 1.34 HP. |
| frontend/src/data/panelDesignerText.ts | 233 | site.panelDesignerText | StringLiteral | Jitna load ek saath chalta hai, uska hissa. |
| frontend/src/data/panelDesignerText.ts | 234 | site.panelDesignerText | StringLiteral | Distribution board ke liye 0.6–0.8, motor control ke liye 0.8–1.0. |
| frontend/src/data/panelDesignerText.ts | 235 | site.panelDesignerText | StringLiteral | Lighting/socket board pe 1.0 mat lo, incomer bada ho jaayega. |
| frontend/src/data/panelDesignerText.ts | 238 | site.panelDesignerText | StringLiteral | Busbar ki dhaatu. Al 0.8 A/mm² ya Cu 1.6 A/mm² pe size hota hai. |
| frontend/src/data/panelDesignerText.ts | 239 | site.panelDesignerText | StringLiteral | Aluminium sasta, copper usi current pe chhota. |
| frontend/src/data/panelDesignerText.ts | 240 | site.panelDesignerText | StringLiteral | Busbar ka size length se mat nikalo, incomer rating se nikalo. |
| frontend/src/data/panelDesignerText.ts | 243 | site.panelDesignerText | StringLiteral | Ek panel ka busbar material aur fittings ka kharcha. |
| frontend/src/data/panelDesignerText.ts | 244 | site.panelDesignerText | StringLiteral | Example: ₹4,500. |
| frontend/src/data/panelDesignerText.ts | 245 | site.panelDesignerText | StringLiteral | Rate GST ke bina daalo. |
| frontend/src/data/panelDesignerText.ts | 248 | site.panelDesignerText | StringLiteral | Ek panel ke wire, lugs, ferrules aur sleeves. |
| frontend/src/data/panelDesignerText.ts | 249 | site.panelDesignerText | StringLiteral | Example: ₹2,000. |
| frontend/src/data/panelDesignerText.ts | 250 | site.panelDesignerText | StringLiteral | Rate GST ke bina daalo. |
| frontend/src/data/panelDesignerText.ts | 253 | site.panelDesignerText | StringLiteral | Ek panel mein aap jo breaker aur devices dete ho. |
| frontend/src/data/panelDesignerText.ts | 254 | site.panelDesignerText | StringLiteral | Customer switchgear de raha ho to 0 daalo. |
| frontend/src/data/panelDesignerText.ts | 255 | site.panelDesignerText | StringLiteral | Customer ka free-issue saamaan isme mat jodo. |
| frontend/src/data/panelDesignerText.ts | 258 | site.panelDesignerText | StringLiteral | Meter, indicating lamp, gland, DIN rail, hinges, lock. |
| frontend/src/data/panelDesignerText.ts | 259 | site.panelDesignerText | StringLiteral | Example: ₹1,500. |
| frontend/src/data/panelDesignerText.ts | 260 | site.panelDesignerText | StringLiteral | Rate GST ke bina daalo. |
| frontend/src/data/panelDesignerText.ts | 263 | site.panelDesignerText | StringLiteral | Ek panel ki assembly aur wiring ki labour. |
| frontend/src/data/panelDesignerText.ts | 264 | site.panelDesignerText | StringLiteral | Example: ₹1,500–4,000. |
| frontend/src/data/panelDesignerText.ts | 265 | site.panelDesignerText | StringLiteral | Fabrication labour mat jodo, wo ₹/kg rate mein hai. |
| frontend/src/data/panelDesignerText.ts | 268 | site.panelDesignerText | StringLiteral | Aapke cost pe markup. |
| frontend/src/data/panelDesignerText.ts | 269 | site.panelDesignerText | StringLiteral | Aam taur pe 10–25%. |
| frontend/src/data/panelDesignerText.ts | 270 | site.panelDesignerText | StringLiteral | 60% se zyada ajeeb hai. Check karo kahin selling price to nahi daal diya. |
| frontend/src/data/panelDesignerText.ts | 273 | site.panelDesignerText | StringLiteral | Selling price pe GST. |
| frontend/src/data/panelDesignerText.ts | 274 | site.panelDesignerText | StringLiteral | Panel pe aam taur pe 18%. |
| frontend/src/data/panelDesignerText.ts | 275 | site.panelDesignerText | StringLiteral | Cost lines ke andar alag se GST mat jodo. |
| frontend/src/data/panelDesignerText.ts | 279 | site.panelDesignerText | StringLiteral | Solvix Panel Designer mein swagat hai |
| frontend/src/data/panelDesignerText.ts | 280 | site.panelDesignerText | StringLiteral | LT panel ka size, sheet weight, fabrication cost aur poore job ki price 2 minute mein nikaalo. |
| frontend/src/data/panelDesignerText.ts | 281 | site.panelDesignerText | StringLiteral | Help ki bhasha |
| frontend/src/data/panelDesignerText.ts | 282 | site.panelDesignerText | StringLiteral | Tour shuru karo (2 min) |
| frontend/src/data/panelDesignerText.ts | 283 | site.panelDesignerText | StringLiteral | Example panel load karo |
| frontend/src/data/panelDesignerText.ts | 284 | site.panelDesignerText | StringLiteral | Abhi nahi |
| frontend/src/data/panelDesignerText.ts | 288 | site.panelDesignerText | StringLiteral | Panel size aur sheet |
| frontend/src/data/panelDesignerText.ts | 289 | site.panelDesignerText | StringLiteral | Bahar ki height, width, depth mm mein, wall ya floor, aur sheet thickness daalo. Isse sheet weight nikalta hai. |
| frontend/src/data/panelDesignerText.ts | 290 | site.panelDesignerText | StringLiteral | Example: 800 × 600 × 250 mm, wall, 1.6 mm, 1 door. |
| frontend/src/data/panelDesignerText.ts | 291 | site.panelDesignerText | StringLiteral | Mounting plate ka size yahan mat daalo, wo apne aap nikalta hai. |
| frontend/src/data/panelDesignerText.ts | 292 | site.panelDesignerText | StringLiteral | pd-step-1 |
| frontend/src/data/panelDesignerText.ts | 295 | site.panelDesignerText | StringLiteral | Wastage aur fabrication rate |
| frontend/src/data/panelDesignerText.ts | 296 | site.panelDesignerText | StringLiteral | Wastage factor cutting scrap aur bend ko cover karta hai. ₹/kg rate se fabrication cost banti hai. |
| frontend/src/data/panelDesignerText.ts | 297 | site.panelDesignerText | StringLiteral | Example: wastage 1.3, fabrication ₹180/kg. |
| frontend/src/data/panelDesignerText.ts | 298 | site.panelDesignerText | StringLiteral | Rate khaali mat chhodo, warna cost kam dikhegi. |
| frontend/src/data/panelDesignerText.ts | 299 | site.panelDesignerText | StringLiteral | pd-step-2 |
| frontend/src/data/panelDesignerText.ts | 302 | site.panelDesignerText | StringLiteral | Feeders se incomer aur busbar |
| frontend/src/data/panelDesignerText.ts | 303 | site.panelDesignerText | StringLiteral | Har feeder type ki ek line, quantity ke saath: breaker ke liye A, motor ke liye HP. Incomer aur busbar wajah ke saath suggest hote hain. |
| frontend/src/data/panelDesignerText.ts | 304 | site.panelDesignerText | StringLiteral | Example: MCB TPN 32 A × 4. |
| frontend/src/data/panelDesignerText.ts | 305 | site.panelDesignerText | StringLiteral | Incomer ko feeder mein mat jodo. |
| frontend/src/data/panelDesignerText.ts | 306 | site.panelDesignerText | StringLiteral | pd-step-3 |
| frontend/src/data/panelDesignerText.ts | 309 | site.panelDesignerText | StringLiteral | Lump-sum cost se price |
| frontend/src/data/panelDesignerText.ts | 310 | site.panelDesignerText | StringLiteral | Ek panel ka kharcha daalo, phir profit % (cost pe markup) aur GST %. Per panel price aur total mil jaayega. |
| frontend/src/data/panelDesignerText.ts | 311 | site.panelDesignerText | StringLiteral | Example: profit 15%, GST 18%. |
| frontend/src/data/panelDesignerText.ts | 312 | site.panelDesignerText | StringLiteral | Cost lines mein GST mat jodo. |
| frontend/src/data/panelDesignerText.ts | 313 | site.panelDesignerText | StringLiteral | pd-step-4 |
| frontend/src/data/panelDesignerText.ts | 316 | site.panelDesignerText | StringLiteral | WhatsApp summary copy karo |
| frontend/src/data/panelDesignerText.ts | 317 | site.panelDesignerText | StringLiteral | Customer ke liye saaf summary copy karo. Aapka cost aur profit isme nahi jaata. |
| frontend/src/data/panelDesignerText.ts | 318 | site.panelDesignerText | StringLiteral | Drawings, cutting plan aur PDF quotation ke liye Pro lo. |
| frontend/src/data/panelDesignerText.ts | 320 | site.panelDesignerText | StringLiteral | pd-step-5 |
| frontend/src/data/panelDesignerText.ts | 323 | site.panelDesignerText | StringLiteral | Peeche |
| frontend/src/data/panelDesignerText.ts | 323 | site.panelDesignerText | StringLiteral | Aage |
| frontend/src/data/panelDesignerText.ts | 323 | site.panelDesignerText | StringLiteral | Ho gaya |
| frontend/src/data/panelDesignerText.ts | 323 | site.panelDesignerText | StringLiteral | Tour chhodo |
| frontend/src/data/panelDesignerText.ts | 323 | site.panelDesignerText | StringLiteral | Tip |
| frontend/src/data/pricing.ts | 2 | site.pricing | StringLiteral | monthly |
| frontend/src/data/pricing.ts | 2 | site.pricing | StringLiteral | Monthly |
| frontend/src/data/pricing.ts | 2 | site.pricing | StringLiteral | month |
| frontend/src/data/pricing.ts | 2 | site.pricing | StringLiteral | A shorter commitment for your next project. |
| frontend/src/data/pricing.ts | 3 | site.pricing | StringLiteral | yearly |
| frontend/src/data/pricing.ts | 3 | site.pricing | StringLiteral | Yearly |
| frontend/src/data/pricing.ts | 3 | site.pricing | StringLiteral | year |
| frontend/src/data/pricing.ts | 3 | site.pricing | StringLiteral | Plan ahead for a full year of projects. |
| frontend/src/data/pricing.ts | 9 | site.pricing | StringLiteral | Automatic SLD & GA drawings |
| frontend/src/data/pricing.ts | 10 | site.pricing | StringLiteral | Sheet cutting plans & offcuts |
| frontend/src/data/pricing.ts | 11 | site.pricing | StringLiteral | Detailed BOM & Excel exports |
| frontend/src/data/pricing.ts | 12 | site.pricing | StringLiteral | Branded PDF quotations |
| frontend/src/data/pricing.ts | 13 | site.pricing | StringLiteral | Panel templates & customer lists |
| frontend/src/data/pricing.ts | 14 | site.pricing | StringLiteral | Team workspaces |
| frontend/src/data/pricing.ts | 17 | site.pricing | TemplateHead | ₹ |
| frontend/src/data/pricing.ts | 17 | site.pricing | StringLiteral | en-IN |
| frontend/src/data/searchIndex.ts | 11 | site.search | StringLiteral | Founder's Message |
| frontend/src/data/searchIndex.ts | 12 | site.search | StringLiteral | About Us |
| frontend/src/data/searchIndex.ts | 13 | site.search | StringLiteral | #about |
| frontend/src/data/searchIndex.ts | 14 | site.search | StringLiteral | founder about story why solvix mission |
| frontend/src/data/searchIndex.ts | 17 | site.search | StringLiteral | Watch our Film |
| frontend/src/data/searchIndex.ts | 18 | site.search | StringLiteral | Solvix in 30 seconds |
| frontend/src/data/searchIndex.ts | 19 | site.search | StringLiteral | #film |
| frontend/src/data/searchIndex.ts | 20 | site.search | StringLiteral | video film watch corporate |
| frontend/src/data/searchIndex.ts | 23 | site.search | StringLiteral | Solar EPC |
| frontend/src/data/searchIndex.ts | 24 | site.search | StringLiteral | Businesses |
| frontend/src/data/searchIndex.ts | 25 | site.search | StringLiteral | #businesses |
| frontend/src/data/searchIndex.ts | 26 | site.search | StringLiteral | solar rooftop ongrid offgrid panel epc megawatt pm surya ghar subsidy |
| frontend/src/data/searchIndex.ts | 29 | site.search | StringLiteral | Energy Storage (BESS) |
| frontend/src/data/searchIndex.ts | 30 | site.search | StringLiteral | Businesses |
| frontend/src/data/searchIndex.ts | 31 | site.search | StringLiteral | #businesses |
| frontend/src/data/searchIndex.ts | 32 | site.search | StringLiteral | battery bess lithium lfp storage backup inverter |
| frontend/src/data/searchIndex.ts | 35 | site.search | StringLiteral | Solvix Wind |
| frontend/src/data/searchIndex.ts | 36 | site.search | StringLiteral | Businesses |
| frontend/src/data/searchIndex.ts | 37 | site.search | StringLiteral | #businesses |
| frontend/src/data/searchIndex.ts | 38 | site.search | StringLiteral | wind turbine hybrid windmill |
| frontend/src/data/searchIndex.ts | 41 | site.search | StringLiteral | Electrical Capex |
| frontend/src/data/searchIndex.ts | 42 | site.search | StringLiteral | Businesses |
| frontend/src/data/searchIndex.ts | 43 | site.search | StringLiteral | #businesses |
| frontend/src/data/searchIndex.ts | 44 | site.search | StringLiteral | panel lt panel pcc mcc apfc busbar transformer dg set switchgear |
| frontend/src/data/searchIndex.ts | 47 | site.search | StringLiteral | Solvix Electronics |
| frontend/src/data/searchIndex.ts | 48 | site.search | StringLiteral | Businesses |
| frontend/src/data/searchIndex.ts | 49 | site.search | StringLiteral | #businesses |
| frontend/src/data/searchIndex.ts | 50 | site.search | StringLiteral | led street light high mast flood light solar lighting |
| frontend/src/data/searchIndex.ts | 53 | site.search | StringLiteral | Solvix Technologies |
| frontend/src/data/searchIndex.ts | 54 | site.search | StringLiteral | Businesses |
| frontend/src/data/searchIndex.ts | 55 | site.search | StringLiteral | #businesses |
| frontend/src/data/searchIndex.ts | 56 | site.search | StringLiteral | consultancy software automation dashboard power bi monitoring |
| frontend/src/data/searchIndex.ts | 59 | site.search | StringLiteral | Solvix GreenCarb |
| frontend/src/data/searchIndex.ts | 60 | site.search | StringLiteral | Businesses |
| frontend/src/data/searchIndex.ts | 61 | site.search | StringLiteral | #businesses |
| frontend/src/data/searchIndex.ts | 62 | site.search | StringLiteral | tyre pyrolysis carbon black fuel oil steel recovered |
| frontend/src/data/searchIndex.ts | 65 | site.search | StringLiteral | Industrial Solutions |
| frontend/src/data/searchIndex.ts | 66 | site.search | StringLiteral | Businesses |
| frontend/src/data/searchIndex.ts | 67 | site.search | StringLiteral | #businesses |
| frontend/src/data/searchIndex.ts | 68 | site.search | StringLiteral | material handling automation conveyor industrial |
| frontend/src/data/searchIndex.ts | 71 | site.search | StringLiteral | Impact |
| frontend/src/data/searchIndex.ts | 72 | site.search | StringLiteral | Households, megawatts, clients |
| frontend/src/data/searchIndex.ts | 73 | site.search | StringLiteral | #impact |
| frontend/src/data/searchIndex.ts | 74 | site.search | StringLiteral | impact households megawatt mw clients sustainability |
| frontend/src/data/searchIndex.ts | 77 | site.search | StringLiteral | Energy of Tomorrow |
| frontend/src/data/searchIndex.ts | 78 | site.search | StringLiteral | Hydrogen, storage, EV, agrivoltaics |
| frontend/src/data/searchIndex.ts | 79 | site.search | StringLiteral | #future |
| frontend/src/data/searchIndex.ts | 80 | site.search | StringLiteral | hydrogen green ev charging agrivoltaics kusum smart grid future |
| frontend/src/data/searchIndex.ts | 83 | site.search | StringLiteral | Service & Maintenance |
| frontend/src/data/searchIndex.ts | 84 | site.search | StringLiteral | Repair, servicing and AMC |
| frontend/src/data/searchIndex.ts | 85 | site.search | StringLiteral | #services |
| frontend/src/data/searchIndex.ts | 86 | site.search | StringLiteral | service repair amc maintenance cleaning inverter breakdown |
| frontend/src/data/searchIndex.ts | 89 | site.search | StringLiteral | Request a Service |
| frontend/src/data/searchIndex.ts | 90 | site.search | StringLiteral | Book a visit |
| frontend/src/data/searchIndex.ts | 91 | site.search | StringLiteral | #service-request |
| frontend/src/data/searchIndex.ts | 92 | site.search | StringLiteral | book service request complaint repair visit urgent emergency |
| frontend/src/data/searchIndex.ts | 95 | site.search | StringLiteral | Solar, Wind & Storage Calculator |
| frontend/src/data/searchIndex.ts | 96 | site.search | StringLiteral | Size by bill, land or wind |
| frontend/src/data/searchIndex.ts | 97 | site.search | StringLiteral | /tools |
| frontend/src/data/searchIndex.ts | 98 | site.search | StringLiteral | calculator savings bill subsidy size kw units tariff payback land acre |
| frontend/src/data/searchIndex.ts | 101 | site.search | StringLiteral | Panel Designer (free) |
| frontend/src/data/searchIndex.ts | 102 | site.search | StringLiteral | Electrical Capex tool |
| frontend/src/data/searchIndex.ts | 103 | site.search | StringLiteral | /tools?tab=panel-designer |
| frontend/src/data/searchIndex.ts | 104 | site.search | StringLiteral | panel designer lt panel sheet weight busbar incomer fabrication costing |
| frontend/src/data/searchIndex.ts | 107 | site.search | StringLiteral | Our Deliverables |
| frontend/src/data/searchIndex.ts | 108 | site.search | StringLiteral | Project photos |
| frontend/src/data/searchIndex.ts | 109 | site.search | StringLiteral | #projects |
| frontend/src/data/searchIndex.ts | 110 | site.search | StringLiteral | projects gallery photos site work delivered balod |
| frontend/src/data/searchIndex.ts | 113 | site.search | StringLiteral | Research & Publications |
| frontend/src/data/searchIndex.ts | 114 | site.search | StringLiteral | Peer-reviewed papers |
| frontend/src/data/searchIndex.ts | 115 | site.search | StringLiteral | #research |
| frontend/src/data/searchIndex.ts | 116 | site.search | StringLiteral | research paper ijrar cooling lithium pv panel publication journal |
| frontend/src/data/searchIndex.ts | 119 | site.search | StringLiteral | Recent Updates |
| frontend/src/data/searchIndex.ts | 120 | site.search | StringLiteral | India's energy market news |
| frontend/src/data/searchIndex.ts | 121 | site.search | StringLiteral | #updates |
| frontend/src/data/searchIndex.ts | 122 | site.search | StringLiteral | news updates headlines market policy |
| frontend/src/data/searchIndex.ts | 125 | site.search | StringLiteral | Customers Served |
| frontend/src/data/searchIndex.ts | 126 | site.search | StringLiteral | Clients |
| frontend/src/data/searchIndex.ts | 127 | site.search | StringLiteral | #clients |
| frontend/src/data/searchIndex.ts | 128 | site.search | StringLiteral | clients customers abis ib group avinash hotel logos |
| frontend/src/data/searchIndex.ts | 131 | site.search | StringLiteral | Careers |
| frontend/src/data/searchIndex.ts | 132 | site.search | StringLiteral | Join us |
| frontend/src/data/searchIndex.ts | 133 | site.search | StringLiteral | #careers |
| frontend/src/data/searchIndex.ts | 134 | site.search | StringLiteral | career job internship hiring cv engineer technician sales |
| frontend/src/data/searchIndex.ts | 137 | site.search | StringLiteral | Investors & Partners |
| frontend/src/data/searchIndex.ts | 138 | site.search | StringLiteral | Request a meeting |
| frontend/src/data/searchIndex.ts | 139 | site.search | StringLiteral | #investors |
| frontend/src/data/searchIndex.ts | 140 | site.search | StringLiteral | investor partner dealer channel psu government funding equity meeting |
| frontend/src/data/searchIndex.ts | 143 | site.search | StringLiteral | Contact Us |
| frontend/src/data/searchIndex.ts | 144 | site.search | StringLiteral | Bhilai, Chhattisgarh |
| frontend/src/data/searchIndex.ts | 145 | site.search | StringLiteral | /contact |
| frontend/src/data/searchIndex.ts | 146 | site.search | StringLiteral | contact phone whatsapp email address office bhilai durg enquiry |
| frontend/src/data/serviceRequest.ts | 9 | site.serviceRequest | StringLiteral | Solar |
| frontend/src/data/serviceRequest.ts | 11 | site.serviceRequest | StringLiteral | systemSize |
| frontend/src/data/serviceRequest.ts | 11 | site.serviceRequest | StringLiteral | System size (kW) |
| frontend/src/data/serviceRequest.ts | 11 | site.serviceRequest | StringLiteral | input |
| frontend/src/data/serviceRequest.ts | 11 | site.serviceRequest | StringLiteral | e.g. 5 |
| frontend/src/data/serviceRequest.ts | 12 | site.serviceRequest | StringLiteral | inverter |
| frontend/src/data/serviceRequest.ts | 12 | site.serviceRequest | StringLiteral | Inverter brand |
| frontend/src/data/serviceRequest.ts | 12 | site.serviceRequest | StringLiteral | input |
| frontend/src/data/serviceRequest.ts | 12 | site.serviceRequest | StringLiteral | e.g. Growatt, Solis |
| frontend/src/data/serviceRequest.ts | 14 | site.serviceRequest | StringLiteral | issue |
| frontend/src/data/serviceRequest.ts | 15 | site.serviceRequest | StringLiteral | Problem |
| frontend/src/data/serviceRequest.ts | 16 | site.serviceRequest | StringLiteral | select |
| frontend/src/data/serviceRequest.ts | 18 | site.serviceRequest | StringLiteral | Low generation |
| frontend/src/data/serviceRequest.ts | 19 | site.serviceRequest | StringLiteral | Inverter error / not starting |
| frontend/src/data/serviceRequest.ts | 20 | site.serviceRequest | StringLiteral | Panel cleaning |
| frontend/src/data/serviceRequest.ts | 21 | site.serviceRequest | StringLiteral | Wiring, MC4 or earthing |
| frontend/src/data/serviceRequest.ts | 22 | site.serviceRequest | StringLiteral | Net-meter / DISCOM issue |
| frontend/src/data/serviceRequest.ts | 23 | site.serviceRequest | StringLiteral | Annual maintenance (AMC) |
| frontend/src/data/serviceRequest.ts | 24 | site.serviceRequest | StringLiteral | Other |
| frontend/src/data/serviceRequest.ts | 30 | site.serviceRequest | StringLiteral | Electrical |
| frontend/src/data/serviceRequest.ts | 33 | site.serviceRequest | StringLiteral | equipment |
| frontend/src/data/serviceRequest.ts | 34 | site.serviceRequest | StringLiteral | Equipment |
| frontend/src/data/serviceRequest.ts | 35 | site.serviceRequest | StringLiteral | select |
| frontend/src/data/serviceRequest.ts | 37 | site.serviceRequest | StringLiteral | LT / HT panel |
| frontend/src/data/serviceRequest.ts | 38 | site.serviceRequest | StringLiteral | APFC panel |
| frontend/src/data/serviceRequest.ts | 39 | site.serviceRequest | StringLiteral | MCC / PCC panel |
| frontend/src/data/serviceRequest.ts | 40 | site.serviceRequest | StringLiteral | DB / PDB |
| frontend/src/data/serviceRequest.ts | 41 | site.serviceRequest | StringLiteral | DG set |
| frontend/src/data/serviceRequest.ts | 42 | site.serviceRequest | StringLiteral | Transformer |
| frontend/src/data/serviceRequest.ts | 43 | site.serviceRequest | StringLiteral | UPS / stabilizer |
| frontend/src/data/serviceRequest.ts | 44 | site.serviceRequest | StringLiteral | Wiring & earthing |
| frontend/src/data/serviceRequest.ts | 48 | site.serviceRequest | StringLiteral | issue |
| frontend/src/data/serviceRequest.ts | 49 | site.serviceRequest | StringLiteral | Problem |
| frontend/src/data/serviceRequest.ts | 50 | site.serviceRequest | StringLiteral | select |
| frontend/src/data/serviceRequest.ts | 52 | site.serviceRequest | StringLiteral | Breakdown / no power |
| frontend/src/data/serviceRequest.ts | 53 | site.serviceRequest | StringLiteral | Frequent tripping |
| frontend/src/data/serviceRequest.ts | 54 | site.serviceRequest | StringLiteral | Power factor penalty on bill |
| frontend/src/data/serviceRequest.ts | 55 | site.serviceRequest | StringLiteral | Overheating / burning smell |
| frontend/src/data/serviceRequest.ts | 56 | site.serviceRequest | StringLiteral | New installation |
| frontend/src/data/serviceRequest.ts | 57 | site.serviceRequest | StringLiteral | Annual maintenance (AMC) |
| frontend/src/data/serviceRequest.ts | 58 | site.serviceRequest | StringLiteral | Other |
| frontend/src/data/serviceRequest.ts | 62 | site.serviceRequest | StringLiteral | rating |
| frontend/src/data/serviceRequest.ts | 63 | site.serviceRequest | StringLiteral | Rating (kVA / A), if known |
| frontend/src/data/serviceRequest.ts | 64 | site.serviceRequest | StringLiteral | input |
| frontend/src/data/serviceRequest.ts | 65 | site.serviceRequest | StringLiteral | e.g. 125 kVA |
| frontend/src/data/serviceRequest.ts | 70 | site.serviceRequest | StringLiteral | Electronics & Lighting |
| frontend/src/data/serviceRequest.ts | 73 | site.serviceRequest | StringLiteral | item |
| frontend/src/data/serviceRequest.ts | 74 | site.serviceRequest | StringLiteral | Item |
| frontend/src/data/serviceRequest.ts | 75 | site.serviceRequest | StringLiteral | select |
| frontend/src/data/serviceRequest.ts | 77 | site.serviceRequest | StringLiteral | LED street light |
| frontend/src/data/serviceRequest.ts | 78 | site.serviceRequest | StringLiteral | High mast |
| frontend/src/data/serviceRequest.ts | 79 | site.serviceRequest | StringLiteral | Flood light |
| frontend/src/data/serviceRequest.ts | 80 | site.serviceRequest | StringLiteral | Solar street light |
| frontend/src/data/serviceRequest.ts | 81 | site.serviceRequest | StringLiteral | Indoor panel / COB lights |
| frontend/src/data/serviceRequest.ts | 82 | site.serviceRequest | StringLiteral | Charger / power supply |
| frontend/src/data/serviceRequest.ts | 85 | site.serviceRequest | StringLiteral | quantity |
| frontend/src/data/serviceRequest.ts | 85 | site.serviceRequest | StringLiteral | Quantity |
| frontend/src/data/serviceRequest.ts | 85 | site.serviceRequest | StringLiteral | input |
| frontend/src/data/serviceRequest.ts | 85 | site.serviceRequest | StringLiteral | e.g. 12 |
| frontend/src/data/serviceRequest.ts | 87 | site.serviceRequest | StringLiteral | issue |
| frontend/src/data/serviceRequest.ts | 88 | site.serviceRequest | StringLiteral | Problem |
| frontend/src/data/serviceRequest.ts | 89 | site.serviceRequest | StringLiteral | select |
| frontend/src/data/serviceRequest.ts | 91 | site.serviceRequest | StringLiteral | Not working |
| frontend/src/data/serviceRequest.ts | 92 | site.serviceRequest | StringLiteral | Flickering |
| frontend/src/data/serviceRequest.ts | 93 | site.serviceRequest | StringLiteral | Battery replacement (solar light) |
| frontend/src/data/serviceRequest.ts | 94 | site.serviceRequest | StringLiteral | Driver replacement |
| frontend/src/data/serviceRequest.ts | 95 | site.serviceRequest | StringLiteral | New installation |
| frontend/src/data/serviceRequest.ts | 96 | site.serviceRequest | StringLiteral | Lighting AMC |
| frontend/src/data/serviceRequest.ts | 97 | site.serviceRequest | StringLiteral | Other |
| frontend/src/data/serviceRequest.ts | 103 | site.serviceRequest | StringLiteral | Battery / BESS |
| frontend/src/data/serviceRequest.ts | 105 | site.serviceRequest | StringLiteral | capacity |
| frontend/src/data/serviceRequest.ts | 105 | site.serviceRequest | StringLiteral | Battery capacity (kWh) |
| frontend/src/data/serviceRequest.ts | 105 | site.serviceRequest | StringLiteral | input |
| frontend/src/data/serviceRequest.ts | 105 | site.serviceRequest | StringLiteral | e.g. 10 |
| frontend/src/data/serviceRequest.ts | 107 | site.serviceRequest | StringLiteral | chemistry |
| frontend/src/data/serviceRequest.ts | 108 | site.serviceRequest | StringLiteral | Battery type |
| frontend/src/data/serviceRequest.ts | 109 | site.serviceRequest | StringLiteral | select |
| frontend/src/data/serviceRequest.ts | 110 | site.serviceRequest | StringLiteral | Lithium |
| frontend/src/data/serviceRequest.ts | 110 | site.serviceRequest | StringLiteral | Lead-acid |
| frontend/src/data/serviceRequest.ts | 110 | site.serviceRequest | StringLiteral | Not sure |
| frontend/src/data/serviceRequest.ts | 113 | site.serviceRequest | StringLiteral | issue |
| frontend/src/data/serviceRequest.ts | 114 | site.serviceRequest | StringLiteral | Need |
| frontend/src/data/serviceRequest.ts | 115 | site.serviceRequest | StringLiteral | select |
| frontend/src/data/serviceRequest.ts | 117 | site.serviceRequest | StringLiteral | Backup time too low |
| frontend/src/data/serviceRequest.ts | 118 | site.serviceRequest | StringLiteral | Not charging |
| frontend/src/data/serviceRequest.ts | 119 | site.serviceRequest | StringLiteral | BMS / inverter alarm |
| frontend/src/data/serviceRequest.ts | 120 | site.serviceRequest | StringLiteral | Size a new battery |
| frontend/src/data/serviceRequest.ts | 121 | site.serviceRequest | StringLiteral | Annual maintenance (AMC) |
| frontend/src/data/serviceRequest.ts | 122 | site.serviceRequest | StringLiteral | Other |
| frontend/src/data/serviceRequest.ts | 128 | site.serviceRequest | StringLiteral | Wind / Hybrid |
| frontend/src/data/serviceRequest.ts | 130 | site.serviceRequest | StringLiteral | systemSize |
| frontend/src/data/serviceRequest.ts | 130 | site.serviceRequest | StringLiteral | System size (kW) |
| frontend/src/data/serviceRequest.ts | 130 | site.serviceRequest | StringLiteral | input |
| frontend/src/data/serviceRequest.ts | 130 | site.serviceRequest | StringLiteral | e.g. 3 |
| frontend/src/data/serviceRequest.ts | 132 | site.serviceRequest | StringLiteral | issue |
| frontend/src/data/serviceRequest.ts | 133 | site.serviceRequest | StringLiteral | Need |
| frontend/src/data/serviceRequest.ts | 134 | site.serviceRequest | StringLiteral | select |
| frontend/src/data/serviceRequest.ts | 136 | site.serviceRequest | StringLiteral | Low output |
| frontend/src/data/serviceRequest.ts | 137 | site.serviceRequest | StringLiteral | Noise / vibration |
| frontend/src/data/serviceRequest.ts | 138 | site.serviceRequest | StringLiteral | Controller fault |
| frontend/src/data/serviceRequest.ts | 139 | site.serviceRequest | StringLiteral | New solar–wind hybrid |
| frontend/src/data/serviceRequest.ts | 140 | site.serviceRequest | StringLiteral | Annual maintenance (AMC) |
| frontend/src/data/serviceRequest.ts | 141 | site.serviceRequest | StringLiteral | Other |
| frontend/src/data/serviceRequest.ts | 149 | site.serviceRequest | StringLiteral | Normal (within 3 days) |
| frontend/src/data/serviceRequest.ts | 150 | site.serviceRequest | StringLiteral | Urgent (within 24 hours) |
| frontend/src/data/serviceRequest.ts | 151 | site.serviceRequest | StringLiteral | Emergency (system down) |
| frontend/src/data/serviceRequest.ts | 155 | site.serviceRequest | StringLiteral | New customer |
| frontend/src/data/serviceRequest.ts | 156 | site.serviceRequest | StringLiteral | Existing Solvix customer |
| frontend/src/data/serviceRequest.ts | 157 | site.serviceRequest | StringLiteral | Existing AMC customer |
| frontend/src/data/serviceRequest.ts | 165 | site.serviceRequest | StringLiteral | 0 |
| frontend/src/data/serviceRequest.ts | 166 | site.serviceRequest | StringLiteral | 0 |
| frontend/src/data/serviceRequest.ts | 168 | site.serviceRequest | TemplateMiddle | - |
| frontend/src/data/serviceRequest.ts | 168 | site.serviceRequest | TemplateMiddle | - |
| frontend/src/hooks/use-mobile.ts | 9 | site.use-mobile | TemplateHead | (max-width: |
| frontend/src/hooks/use-mobile.ts | 9 | site.use-mobile | LastTemplateToken | px) |
| frontend/src/hooks/use-mobile.ts | 13 | site.use-mobile | StringLiteral | change |
| frontend/src/hooks/use-mobile.ts | 15 | site.use-mobile | StringLiteral | change |
| frontend/src/hooks/useAccount.ts | 9 | site.useAccount | StringLiteral | customer-session |
| frontend/src/hooks/useAccount.ts | 10 | site.useAccount | LastTemplateToken | /api/account |
| frontend/src/hooks/useAccount.ts | 14 | site.useAccount | StringLiteral | include |
| frontend/src/hooks/useAccount.ts | 15 | site.useAccount | StringLiteral | POST |
| frontend/src/hooks/useAccount.ts | 16 | site.useAccount | StringLiteral | Content-Type |
| frontend/src/hooks/useAccount.ts | 16 | site.useAccount | StringLiteral | application/json |
| frontend/src/hooks/useAccount.ts | 16 | site.useAccount | StringLiteral | X-CSRF-Token |
| frontend/src/hooks/useAccount.ts | 20 | site.useAccount | StringLiteral | Account service is unavailable. Please retry. |
| frontend/src/hooks/useAccount.ts | 30 | site.useAccount | StringLiteral | /session |
| frontend/src/hooks/useAccount.ts | 56 | site.useAccount | StringLiteral | /logout |
| frontend/src/hooks/useHomeSectionHref.ts | 6 | site.useHomeSectionHref | StringLiteral | / |
| frontend/src/hooks/useHomeSectionHref.ts | 6 | site.useHomeSectionHref | StringLiteral | # |
| frontend/src/hooks/useHomeSectionHref.ts | 6 | site.useHomeSectionHref | TemplateHead | / |
| frontend/src/hooks/usePanelJobs.ts | 4 | site.usePanelJobs | StringLiteral | svx_pd_jobs |
| frontend/src/hooks/usePanelJobs.ts | 64 | site.usePanelJobs | TemplateHead | j |
| frontend/src/hooks/useSmoothScroll.ts | 17 | site.useSmoothScroll | StringLiteral | (prefers-reduced-motion: reduce) |
| frontend/src/hooks/useSmoothScroll.ts | 27 | site.useSmoothScroll | StringLiteral | scroll |
| frontend/src/hooks/useSmoothScroll.ts | 37 | site.useSmoothScroll | StringLiteral | a[href^="#"] |
| frontend/src/hooks/useSmoothScroll.ts | 40 | site.useSmoothScroll | StringLiteral | href |
| frontend/src/hooks/useSmoothScroll.ts | 41 | site.useSmoothScroll | StringLiteral | # |
| frontend/src/hooks/useSmoothScroll.ts | 51 | site.useSmoothScroll | StringLiteral | click |
| frontend/src/hooks/useSmoothScroll.ts | 57 | site.useSmoothScroll | StringLiteral | load |
| frontend/src/hooks/useSmoothScroll.ts | 81 | site.useSmoothScroll | StringLiteral | load |
| frontend/src/hooks/useSmoothScroll.ts | 83 | site.useSmoothScroll | StringLiteral | click |
| frontend/src/hooks/useTextSize.ts | 6 | site.useTextSize | StringLiteral | svx:text-scale |
| frontend/src/hooks/useTextSize.ts | 35 | site.useTextSize | LastTemplateToken | px |
| frontend/src/hooks/useToolSubmission.ts | 23 | site.useToolSubmission | StringLiteral | /submit |
| frontend/src/hooks/useToolSubmission.ts | 32 | site.useToolSubmission | StringLiteral | Submission failed. Please retry. |
| frontend/src/index.css | 53 | site.index | StringLiteral | Red Hat Display |
| frontend/src/index.css | 53 | site.index | StringLiteral | Segoe UI |
| frontend/src/index.css | 54 | site.index | StringLiteral | Red Hat Text |
| frontend/src/index.css | 54 | site.index | StringLiteral | Segoe UI |
| frontend/src/lib/access.ts | 11 | site.access | StringLiteral | @solvix.in |
| frontend/src/lib/admin-api.ts | 59 | site.admin-api | StringLiteral | GET |
| frontend/src/lib/admin-api.ts | 60 | site.admin-api | TemplateMiddle | /api/admin |
| frontend/src/lib/admin-api.ts | 62 | site.admin-api | StringLiteral | include |
| frontend/src/lib/admin-api.ts | 63 | site.admin-api | StringLiteral | no-store |
| frontend/src/lib/admin-api.ts | 65 | site.admin-api | StringLiteral | Content-Type |
| frontend/src/lib/admin-api.ts | 65 | site.admin-api | StringLiteral | application/json |
| frontend/src/lib/admin-api.ts | 66 | site.admin-api | StringLiteral | GET |
| frontend/src/lib/admin-api.ts | 66 | site.admin-api | StringLiteral | X-CSRF-Token |
| frontend/src/lib/admin-api.ts | 71 | site.admin-api | StringLiteral | /login |
| frontend/src/lib/admin-api.ts | 71 | site.admin-api | StringLiteral | /session |
| frontend/src/lib/admin-api.ts | 72 | site.admin-api | StringLiteral | svx:admin-expired |
| frontend/src/lib/admin-api.ts | 74 | site.admin-api | TemplateHead | Request failed ( |
| frontend/src/lib/admin-api.ts | 74 | site.admin-api | LastTemplateToken | ) |
| frontend/src/lib/admin-api.ts | 82 | site.admin-api | StringLiteral | /session |
| frontend/src/lib/admin-api.ts | 87 | site.admin-api | StringLiteral | /login |
| frontend/src/lib/admin-api.ts | 87 | site.admin-api | StringLiteral | POST |
| frontend/src/lib/admin-api.ts | 92 | site.admin-api | StringLiteral | /logout |
| frontend/src/lib/admin-api.ts | 92 | site.admin-api | StringLiteral | POST |
| frontend/src/lib/admin-api.ts | 98 | site.admin-api | StringLiteral | /overview |
| frontend/src/lib/admin-api.ts | 99 | site.admin-api | TemplateHead | /requests? |
| frontend/src/lib/admin-api.ts | 101 | site.admin-api | TemplateHead | /requests/ |
| frontend/src/lib/admin-api.ts | 101 | site.admin-api | TemplateMiddle | / |
| frontend/src/lib/admin-api.ts | 101 | site.admin-api | StringLiteral | PATCH |
| frontend/src/lib/admin-api.ts | 102 | site.admin-api | StringLiteral | /content |
| frontend/src/lib/admin-api.ts | 109 | site.admin-api | TemplateHead | /content/ |
| frontend/src/lib/admin-api.ts | 109 | site.admin-api | StringLiteral | PUT |
| frontend/src/lib/admin-api.ts | 111 | site.admin-api | TemplateHead | /content/ |
| frontend/src/lib/admin-api.ts | 111 | site.admin-api | LastTemplateToken | /revisions |
| frontend/src/lib/admin-api.ts | 112 | site.admin-api | TemplateHead | /resources/ |
| frontend/src/lib/admin-api.ts | 114 | site.admin-api | StringLiteral | /users |
| frontend/src/lib/admin-api.ts | 114 | site.admin-api | StringLiteral | POST |
| frontend/src/lib/admin-api.ts | 121 | site.admin-api | TemplateHead | /resources/ |
| frontend/src/lib/admin-api.ts | 121 | site.admin-api | TemplateHead | / |
| frontend/src/lib/admin-api.ts | 122 | site.admin-api | StringLiteral | PATCH |
| frontend/src/lib/admin-api.ts | 122 | site.admin-api | StringLiteral | POST |
| frontend/src/lib/admin-format.ts | 4 | site.admin-format | StringLiteral | request.status_changed |
| frontend/src/lib/admin-format.ts | 4 | site.admin-format | StringLiteral | Request status updated |
| frontend/src/lib/admin-format.ts | 5 | site.admin-format | StringLiteral | admin.user_created |
| frontend/src/lib/admin-format.ts | 5 | site.admin-format | StringLiteral | Admin user added |
| frontend/src/lib/admin-format.ts | 6 | site.admin-format | StringLiteral | content.saved |
| frontend/src/lib/admin-format.ts | 6 | site.admin-format | StringLiteral | Content block saved |
| frontend/src/lib/admin-format.ts | 7 | site.admin-format | StringLiteral | news.saved |
| frontend/src/lib/admin-format.ts | 7 | site.admin-format | StringLiteral | News item saved |
| frontend/src/lib/admin-format.ts | 8 | site.admin-format | StringLiteral | calculator.saved |
| frontend/src/lib/admin-format.ts | 8 | site.admin-format | StringLiteral | Calculation saved |
| frontend/src/lib/admin-format.ts | 11 | site.admin-format | StringLiteral | new |
| frontend/src/lib/admin-format.ts | 11 | site.admin-format | StringLiteral | contacted |
| frontend/src/lib/admin-format.ts | 11 | site.admin-format | StringLiteral | scheduled |
| frontend/src/lib/admin-format.ts | 11 | site.admin-format | StringLiteral | closed |
| frontend/src/lib/admin-format.ts | 11 | site.admin-format | StringLiteral | spam |
| frontend/src/lib/admin-format.ts | 13 | site.admin-format | StringLiteral | Service request |
| frontend/src/lib/admin-format.ts | 14 | site.admin-format | StringLiteral | Investor & partner |
| frontend/src/lib/admin-format.ts | 15 | site.admin-format | StringLiteral | Contact enquiry |
| frontend/src/lib/admin-format.ts | 18 | site.admin-format | StringLiteral | en-IN |
| frontend/src/lib/admin-format.ts | 18 | site.admin-format | StringLiteral | medium |
| frontend/src/lib/admin-format.ts | 18 | site.admin-format | StringLiteral | short |
| frontend/src/lib/admin-format.ts | 23 | site.admin-format | StringLiteral | $1 $2 |
| frontend/src/lib/api.ts | 15 | site.api | StringLiteral | ApiError |
| frontend/src/lib/api.ts | 24 | site.api | StringLiteral | Content-Type |
| frontend/src/lib/api.ts | 24 | site.api | StringLiteral | application/json |
| frontend/src/lib/api.ts | 30 | site.api | TemplateHead | Request failed ( |
| frontend/src/lib/api.ts | 30 | site.api | LastTemplateToken | ) |
| frontend/src/lib/api.ts | 47 | site.api | StringLiteral | POST |
| frontend/src/lib/api.ts | 49 | site.api | StringLiteral | PATCH |
| frontend/src/lib/api.ts | 50 | site.api | StringLiteral | DELETE |
| frontend/src/lib/calculators.ts | 1 | site.calculators | StringLiteral | ../../../backend/src/tools/calculators |
| frontend/src/lib/gsap.ts | 11 | site.gsap | StringLiteral | undefined |
| frontend/src/lib/gsap.ts | 12 | site.gsap | StringLiteral | (prefers-reduced-motion: reduce) |
| frontend/src/lib/news.ts | 4 | site.news | StringLiteral | solar |
| frontend/src/lib/news.ts | 4 | site.news | StringLiteral | Solar |
| frontend/src/lib/news.ts | 4 | site.news | StringLiteral | solar energy India |
| frontend/src/lib/news.ts | 5 | site.news | StringLiteral | wind |
| frontend/src/lib/news.ts | 5 | site.news | StringLiteral | Wind |
| frontend/src/lib/news.ts | 5 | site.news | StringLiteral | wind energy India |
| frontend/src/lib/news.ts | 6 | site.news | StringLiteral | bess |
| frontend/src/lib/news.ts | 6 | site.news | StringLiteral | BESS & Storage |
| frontend/src/lib/news.ts | 6 | site.news | StringLiteral | battery energy storage India |
| frontend/src/lib/news.ts | 7 | site.news | StringLiteral | schemes |
| frontend/src/lib/news.ts | 7 | site.news | StringLiteral | Schemes |
| frontend/src/lib/news.ts | 7 | site.news | StringLiteral | PM Surya Ghar OR PM-KUSUM solar scheme |
| frontend/src/lib/news.ts | 8 | site.news | StringLiteral | electrical |
| frontend/src/lib/news.ts | 8 | site.news | StringLiteral | Electrical |
| frontend/src/lib/news.ts | 8 | site.news | StringLiteral | power distribution transformer India |
| frontend/src/lib/news.ts | 9 | site.news | StringLiteral | lighting |
| frontend/src/lib/news.ts | 9 | site.news | StringLiteral | Lighting |
| frontend/src/lib/news.ts | 9 | site.news | StringLiteral | LED street lighting India |
| frontend/src/lib/news.ts | 15 | site.news | TemplateHead | https://news.google.com/rss/search?q= |
| frontend/src/lib/news.ts | 16 | site.news | LastTemplateToken | when:30d |
| frontend/src/lib/news.ts | 17 | site.news | LastTemplateToken | &hl=en-IN&gl=IN&ceid=IN:en |
| frontend/src/lib/news.ts | 21 | site.news | StringLiteral | - |
| frontend/src/lib/news.ts | 24 | site.news | StringLiteral | - |
| frontend/src/lib/news.ts | 59 | site.news | TemplateHead | solvixNews: |
| frontend/src/lib/news.ts | 65 | site.news | TemplateHead | /api/news?topic= |
| frontend/src/lib/news.ts | 82 | site.news | TemplateHead | https://api.rss2json.com/v1/api.json?rss_url= |
| frontend/src/lib/news.ts | 88 | site.news | StringLiteral | ok |
| frontend/src/lib/news.ts | 103 | site.news | TemplateHead | https://api.allorigins.win/raw?url= |
| frontend/src/lib/news.ts | 104 | site.news | StringLiteral | text/xml |
| frontend/src/lib/news.ts | 105 | site.news | StringLiteral | item |
| frontend/src/lib/news.ts | 106 | site.news | StringLiteral | title |
| frontend/src/lib/news.ts | 107 | site.news | StringLiteral | link |
| frontend/src/lib/news.ts | 108 | site.news | StringLiteral | pubDate |
| frontend/src/lib/news.ts | 122 | site.news | StringLiteral | T |
| frontend/src/lib/news.ts | 124 | site.news | StringLiteral | en-IN |
| frontend/src/lib/news.ts | 124 | site.news | StringLiteral | numeric |
| frontend/src/lib/news.ts | 124 | site.news | StringLiteral | short |
| frontend/src/lib/news.ts | 124 | site.news | StringLiteral | numeric |
| frontend/src/lib/panelDesigner.ts | 1 | site.panelDesigner | StringLiteral | ../../../backend/src/tools/panelDesigner |
| frontend/src/lib/panelJobs.ts | 6 | site.panelJobs | StringLiteral | wall |
| frontend/src/lib/panelJobs.ts | 7 | site.panelJobs | StringLiteral | al |
| frontend/src/lib/panelJobs.ts | 9 | site.panelJobs | StringLiteral | MCB |
| frontend/src/lib/panelJobs.ts | 9 | site.panelJobs | StringLiteral | TPN |
| frontend/src/lib/panelJobs.ts | 10 | site.panelJobs | StringLiteral | MCB |
| frontend/src/lib/panelJobs.ts | 10 | site.panelJobs | StringLiteral | SP |
| frontend/src/lib/panelJobs.ts | 11 | site.panelJobs | StringLiteral | MCCB |
| frontend/src/lib/panelJobs.ts | 11 | site.panelJobs | StringLiteral | TPN |
| frontend/src/main.tsx | 20 | site.main | StringLiteral | root |
| frontend/src/main.tsx | 26 | site.main | StringLiteral | light |
| frontend/src/main.tsx | 26 | site.main | StringLiteral | top-right |
| frontend/src/pages/AccountPage.tsx | 28 | account.page | StringLiteral | en-IN |
| frontend/src/pages/AccountPage.tsx | 29 | account.page | StringLiteral | numeric |
| frontend/src/pages/AccountPage.tsx | 30 | account.page | StringLiteral | short |
| frontend/src/pages/AccountPage.tsx | 31 | account.page | StringLiteral | numeric |
| frontend/src/pages/AccountPage.tsx | 53 | account.page | StringLiteral | newPassword |
| frontend/src/pages/AccountPage.tsx | 56 | account.page | StringLiteral | confirmPassword |
| frontend/src/pages/AccountPage.tsx | 57 | account.page | StringLiteral | New passwords do not match. |
| frontend/src/pages/AccountPage.tsx | 66 | account.page | StringLiteral | /profile |
| frontend/src/pages/AccountPage.tsx | 68 | account.page | StringLiteral | name |
| frontend/src/pages/AccountPage.tsx | 69 | account.page | StringLiteral | email |
| frontend/src/pages/AccountPage.tsx | 70 | account.page | StringLiteral | mobile |
| frontend/src/pages/AccountPage.tsx | 71 | account.page | StringLiteral | currentPassword |
| frontend/src/pages/AccountPage.tsx | 95 | account.page | StringLiteral | Could not save your details. Please try again. |
| frontend/src/pages/AccountPage.tsx | 104 | account.page | StringLiteral | /login?updated=1 |
| frontend/src/pages/AccountPage.tsx | 106 | account.page | StringLiteral | /login |
| frontend/src/pages/AccountPage.tsx | 116 | account.page | StringLiteral | min-h-screen bg-soft text-ink |
| frontend/src/pages/AccountPage.tsx | 117 | account.page | StringLiteral | border-b border-line bg-white |
| frontend/src/pages/AccountPage.tsx | 119 | account.page | StringLiteral | Account |
| frontend/src/pages/AccountPage.tsx | 120 | account.page | StringLiteral | mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8 |
| frontend/src/pages/AccountPage.tsx | 123 | account.page | StringLiteral | / |
| frontend/src/pages/AccountPage.tsx | 124 | account.page | StringLiteral | flex items-center gap-3 font-display text-lg font-bold |
| frontend/src/pages/AccountPage.tsx | 127 | account.page | StringLiteral | /assets/logo.png |
| frontend/src/pages/AccountPage.tsx | 129 | account.page | StringLiteral | h-10 w-10 object-contain |
| frontend/src/pages/AccountPage.tsx | 131 | account.page | JsxText | Solvix |
| frontend/src/pages/AccountPage.tsx | 136 | account.page | StringLiteral | mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12 |
| frontend/src/pages/AccountPage.tsx | 137 | account.page | StringLiteral | ghost |
| frontend/src/pages/AccountPage.tsx | 137 | account.page | StringLiteral | mb-5 -ml-3 |
| frontend/src/pages/AccountPage.tsx | 138 | account.page | StringLiteral | / |
| frontend/src/pages/AccountPage.tsx | 139 | account.page | StringLiteral | size-4 |
| frontend/src/pages/AccountPage.tsx | 139 | account.page | StringLiteral | true |
| frontend/src/pages/AccountPage.tsx | 140 | account.page | JsxText | Back to Solvix |
| frontend/src/pages/AccountPage.tsx | 143 | account.page | StringLiteral | mb-8 flex flex-wrap items-end justify-between gap-4 |
| frontend/src/pages/AccountPage.tsx | 145 | account.page | StringLiteral | font-display text-3xl font-bold sm:text-4xl |
| frontend/src/pages/AccountPage.tsx | 146 | account.page | JsxText | My account |
| frontend/src/pages/AccountPage.tsx | 148 | account.page | StringLiteral | mt-2 text-sub |
| frontend/src/pages/AccountPage.tsx | 149 | account.page | JsxText | Your profile, account security and Solvix trial. |
| frontend/src/pages/AccountPage.tsx | 152 | account.page | StringLiteral | outline |
| frontend/src/pages/AccountPage.tsx | 152 | account.page | StringLiteral | bg-white |
| frontend/src/pages/AccountPage.tsx | 153 | account.page | StringLiteral | /tools |
| frontend/src/pages/AccountPage.tsx | 153 | account.page | JsxText | Open engineering tools |
| frontend/src/pages/AccountPage.tsx | 157 | account.page | StringLiteral | status |
| frontend/src/pages/AccountPage.tsx | 157 | account.page | JsxText | Loading your account… |
| frontend/src/pages/AccountPage.tsx | 160 | account.page | StringLiteral | alert |
| frontend/src/pages/AccountPage.tsx | 160 | account.page | JsxText | Unable to load your account. |
| frontend/src/pages/AccountPage.tsx | 161 | account.page | StringLiteral | mt-3 |
| frontend/src/pages/AccountPage.tsx | 162 | account.page | JsxText | Retry |
| frontend/src/pages/AccountPage.tsx | 168 | account.page | StringLiteral | grid items-start gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] |
| frontend/src/pages/AccountPage.tsx | 169 | account.page | StringLiteral | min-w-0 border-line shadow-none |
| frontend/src/pages/AccountPage.tsx | 170 | account.page | StringLiteral | border-b border-line |
| frontend/src/pages/AccountPage.tsx | 171 | account.page | StringLiteral | font-display text-xl |
| frontend/src/pages/AccountPage.tsx | 172 | account.page | JsxText | Profile details |
| frontend/src/pages/AccountPage.tsx | 175 | account.page | JsxText | Keep your contact details up to date. Confirm changes with ↵                     your current password. |
| frontend/src/pages/AccountPage.tsx | 181 | account.page | TemplateMiddle | : |
| frontend/src/pages/AccountPage.tsx | 181 | account.page | TemplateMiddle | : |
| frontend/src/pages/AccountPage.tsx | 181 | account.page | TemplateMiddle | : |
| frontend/src/pages/AccountPage.tsx | 183 | account.page | StringLiteral | space-y-5 |
| frontend/src/pages/AccountPage.tsx | 186 | account.page | StringLiteral | space-y-5 |
| frontend/src/pages/AccountPage.tsx | 187 | account.page | StringLiteral | space-y-2 |
| frontend/src/pages/AccountPage.tsx | 188 | account.page | StringLiteral | profile-name |
| frontend/src/pages/AccountPage.tsx | 188 | account.page | JsxText | Name |
| frontend/src/pages/AccountPage.tsx | 190 | account.page | StringLiteral | profile-name |
| frontend/src/pages/AccountPage.tsx | 191 | account.page | StringLiteral | name |
| frontend/src/pages/AccountPage.tsx | 192 | account.page | StringLiteral | name |
| frontend/src/pages/AccountPage.tsx | 198 | account.page | StringLiteral | space-y-2 |
| frontend/src/pages/AccountPage.tsx | 199 | account.page | StringLiteral | profile-email |
| frontend/src/pages/AccountPage.tsx | 199 | account.page | JsxText | Email |
| frontend/src/pages/AccountPage.tsx | 201 | account.page | StringLiteral | profile-email |
| frontend/src/pages/AccountPage.tsx | 202 | account.page | StringLiteral | email |
| frontend/src/pages/AccountPage.tsx | 203 | account.page | StringLiteral | email |
| frontend/src/pages/AccountPage.tsx | 204 | account.page | StringLiteral | email |
| frontend/src/pages/AccountPage.tsx | 210 | account.page | StringLiteral | space-y-2 |
| frontend/src/pages/AccountPage.tsx | 211 | account.page | StringLiteral | profile-mobile |
| frontend/src/pages/AccountPage.tsx | 211 | account.page | JsxText | Mobile number |
| frontend/src/pages/AccountPage.tsx | 213 | account.page | StringLiteral | profile-mobile |
| frontend/src/pages/AccountPage.tsx | 214 | account.page | StringLiteral | mobile |
| frontend/src/pages/AccountPage.tsx | 215 | account.page | StringLiteral | tel |
| frontend/src/pages/AccountPage.tsx | 216 | account.page | StringLiteral | tel |
| frontend/src/pages/AccountPage.tsx | 218 | account.page | StringLiteral | +91 98765 43210 |
| frontend/src/pages/AccountPage.tsx | 223 | account.page | StringLiteral | border-t border-line pt-5 |
| frontend/src/pages/AccountPage.tsx | 224 | account.page | StringLiteral | flex items-center gap-2 font-display font-semibold |
| frontend/src/pages/AccountPage.tsx | 226 | account.page | StringLiteral | size-4 text-blue |
| frontend/src/pages/AccountPage.tsx | 227 | account.page | StringLiteral | true |
| frontend/src/pages/AccountPage.tsx | 229 | account.page | JsxText | Account security |
| frontend/src/pages/AccountPage.tsx | 231 | account.page | StringLiteral | mt-2 text-sm text-sub |
| frontend/src/pages/AccountPage.tsx | 232 | account.page | JsxText | Your existing password is never displayed. Leave the ↵                           new password fields blank to keep it. |
| frontend/src/pages/AccountPage.tsx | 236 | account.page | StringLiteral | space-y-2 |
| frontend/src/pages/AccountPage.tsx | 237 | account.page | StringLiteral | profile-password |
| frontend/src/pages/AccountPage.tsx | 237 | account.page | JsxText | New password |
| frontend/src/pages/AccountPage.tsx | 239 | account.page | StringLiteral | profile-password |
| frontend/src/pages/AccountPage.tsx | 240 | account.page | StringLiteral | newPassword |
| frontend/src/pages/AccountPage.tsx | 241 | account.page | StringLiteral | password |
| frontend/src/pages/AccountPage.tsx | 242 | account.page | StringLiteral | new-password |
| frontend/src/pages/AccountPage.tsx | 246 | account.page | StringLiteral | text-xs text-sub |
| frontend/src/pages/AccountPage.tsx | 247 | account.page | JsxText | At least 12 characters. |
| frontend/src/pages/AccountPage.tsx | 250 | account.page | StringLiteral | space-y-2 |
| frontend/src/pages/AccountPage.tsx | 251 | account.page | StringLiteral | profile-confirm |
| frontend/src/pages/AccountPage.tsx | 252 | account.page | JsxText | Confirm new password |
| frontend/src/pages/AccountPage.tsx | 255 | account.page | StringLiteral | profile-confirm |
| frontend/src/pages/AccountPage.tsx | 256 | account.page | StringLiteral | confirmPassword |
| frontend/src/pages/AccountPage.tsx | 257 | account.page | StringLiteral | password |
| frontend/src/pages/AccountPage.tsx | 258 | account.page | StringLiteral | new-password |
| frontend/src/pages/AccountPage.tsx | 262 | account.page | StringLiteral | space-y-2 |
| frontend/src/pages/AccountPage.tsx | 263 | account.page | StringLiteral | profile-current |
| frontend/src/pages/AccountPage.tsx | 264 | account.page | JsxText | Current password |
| frontend/src/pages/AccountPage.tsx | 267 | account.page | StringLiteral | profile-current |
| frontend/src/pages/AccountPage.tsx | 268 | account.page | StringLiteral | currentPassword |
| frontend/src/pages/AccountPage.tsx | 269 | account.page | StringLiteral | password |
| frontend/src/pages/AccountPage.tsx | 270 | account.page | StringLiteral | current-password |
| frontend/src/pages/AccountPage.tsx | 275 | account.page | StringLiteral | text-sm text-sub |
| frontend/src/pages/AccountPage.tsx | 276 | account.page | JsxText | Changing your email or password logs out all devices. ↵                         Log in again with your updated details. |
| frontend/src/pages/AccountPage.tsx | 280 | account.page | StringLiteral | alert |
| frontend/src/pages/AccountPage.tsx | 280 | account.page | StringLiteral | text-sm text-destructive |
| frontend/src/pages/AccountPage.tsx | 285 | account.page | StringLiteral | status |
| frontend/src/pages/AccountPage.tsx | 285 | account.page | StringLiteral | text-sm text-blue |
| frontend/src/pages/AccountPage.tsx | 286 | account.page | JsxText | Your profile has been updated. |
| frontend/src/pages/AccountPage.tsx | 289 | account.page | StringLiteral | submit |
| frontend/src/pages/AccountPage.tsx | 289 | account.page | StringLiteral | w-full sm:w-auto |
| frontend/src/pages/AccountPage.tsx | 290 | account.page | StringLiteral | Saving… |
| frontend/src/pages/AccountPage.tsx | 290 | account.page | StringLiteral | Save changes |
| frontend/src/pages/AccountPage.tsx | 296 | account.page | StringLiteral | grid min-w-0 gap-6 |
| frontend/src/pages/AccountPage.tsx | 297 | account.page | StringLiteral | border-line shadow-none |
| frontend/src/pages/AccountPage.tsx | 299 | account.page | StringLiteral | flex items-center justify-between gap-2 |
| frontend/src/pages/AccountPage.tsx | 300 | account.page | StringLiteral | font-display text-xl |
| frontend/src/pages/AccountPage.tsx | 301 | account.page | JsxText | Your plan |
| frontend/src/pages/AccountPage.tsx | 303 | account.page | StringLiteral | secondary |
| frontend/src/pages/AccountPage.tsx | 304 | account.page | StringLiteral | Trial ended |
| frontend/src/pages/AccountPage.tsx | 304 | account.page | StringLiteral | Free trial |
| frontend/src/pages/AccountPage.tsx | 308 | account.page | JsxText | Shared across your engineering tools. |
| frontend/src/pages/AccountPage.tsx | 311 | account.page | StringLiteral | space-y-5 |
| frontend/src/pages/AccountPage.tsx | 313 | account.page | StringLiteral | font-display text-3xl font-bold |
| frontend/src/pages/AccountPage.tsx | 315 | account.page | StringLiteral | ml-2 text-sm font-normal text-sub |
| frontend/src/pages/AccountPage.tsx | 316 | account.page | JsxText | trial credits left |
| frontend/src/pages/AccountPage.tsx | 319 | account.page | StringLiteral | mt-2 text-sm text-sub |
| frontend/src/pages/AccountPage.tsx | 320 | account.page | JsxText | 5 credits per submitted calculation. |
| frontend/src/pages/AccountPage.tsx | 323 | account.page | StringLiteral | grid gap-4 border-y border-line py-5 text-sm |
| frontend/src/pages/AccountPage.tsx | 324 | account.page | StringLiteral | flex flex-wrap justify-between gap-2 |
| frontend/src/pages/AccountPage.tsx | 325 | account.page | StringLiteral | text-sub |
| frontend/src/pages/AccountPage.tsx | 325 | account.page | JsxText | Account created |
| frontend/src/pages/AccountPage.tsx | 328 | account.page | StringLiteral | flex flex-wrap justify-between gap-2 |
| frontend/src/pages/AccountPage.tsx | 329 | account.page | StringLiteral | text-sub |
| frontend/src/pages/AccountPage.tsx | 329 | account.page | JsxText | Trial ends |
| frontend/src/pages/AccountPage.tsx | 333 | account.page | StringLiteral | On credit exhaustion |
| frontend/src/pages/AccountPage.tsx | 336 | account.page | StringLiteral | flex flex-wrap justify-between gap-2 |
| frontend/src/pages/AccountPage.tsx | 337 | account.page | StringLiteral | text-sub |
| frontend/src/pages/AccountPage.tsx | 337 | account.page | JsxText | Days remaining |
| frontend/src/pages/AccountPage.tsx | 340 | account.page | StringLiteral | 0 — trial ended |
| frontend/src/pages/AccountPage.tsx | 342 | account.page | StringLiteral | No time limit |
| frontend/src/pages/AccountPage.tsx | 343 | account.page | StringLiteral | day |
| frontend/src/pages/AccountPage.tsx | 343 | account.page | StringLiteral | days |
| frontend/src/pages/AccountPage.tsx | 346 | account.page | StringLiteral | flex flex-wrap justify-between gap-2 |
| frontend/src/pages/AccountPage.tsx | 347 | account.page | StringLiteral | text-sub |
| frontend/src/pages/AccountPage.tsx | 347 | account.page | JsxText | Last payment status |
| frontend/src/pages/AccountPage.tsx | 348 | account.page | JsxText | No payments yet |
| frontend/src/pages/AccountPage.tsx | 350 | account.page | StringLiteral | flex flex-wrap justify-between gap-2 |
| frontend/src/pages/AccountPage.tsx | 351 | account.page | StringLiteral | text-sub |
| frontend/src/pages/AccountPage.tsx | 351 | account.page | JsxText | Paid plan days remaining |
| frontend/src/pages/AccountPage.tsx | 352 | account.page | JsxText | No paid plan |
| frontend/src/pages/AccountPage.tsx | 355 | account.page | StringLiteral | text-sm text-sub |
| frontend/src/pages/AccountPage.tsx | 357 | account.page | StringLiteral | Your free trial has ended. |
| frontend/src/pages/AccountPage.tsx | 359 | account.page | StringLiteral | Your trial ends on the date above or when credits run out. |
| frontend/src/pages/AccountPage.tsx | 360 | account.page | StringLiteral | Your trial is credit-limited, with no calendar expiry. |
| frontend/src/pages/AccountPage.tsx | 361 | account.page | JsxText | Paid checkout is not enabled yet. |
| frontend/src/pages/AccountPage.tsx | 363 | account.page | StringLiteral | outline |
| frontend/src/pages/AccountPage.tsx | 363 | account.page | StringLiteral | w-full |
| frontend/src/pages/AccountPage.tsx | 364 | account.page | StringLiteral | /subscription |
| frontend/src/pages/AccountPage.tsx | 364 | account.page | JsxText | View subscription plans |
| frontend/src/pages/ContactPage.tsx | 11 | contact.page | StringLiteral | top |
| frontend/src/pages/ContactPage.tsx | 12 | contact.page | StringLiteral | sr-only |
| frontend/src/pages/ContactPage.tsx | 12 | contact.page | JsxText | Contact Solvix |
| frontend/src/pages/HomePage.tsx | 32 | home.page | StringLiteral | #calculator |
| frontend/src/pages/HomePage.tsx | 32 | home.page | StringLiteral | /tools |
| frontend/src/pages/HomePage.tsx | 33 | home.page | StringLiteral | #contact |
| frontend/src/pages/HomePage.tsx | 33 | home.page | StringLiteral | /contact |
| frontend/src/pages/HomePage.tsx | 34 | home.page | StringLiteral | #panel-designer |
| frontend/src/pages/HomePage.tsx | 34 | home.page | StringLiteral | /tools?tab=panel-designer |
| frontend/src/pages/HomePage.tsx | 40 | home.page | StringLiteral | top |
| frontend/src/pages/LoginPage.tsx | 16 | login.page | StringLiteral | mode |
| frontend/src/pages/LoginPage.tsx | 16 | login.page | StringLiteral | register |
| frontend/src/pages/LoginPage.tsx | 22 | login.page | StringLiteral | email |
| frontend/src/pages/LoginPage.tsx | 22 | login.page | StringLiteral | password |
| frontend/src/pages/LoginPage.tsx | 25 | login.page | StringLiteral | /register |
| frontend/src/pages/LoginPage.tsx | 25 | login.page | StringLiteral | /login |
| frontend/src/pages/LoginPage.tsx | 26 | login.page | StringLiteral | name |
| frontend/src/pages/LoginPage.tsx | 26 | login.page | StringLiteral | mobile |
| frontend/src/pages/LoginPage.tsx | 30 | login.page | StringLiteral | Could not access your account. Please try again. |
| frontend/src/pages/LoginPage.tsx | 33 | login.page | StringLiteral | tool |
| frontend/src/pages/LoginPage.tsx | 33 | login.page | StringLiteral | panel-designer |
| frontend/src/pages/LoginPage.tsx | 33 | login.page | StringLiteral | /tools?tab=panel-designer |
| frontend/src/pages/LoginPage.tsx | 33 | login.page | StringLiteral | /tools |
| frontend/src/pages/LoginPage.tsx | 34 | login.page | StringLiteral | min-h-screen bg-soft px-5 py-8 sm:py-14 |
| frontend/src/pages/LoginPage.tsx | 35 | login.page | StringLiteral | mx-auto max-w-5xl |
| frontend/src/pages/LoginPage.tsx | 36 | login.page | StringLiteral | ghost |
| frontend/src/pages/LoginPage.tsx | 36 | login.page | StringLiteral | / |
| frontend/src/pages/LoginPage.tsx | 36 | login.page | JsxText | Back to Solvix |
| frontend/src/pages/LoginPage.tsx | 37 | login.page | StringLiteral | mt-10 grid items-center gap-10 md:grid-cols-[1fr_1.05fr] |
| frontend/src/pages/LoginPage.tsx | 38 | login.page | StringLiteral | text-ink |
| frontend/src/pages/LoginPage.tsx | 39 | login.page | StringLiteral | /assets/logo.png |
| frontend/src/pages/LoginPage.tsx | 39 | login.page | StringLiteral | Solvix Group |
| frontend/src/pages/LoginPage.tsx | 39 | login.page | StringLiteral | mb-8 h-16 w-auto |
| frontend/src/pages/LoginPage.tsx | 40 | login.page | StringLiteral | max-w-md font-display text-4xl leading-tight font-bold sm:text-5xl |
| frontend/src/pages/LoginPage.tsx | 40 | login.page | JsxText | Plan the plant. |
| frontend/src/pages/LoginPage.tsx | 40 | login.page | JsxText | Price the panel. |
| frontend/src/pages/LoginPage.tsx | 41 | login.page | StringLiteral | mt-5 max-w-md text-lg text-sub |
| frontend/src/pages/LoginPage.tsx | 41 | login.page | JsxText | One account for your Solvix engineering tools. Start with 20 credits and explore your next project. |
| frontend/src/pages/LoginPage.tsx | 42 | login.page | StringLiteral | mt-7 space-y-3 text-sm |
| frontend/src/pages/LoginPage.tsx | 42 | login.page | StringLiteral | Solar, Wind & Storage Calculator |
| frontend/src/pages/LoginPage.tsx | 42 | login.page | StringLiteral | Solvix Panel Designer Basic |
| frontend/src/pages/LoginPage.tsx | 42 | login.page | StringLiteral | 20 credits = 4 submitted calculations |
| frontend/src/pages/LoginPage.tsx | 42 | login.page | StringLiteral | flex items-center gap-3 |
| frontend/src/pages/LoginPage.tsx | 42 | login.page | StringLiteral | size-4 text-blue |
| frontend/src/pages/LoginPage.tsx | 42 | login.page | StringLiteral | true |
| frontend/src/pages/LoginPage.tsx | 44 | login.page | StringLiteral | border-line shadow-none |
| frontend/src/pages/LoginPage.tsx | 46 | login.page | StringLiteral | secondary |
| frontend/src/pages/LoginPage.tsx | 46 | login.page | StringLiteral | mb-3 w-fit |
| frontend/src/pages/LoginPage.tsx | 46 | login.page | JsxText | Free trial |
| frontend/src/pages/LoginPage.tsx | 47 | login.page | StringLiteral | font-display text-2xl text-ink |
| frontend/src/pages/LoginPage.tsx | 47 | login.page | StringLiteral | Create your account |
| frontend/src/pages/LoginPage.tsx | 47 | login.page | StringLiteral | Log in to Solvix |
| frontend/src/pages/LoginPage.tsx | 48 | login.page | StringLiteral | Register with your name, email, mobile number and password. No payment card needed. |
| frontend/src/pages/LoginPage.tsx | 48 | login.page | StringLiteral | Enter your email and password to continue. |
| frontend/src/pages/LoginPage.tsx | 50 | login.page | StringLiteral | space-y-5 |
| frontend/src/pages/LoginPage.tsx | 51 | login.page | StringLiteral | updated |
| frontend/src/pages/LoginPage.tsx | 51 | login.page | StringLiteral | 1 |
| frontend/src/pages/LoginPage.tsx | 51 | login.page | StringLiteral | status |
| frontend/src/pages/LoginPage.tsx | 51 | login.page | StringLiteral | text-sm text-blue |
| frontend/src/pages/LoginPage.tsx | 51 | login.page | JsxText | Account updated. Log in with your updated details. All previous sessions have been signed out. |
| frontend/src/pages/LoginPage.tsx | 52 | login.page | StringLiteral | alert |
| frontend/src/pages/LoginPage.tsx | 52 | login.page | StringLiteral | text-sm text-destructive |
| frontend/src/pages/LoginPage.tsx | 52 | login.page | JsxText | Account service is unavailable. |
| frontend/src/pages/LoginPage.tsx | 52 | login.page | StringLiteral | outline |
| frontend/src/pages/LoginPage.tsx | 52 | login.page | JsxText | Retry |
| frontend/src/pages/LoginPage.tsx | 52 | login.page | StringLiteral | status |
| frontend/src/pages/LoginPage.tsx | 52 | login.page | JsxText | Checking your account… |
| frontend/src/pages/LoginPage.tsx | 53 | login.page | StringLiteral | register |
| frontend/src/pages/LoginPage.tsx | 53 | login.page | StringLiteral | login |
| frontend/src/pages/LoginPage.tsx | 53 | login.page | StringLiteral | space-y-4 |
| frontend/src/pages/LoginPage.tsx | 54 | login.page | StringLiteral | space-y-4 |
| frontend/src/pages/LoginPage.tsx | 55 | login.page | StringLiteral | space-y-2 |
| frontend/src/pages/LoginPage.tsx | 55 | login.page | StringLiteral | account-name |
| frontend/src/pages/LoginPage.tsx | 55 | login.page | JsxText | Name |
| frontend/src/pages/LoginPage.tsx | 55 | login.page | StringLiteral | account-name |
| frontend/src/pages/LoginPage.tsx | 55 | login.page | StringLiteral | name |
| frontend/src/pages/LoginPage.tsx | 55 | login.page | StringLiteral | name |
| frontend/src/pages/LoginPage.tsx | 56 | login.page | StringLiteral | space-y-2 |
| frontend/src/pages/LoginPage.tsx | 56 | login.page | StringLiteral | account-email |
| frontend/src/pages/LoginPage.tsx | 56 | login.page | JsxText | Email |
| frontend/src/pages/LoginPage.tsx | 56 | login.page | StringLiteral | account-email |
| frontend/src/pages/LoginPage.tsx | 56 | login.page | StringLiteral | email |
| frontend/src/pages/LoginPage.tsx | 56 | login.page | StringLiteral | email |
| frontend/src/pages/LoginPage.tsx | 56 | login.page | StringLiteral | email |
| frontend/src/pages/LoginPage.tsx | 57 | login.page | StringLiteral | space-y-2 |
| frontend/src/pages/LoginPage.tsx | 57 | login.page | StringLiteral | account-mobile |
| frontend/src/pages/LoginPage.tsx | 57 | login.page | JsxText | Mobile number |
| frontend/src/pages/LoginPage.tsx | 57 | login.page | StringLiteral | account-mobile |
| frontend/src/pages/LoginPage.tsx | 57 | login.page | StringLiteral | mobile |
| frontend/src/pages/LoginPage.tsx | 57 | login.page | StringLiteral | tel |
| frontend/src/pages/LoginPage.tsx | 57 | login.page | StringLiteral | tel |
| frontend/src/pages/LoginPage.tsx | 57 | login.page | StringLiteral | +91 98765 43210 |
| frontend/src/pages/LoginPage.tsx | 57 | login.page | StringLiteral | text-xs text-sub |
| frontend/src/pages/LoginPage.tsx | 57 | login.page | JsxText | 8–15 digits, including your country code if applicable. |
| frontend/src/pages/LoginPage.tsx | 58 | login.page | StringLiteral | space-y-2 |
| frontend/src/pages/LoginPage.tsx | 58 | login.page | StringLiteral | account-password |
| frontend/src/pages/LoginPage.tsx | 58 | login.page | JsxText | Password |
| frontend/src/pages/LoginPage.tsx | 58 | login.page | StringLiteral | account-password |
| frontend/src/pages/LoginPage.tsx | 58 | login.page | StringLiteral | password |
| frontend/src/pages/LoginPage.tsx | 58 | login.page | StringLiteral | password |
| frontend/src/pages/LoginPage.tsx | 58 | login.page | StringLiteral | new-password |
| frontend/src/pages/LoginPage.tsx | 58 | login.page | StringLiteral | current-password |
| frontend/src/pages/LoginPage.tsx | 58 | login.page | StringLiteral | text-xs text-sub |
| frontend/src/pages/LoginPage.tsx | 58 | login.page | JsxText | Use at least 12 characters. |
| frontend/src/pages/LoginPage.tsx | 59 | login.page | StringLiteral | alert |
| frontend/src/pages/LoginPage.tsx | 59 | login.page | StringLiteral | text-sm text-destructive |
| frontend/src/pages/LoginPage.tsx | 60 | login.page | StringLiteral | submit |
| frontend/src/pages/LoginPage.tsx | 60 | login.page | StringLiteral | h-12 w-full |
| frontend/src/pages/LoginPage.tsx | 60 | login.page | StringLiteral | Please wait… |
| frontend/src/pages/LoginPage.tsx | 60 | login.page | StringLiteral | Register |
| frontend/src/pages/LoginPage.tsx | 60 | login.page | StringLiteral | Log in |
| frontend/src/pages/LoginPage.tsx | 63 | login.page | StringLiteral | text-sm text-sub |
| frontend/src/pages/LoginPage.tsx | 63 | login.page | StringLiteral | Already have an account? |
| frontend/src/pages/LoginPage.tsx | 63 | login.page | StringLiteral | New to Solvix? |
| frontend/src/pages/LoginPage.tsx | 63 | login.page | StringLiteral | button |
| frontend/src/pages/LoginPage.tsx | 63 | login.page | StringLiteral | link |
| frontend/src/pages/LoginPage.tsx | 63 | login.page | StringLiteral | h-auto p-0 |
| frontend/src/pages/LoginPage.tsx | 66 | login.page | StringLiteral | mode |
| frontend/src/pages/LoginPage.tsx | 66 | login.page | StringLiteral | mode |
| frontend/src/pages/LoginPage.tsx | 66 | login.page | StringLiteral | register |
| frontend/src/pages/LoginPage.tsx | 68 | login.page | StringLiteral | Log in |
| frontend/src/pages/LoginPage.tsx | 68 | login.page | StringLiteral | Register |
| frontend/src/pages/LoginPage.tsx | 70 | login.page | StringLiteral | flex gap-2 border-t border-line pt-4 text-sm text-sub |
| frontend/src/pages/LoginPage.tsx | 70 | login.page | StringLiteral | size-5 shrink-0 text-blue |
| frontend/src/pages/LoginPage.tsx | 70 | login.page | StringLiteral | true |
| frontend/src/pages/LoginPage.tsx | 70 | login.page | JsxText | Your password is securely hashed. Logging in again won’t restart your trial. |
| frontend/src/pages/LoginPage.tsx | 72 | login.page | StringLiteral | flex-col items-start gap-2 text-sm text-sub |
| frontend/src/pages/LoginPage.tsx | 72 | login.page | JsxText | Premium: ₹1,299/month or ₹14,999/year. Checkout coming soon. |
| frontend/src/pages/LoginPage.tsx | 72 | login.page | StringLiteral | link |
| frontend/src/pages/LoginPage.tsx | 72 | login.page | StringLiteral | h-auto p-0 |
| frontend/src/pages/LoginPage.tsx | 72 | login.page | StringLiteral | /subscription |
| frontend/src/pages/LoginPage.tsx | 72 | login.page | JsxText | View subscription |
| frontend/src/pages/NotFoundPage.tsx | 6 | notFound.page | StringLiteral | grid min-h-dvh place-items-center bg-soft px-6 text-center |
| frontend/src/pages/NotFoundPage.tsx | 8 | notFound.page | StringLiteral | font-display text-sm font-semibold tracking-[0.16em] text-sub uppercase |
| frontend/src/pages/NotFoundPage.tsx | 9 | notFound.page | JsxText | Error 404 |
| frontend/src/pages/NotFoundPage.tsx | 11 | notFound.page | StringLiteral | mt-4 font-display text-5xl font-light text-ink |
| frontend/src/pages/NotFoundPage.tsx | 12 | notFound.page | JsxText | That page isn&apos;t |
| frontend/src/pages/NotFoundPage.tsx | 12 | notFound.page | StringLiteral | font-bold |
| frontend/src/pages/NotFoundPage.tsx | 12 | notFound.page | JsxText | here. |
| frontend/src/pages/NotFoundPage.tsx | 14 | notFound.page | StringLiteral | mx-auto mt-6 h-[3px] w-14 rounded-sm bg-brand-gradient |
| frontend/src/pages/NotFoundPage.tsx | 15 | notFound.page | StringLiteral | mt-6 text-sub |
| frontend/src/pages/NotFoundPage.tsx | 16 | notFound.page | JsxText | The link may be old, or the page may have moved. |
| frontend/src/pages/NotFoundPage.tsx | 18 | notFound.page | StringLiteral | mt-8 rounded-full px-7 |
| frontend/src/pages/NotFoundPage.tsx | 19 | notFound.page | StringLiteral | / |
| frontend/src/pages/NotFoundPage.tsx | 19 | notFound.page | JsxText | Back to Solvix Group |
| frontend/src/pages/PanelDesignerPage.tsx | 30 | panelDesigner.page | StringLiteral | MCB |
| frontend/src/pages/PanelDesignerPage.tsx | 30 | panelDesigner.page | StringLiteral | MCCB |
| frontend/src/pages/PanelDesignerPage.tsx | 30 | panelDesigner.page | StringLiteral | RCBO |
| frontend/src/pages/PanelDesignerPage.tsx | 30 | panelDesigner.page | StringLiteral | Motor (DOL) |
| frontend/src/pages/PanelDesignerPage.tsx | 30 | panelDesigner.page | StringLiteral | Motor (S/D) |
| frontend/src/pages/PanelDesignerPage.tsx | 30 | panelDesigner.page | StringLiteral | Socket |
| frontend/src/pages/PanelDesignerPage.tsx | 31 | panelDesigner.page | StringLiteral | 1P |
| frontend/src/pages/PanelDesignerPage.tsx | 31 | panelDesigner.page | StringLiteral | 2P |
| frontend/src/pages/PanelDesignerPage.tsx | 31 | panelDesigner.page | StringLiteral | 3P |
| frontend/src/pages/PanelDesignerPage.tsx | 31 | panelDesigner.page | StringLiteral | 4P |
| frontend/src/pages/PanelDesignerPage.tsx | 33 | panelDesigner.page | StringLiteral | SPDB |
| frontend/src/pages/PanelDesignerPage.tsx | 33 | panelDesigner.page | StringLiteral | PDB |
| frontend/src/pages/PanelDesignerPage.tsx | 33 | panelDesigner.page | StringLiteral | MLDB |
| frontend/src/pages/PanelDesignerPage.tsx | 33 | panelDesigner.page | StringLiteral | MCC |
| frontend/src/pages/PanelDesignerPage.tsx | 33 | panelDesigner.page | StringLiteral | PCC |
| frontend/src/pages/PanelDesignerPage.tsx | 33 | panelDesigner.page | StringLiteral | APFC |
| frontend/src/pages/PanelDesignerPage.tsx | 33 | panelDesigner.page | StringLiteral | ACDB |
| frontend/src/pages/PanelDesignerPage.tsx | 33 | panelDesigner.page | StringLiteral | DCDB |
| frontend/src/pages/PanelDesignerPage.tsx | 36 | panelDesigner.page | StringLiteral | ga |
| frontend/src/pages/PanelDesignerPage.tsx | 36 | panelDesigner.page | StringLiteral | GA drawing |
| frontend/src/pages/PanelDesignerPage.tsx | 37 | panelDesigner.page | StringLiteral | sld |
| frontend/src/pages/PanelDesignerPage.tsx | 37 | panelDesigner.page | StringLiteral | SLD |
| frontend/src/pages/PanelDesignerPage.tsx | 38 | panelDesigner.page | StringLiteral | cost |
| frontend/src/pages/PanelDesignerPage.tsx | 38 | panelDesigner.page | StringLiteral | Cost breakup |
| frontend/src/pages/PanelDesignerPage.tsx | 39 | panelDesigner.page | StringLiteral | bal |
| frontend/src/pages/PanelDesignerPage.tsx | 39 | panelDesigner.page | StringLiteral | Phase balance |
| frontend/src/pages/PanelDesignerPage.tsx | 40 | panelDesigner.page | StringLiteral | quote |
| frontend/src/pages/PanelDesignerPage.tsx | 40 | panelDesigner.page | StringLiteral | Quotation PDF |
| frontend/src/pages/PanelDesignerPage.tsx | 41 | panelDesigner.page | StringLiteral | wa |
| frontend/src/pages/PanelDesignerPage.tsx | 41 | panelDesigner.page | StringLiteral | WhatsApp |
| frontend/src/pages/PanelDesignerPage.tsx | 44 | panelDesigner.page | TemplateHead | ₹ |
| frontend/src/pages/PanelDesignerPage.tsx | 44 | panelDesigner.page | StringLiteral | en-IN |
| frontend/src/pages/PanelDesignerPage.tsx | 62 | panelDesigner.page | StringLiteral | flex min-w-0 flex-col gap-1.5 |
| frontend/src/pages/PanelDesignerPage.tsx | 63 | panelDesigner.page | StringLiteral | font-display text-[13px] font-semibold text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 67 | panelDesigner.page | StringLiteral | relative |
| frontend/src/pages/PanelDesignerPage.tsx | 69 | panelDesigner.page | StringLiteral | pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[13px] text-sub not-italic |
| frontend/src/pages/PanelDesignerPage.tsx | 81 | panelDesigner.page | StringLiteral | mt-2 text-[12.5px] text-sub |
| frontend/src/pages/PanelDesignerPage.tsx | 95 | panelDesigner.page | StringLiteral | button |
| frontend/src/pages/PanelDesignerPage.tsx | 96 | panelDesigner.page | StringLiteral | tab |
| frontend/src/pages/PanelDesignerPage.tsx | 100 | panelDesigner.page | StringLiteral | min-h-[38px] cursor-pointer rounded-full border-[1.5px] px-3.5 py-1.5 font-display text-[13px] font-semibold transition-colors |
| frontend/src/pages/PanelDesignerPage.tsx | 102 | panelDesigner.page | StringLiteral | border-ink bg-ink text-white |
| frontend/src/pages/PanelDesignerPage.tsx | 103 | panelDesigner.page | StringLiteral | border-line bg-white text-ink hover:border-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 122 | panelDesigner.page | StringLiteral | button |
| frontend/src/pages/PanelDesignerPage.tsx | 125 | panelDesigner.page | StringLiteral | inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border-[1.5px] px-4 py-2 font-display text-sm font-semibold transition-colors |
| frontend/src/pages/PanelDesignerPage.tsx | 127 | panelDesigner.page | StringLiteral | border-blue bg-blue text-white hover:bg-blue-dark |
| frontend/src/pages/PanelDesignerPage.tsx | 128 | panelDesigner.page | StringLiteral | border-line bg-white text-ink hover:border-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 151 | panelDesigner.page | TemplateHead | 0 0 |
| frontend/src/pages/PanelDesignerPage.tsx | 151 | panelDesigner.page | StringLiteral | img |
| frontend/src/pages/PanelDesignerPage.tsx | 151 | panelDesigner.page | TemplateHead | General arrangement front view, |
| frontend/src/pages/PanelDesignerPage.tsx | 151 | panelDesigner.page | TemplateMiddle | by |
| frontend/src/pages/PanelDesignerPage.tsx | 151 | panelDesigner.page | TemplateMiddle | by |
| frontend/src/pages/PanelDesignerPage.tsx | 151 | panelDesigner.page | LastTemplateToken | millimetres |
| frontend/src/pages/PanelDesignerPage.tsx | 152 | panelDesigner.page | StringLiteral | 0 |
| frontend/src/pages/PanelDesignerPage.tsx | 152 | panelDesigner.page | StringLiteral | 0 |
| frontend/src/pages/PanelDesignerPage.tsx | 152 | panelDesigner.page | StringLiteral | #FFFFFF |
| frontend/src/pages/PanelDesignerPage.tsx | 154 | panelDesigner.page | StringLiteral | #F5F7FA |
| frontend/src/pages/PanelDesignerPage.tsx | 154 | panelDesigner.page | StringLiteral | #0B1F3A |
| frontend/src/pages/PanelDesignerPage.tsx | 154 | panelDesigner.page | StringLiteral | 2 |
| frontend/src/pages/PanelDesignerPage.tsx | 163 | panelDesigner.page | StringLiteral | #FFFFFF |
| frontend/src/pages/PanelDesignerPage.tsx | 164 | panelDesigner.page | StringLiteral | #0B1F3A |
| frontend/src/pages/PanelDesignerPage.tsx | 165 | panelDesigner.page | StringLiteral | 1.2 |
| frontend/src/pages/PanelDesignerPage.tsx | 171 | panelDesigner.page | StringLiteral | 6 |
| frontend/src/pages/PanelDesignerPage.tsx | 172 | panelDesigner.page | StringLiteral | 28 |
| frontend/src/pages/PanelDesignerPage.tsx | 173 | panelDesigner.page | StringLiteral | 3 |
| frontend/src/pages/PanelDesignerPage.tsx | 174 | panelDesigner.page | StringLiteral | #1F6FD1 |
| frontend/src/pages/PanelDesignerPage.tsx | 179 | panelDesigner.page | StringLiteral | 38 |
| frontend/src/pages/PanelDesignerPage.tsx | 179 | panelDesigner.page | StringLiteral | #EEF4FC |
| frontend/src/pages/PanelDesignerPage.tsx | 179 | panelDesigner.page | StringLiteral | #1F6FD1 |
| frontend/src/pages/PanelDesignerPage.tsx | 179 | panelDesigner.page | StringLiteral | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 179 | panelDesigner.page | StringLiteral | 4 3 |
| frontend/src/pages/PanelDesignerPage.tsx | 180 | panelDesigner.page | StringLiteral | middle |
| frontend/src/pages/PanelDesignerPage.tsx | 180 | panelDesigner.page | StringLiteral | 12 |
| frontend/src/pages/PanelDesignerPage.tsx | 180 | panelDesigner.page | StringLiteral | #5B6B82 |
| frontend/src/pages/PanelDesignerPage.tsx | 181 | panelDesigner.page | JsxText | Gland plate |
| frontend/src/pages/PanelDesignerPage.tsx | 184 | panelDesigner.page | StringLiteral | #5B6B82 |
| frontend/src/pages/PanelDesignerPage.tsx | 184 | panelDesigner.page | StringLiteral | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 185 | panelDesigner.page | StringLiteral | middle |
| frontend/src/pages/PanelDesignerPage.tsx | 185 | panelDesigner.page | StringLiteral | 13 |
| frontend/src/pages/PanelDesignerPage.tsx | 185 | panelDesigner.page | StringLiteral | #0B1F3A |
| frontend/src/pages/PanelDesignerPage.tsx | 185 | panelDesigner.page | StringLiteral | 600 |
| frontend/src/pages/PanelDesignerPage.tsx | 186 | panelDesigner.page | JsxText | mm |
| frontend/src/pages/PanelDesignerPage.tsx | 189 | panelDesigner.page | StringLiteral | #5B6B82 |
| frontend/src/pages/PanelDesignerPage.tsx | 189 | panelDesigner.page | StringLiteral | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 193 | panelDesigner.page | StringLiteral | middle |
| frontend/src/pages/PanelDesignerPage.tsx | 194 | panelDesigner.page | StringLiteral | 13 |
| frontend/src/pages/PanelDesignerPage.tsx | 195 | panelDesigner.page | StringLiteral | #0B1F3A |
| frontend/src/pages/PanelDesignerPage.tsx | 196 | panelDesigner.page | StringLiteral | 600 |
| frontend/src/pages/PanelDesignerPage.tsx | 197 | panelDesigner.page | TemplateHead | rotate(-90 |
| frontend/src/pages/PanelDesignerPage.tsx | 197 | panelDesigner.page | LastTemplateToken | ) |
| frontend/src/pages/PanelDesignerPage.tsx | 199 | panelDesigner.page | JsxText | mm |
| frontend/src/pages/PanelDesignerPage.tsx | 202 | panelDesigner.page | StringLiteral | end |
| frontend/src/pages/PanelDesignerPage.tsx | 202 | panelDesigner.page | StringLiteral | 13 |
| frontend/src/pages/PanelDesignerPage.tsx | 202 | panelDesigner.page | StringLiteral | #5B6B82 |
| frontend/src/pages/PanelDesignerPage.tsx | 203 | panelDesigner.page | JsxText | Depth |
| frontend/src/pages/PanelDesignerPage.tsx | 203 | panelDesigner.page | JsxText | mm |
| frontend/src/pages/PanelDesignerPage.tsx | 205 | panelDesigner.page | StringLiteral | 13 |
| frontend/src/pages/PanelDesignerPage.tsx | 205 | panelDesigner.page | StringLiteral | #0B1F3A |
| frontend/src/pages/PanelDesignerPage.tsx | 205 | panelDesigner.page | StringLiteral | 600 |
| frontend/src/pages/PanelDesignerPage.tsx | 206 | panelDesigner.page | JsxText | FRONT VIEW · GA |
| frontend/src/pages/PanelDesignerPage.tsx | 217 | panelDesigner.page | StringLiteral | 0 0 760 420 |
| frontend/src/pages/PanelDesignerPage.tsx | 217 | panelDesigner.page | StringLiteral | img |
| frontend/src/pages/PanelDesignerPage.tsx | 217 | panelDesigner.page | StringLiteral | Single line diagram |
| frontend/src/pages/PanelDesignerPage.tsx | 218 | panelDesigner.page | StringLiteral | 0 |
| frontend/src/pages/PanelDesignerPage.tsx | 218 | panelDesigner.page | StringLiteral | 0 |
| frontend/src/pages/PanelDesignerPage.tsx | 218 | panelDesigner.page | StringLiteral | 760 |
| frontend/src/pages/PanelDesignerPage.tsx | 218 | panelDesigner.page | StringLiteral | 420 |
| frontend/src/pages/PanelDesignerPage.tsx | 218 | panelDesigner.page | StringLiteral | #FFFFFF |
| frontend/src/pages/PanelDesignerPage.tsx | 219 | panelDesigner.page | StringLiteral | 24 |
| frontend/src/pages/PanelDesignerPage.tsx | 219 | panelDesigner.page | StringLiteral | 30 |
| frontend/src/pages/PanelDesignerPage.tsx | 219 | panelDesigner.page | StringLiteral | 13 |
| frontend/src/pages/PanelDesignerPage.tsx | 219 | panelDesigner.page | StringLiteral | #0B1F3A |
| frontend/src/pages/PanelDesignerPage.tsx | 219 | panelDesigner.page | StringLiteral | 600 |
| frontend/src/pages/PanelDesignerPage.tsx | 220 | panelDesigner.page | JsxText | SINGLE LINE DIAGRAM |
| frontend/src/pages/PanelDesignerPage.tsx | 223 | panelDesigner.page | StringLiteral | 380 |
| frontend/src/pages/PanelDesignerPage.tsx | 223 | panelDesigner.page | StringLiteral | 48 |
| frontend/src/pages/PanelDesignerPage.tsx | 223 | panelDesigner.page | StringLiteral | 380 |
| frontend/src/pages/PanelDesignerPage.tsx | 223 | panelDesigner.page | StringLiteral | 96 |
| frontend/src/pages/PanelDesignerPage.tsx | 223 | panelDesigner.page | StringLiteral | #0B1F3A |
| frontend/src/pages/PanelDesignerPage.tsx | 223 | panelDesigner.page | StringLiteral | 2 |
| frontend/src/pages/PanelDesignerPage.tsx | 224 | panelDesigner.page | StringLiteral | 352 |
| frontend/src/pages/PanelDesignerPage.tsx | 224 | panelDesigner.page | StringLiteral | 96 |
| frontend/src/pages/PanelDesignerPage.tsx | 224 | panelDesigner.page | StringLiteral | 56 |
| frontend/src/pages/PanelDesignerPage.tsx | 224 | panelDesigner.page | StringLiteral | 34 |
| frontend/src/pages/PanelDesignerPage.tsx | 224 | panelDesigner.page | StringLiteral | #FFFFFF |
| frontend/src/pages/PanelDesignerPage.tsx | 224 | panelDesigner.page | StringLiteral | #0B1F3A |
| frontend/src/pages/PanelDesignerPage.tsx | 224 | panelDesigner.page | StringLiteral | 2 |
| frontend/src/pages/PanelDesignerPage.tsx | 225 | panelDesigner.page | StringLiteral | 380 |
| frontend/src/pages/PanelDesignerPage.tsx | 225 | panelDesigner.page | StringLiteral | 118 |
| frontend/src/pages/PanelDesignerPage.tsx | 225 | panelDesigner.page | StringLiteral | middle |
| frontend/src/pages/PanelDesignerPage.tsx | 225 | panelDesigner.page | StringLiteral | 12 |
| frontend/src/pages/PanelDesignerPage.tsx | 225 | panelDesigner.page | StringLiteral | #0B1F3A |
| frontend/src/pages/PanelDesignerPage.tsx | 225 | panelDesigner.page | StringLiteral | 600 |
| frontend/src/pages/PanelDesignerPage.tsx | 226 | panelDesigner.page | JsxText | A |
| frontend/src/pages/PanelDesignerPage.tsx | 228 | panelDesigner.page | StringLiteral | 420 |
| frontend/src/pages/PanelDesignerPage.tsx | 228 | panelDesigner.page | StringLiteral | 118 |
| frontend/src/pages/PanelDesignerPage.tsx | 228 | panelDesigner.page | StringLiteral | 12 |
| frontend/src/pages/PanelDesignerPage.tsx | 228 | panelDesigner.page | StringLiteral | #5B6B82 |
| frontend/src/pages/PanelDesignerPage.tsx | 229 | panelDesigner.page | JsxText | Incomer MCCB |
| frontend/src/pages/PanelDesignerPage.tsx | 232 | panelDesigner.page | StringLiteral | 40 |
| frontend/src/pages/PanelDesignerPage.tsx | 232 | panelDesigner.page | StringLiteral | 170 |
| frontend/src/pages/PanelDesignerPage.tsx | 232 | panelDesigner.page | StringLiteral | 720 |
| frontend/src/pages/PanelDesignerPage.tsx | 232 | panelDesigner.page | StringLiteral | 170 |
| frontend/src/pages/PanelDesignerPage.tsx | 232 | panelDesigner.page | StringLiteral | #1F6FD1 |
| frontend/src/pages/PanelDesignerPage.tsx | 232 | panelDesigner.page | StringLiteral | 5 |
| frontend/src/pages/PanelDesignerPage.tsx | 233 | panelDesigner.page | StringLiteral | 380 |
| frontend/src/pages/PanelDesignerPage.tsx | 233 | panelDesigner.page | StringLiteral | 130 |
| frontend/src/pages/PanelDesignerPage.tsx | 233 | panelDesigner.page | StringLiteral | 380 |
| frontend/src/pages/PanelDesignerPage.tsx | 233 | panelDesigner.page | StringLiteral | 170 |
| frontend/src/pages/PanelDesignerPage.tsx | 233 | panelDesigner.page | StringLiteral | #0B1F3A |
| frontend/src/pages/PanelDesignerPage.tsx | 233 | panelDesigner.page | StringLiteral | 2 |
| frontend/src/pages/PanelDesignerPage.tsx | 234 | panelDesigner.page | StringLiteral | 40 |
| frontend/src/pages/PanelDesignerPage.tsx | 234 | panelDesigner.page | StringLiteral | 160 |
| frontend/src/pages/PanelDesignerPage.tsx | 234 | panelDesigner.page | StringLiteral | 12 |
| frontend/src/pages/PanelDesignerPage.tsx | 234 | panelDesigner.page | StringLiteral | #1F6FD1 |
| frontend/src/pages/PanelDesignerPage.tsx | 234 | panelDesigner.page | StringLiteral | 600 |
| frontend/src/pages/PanelDesignerPage.tsx | 235 | panelDesigner.page | JsxText | BUSBAR |
| frontend/src/pages/PanelDesignerPage.tsx | 242 | panelDesigner.page | StringLiteral | 170 |
| frontend/src/pages/PanelDesignerPage.tsx | 242 | panelDesigner.page | StringLiteral | 226 |
| frontend/src/pages/PanelDesignerPage.tsx | 242 | panelDesigner.page | StringLiteral | #0B1F3A |
| frontend/src/pages/PanelDesignerPage.tsx | 242 | panelDesigner.page | StringLiteral | 1.6 |
| frontend/src/pages/PanelDesignerPage.tsx | 243 | panelDesigner.page | StringLiteral | 226 |
| frontend/src/pages/PanelDesignerPage.tsx | 243 | panelDesigner.page | StringLiteral | 44 |
| frontend/src/pages/PanelDesignerPage.tsx | 243 | panelDesigner.page | StringLiteral | 30 |
| frontend/src/pages/PanelDesignerPage.tsx | 243 | panelDesigner.page | StringLiteral | #FFFFFF |
| frontend/src/pages/PanelDesignerPage.tsx | 243 | panelDesigner.page | StringLiteral | #0B1F3A |
| frontend/src/pages/PanelDesignerPage.tsx | 243 | panelDesigner.page | StringLiteral | 1.6 |
| frontend/src/pages/PanelDesignerPage.tsx | 244 | panelDesigner.page | StringLiteral | 246 |
| frontend/src/pages/PanelDesignerPage.tsx | 244 | panelDesigner.page | StringLiteral | middle |
| frontend/src/pages/PanelDesignerPage.tsx | 244 | panelDesigner.page | StringLiteral | 11 |
| frontend/src/pages/PanelDesignerPage.tsx | 244 | panelDesigner.page | StringLiteral | #0B1F3A |
| frontend/src/pages/PanelDesignerPage.tsx | 244 | panelDesigner.page | StringLiteral | 600 |
| frontend/src/pages/PanelDesignerPage.tsx | 245 | panelDesigner.page | JsxText | A |
| frontend/src/pages/PanelDesignerPage.tsx | 247 | panelDesigner.page | StringLiteral | 256 |
| frontend/src/pages/PanelDesignerPage.tsx | 247 | panelDesigner.page | StringLiteral | 300 |
| frontend/src/pages/PanelDesignerPage.tsx | 247 | panelDesigner.page | StringLiteral | #0B1F3A |
| frontend/src/pages/PanelDesignerPage.tsx | 247 | panelDesigner.page | StringLiteral | 1.6 |
| frontend/src/pages/PanelDesignerPage.tsx | 248 | panelDesigner.page | StringLiteral | 308 |
| frontend/src/pages/PanelDesignerPage.tsx | 248 | panelDesigner.page | StringLiteral | 8 |
| frontend/src/pages/PanelDesignerPage.tsx | 248 | panelDesigner.page | StringLiteral | #EEF4FC |
| frontend/src/pages/PanelDesignerPage.tsx | 248 | panelDesigner.page | StringLiteral | #1F6FD1 |
| frontend/src/pages/PanelDesignerPage.tsx | 248 | panelDesigner.page | StringLiteral | 1.6 |
| frontend/src/pages/PanelDesignerPage.tsx | 249 | panelDesigner.page | StringLiteral | 336 |
| frontend/src/pages/PanelDesignerPage.tsx | 249 | panelDesigner.page | StringLiteral | middle |
| frontend/src/pages/PanelDesignerPage.tsx | 249 | panelDesigner.page | StringLiteral | 11 |
| frontend/src/pages/PanelDesignerPage.tsx | 249 | panelDesigner.page | StringLiteral | #5B6B82 |
| frontend/src/pages/PanelDesignerPage.tsx | 252 | panelDesigner.page | StringLiteral | 352 |
| frontend/src/pages/PanelDesignerPage.tsx | 252 | panelDesigner.page | StringLiteral | middle |
| frontend/src/pages/PanelDesignerPage.tsx | 252 | panelDesigner.page | StringLiteral | 11 |
| frontend/src/pages/PanelDesignerPage.tsx | 252 | panelDesigner.page | StringLiteral | #0B1F3A |
| frontend/src/pages/PanelDesignerPage.tsx | 255 | panelDesigner.page | StringLiteral | 368 |
| frontend/src/pages/PanelDesignerPage.tsx | 255 | panelDesigner.page | StringLiteral | middle |
| frontend/src/pages/PanelDesignerPage.tsx | 255 | panelDesigner.page | StringLiteral | 11 |
| frontend/src/pages/PanelDesignerPage.tsx | 255 | panelDesigner.page | StringLiteral | #5B6B82 |
| frontend/src/pages/PanelDesignerPage.tsx | 256 | panelDesigner.page | JsxText | × |
| frontend/src/pages/PanelDesignerPage.tsx | 262 | panelDesigner.page | StringLiteral | 380 |
| frontend/src/pages/PanelDesignerPage.tsx | 262 | panelDesigner.page | StringLiteral | 400 |
| frontend/src/pages/PanelDesignerPage.tsx | 262 | panelDesigner.page | StringLiteral | middle |
| frontend/src/pages/PanelDesignerPage.tsx | 262 | panelDesigner.page | StringLiteral | 12 |
| frontend/src/pages/PanelDesignerPage.tsx | 262 | panelDesigner.page | StringLiteral | #5B6B82 |
| frontend/src/pages/PanelDesignerPage.tsx | 263 | panelDesigner.page | JsxText | + |
| frontend/src/pages/PanelDesignerPage.tsx | 263 | panelDesigner.page | JsxText | more feeder types on sheet 2 |
| frontend/src/pages/PanelDesignerPage.tsx | 274 | panelDesigner.page | StringLiteral | SPDB-1 to 32 |
| frontend/src/pages/PanelDesignerPage.tsx | 276 | panelDesigner.page | StringLiteral | SPDB |
| frontend/src/pages/PanelDesignerPage.tsx | 278 | panelDesigner.page | StringLiteral | al |
| frontend/src/pages/PanelDesignerPage.tsx | 282 | panelDesigner.page | StringLiteral | MCB |
| frontend/src/pages/PanelDesignerPage.tsx | 282 | panelDesigner.page | StringLiteral | 1P |
| frontend/src/pages/PanelDesignerPage.tsx | 283 | panelDesigner.page | StringLiteral | MCB |
| frontend/src/pages/PanelDesignerPage.tsx | 283 | panelDesigner.page | StringLiteral | 2P |
| frontend/src/pages/PanelDesignerPage.tsx | 284 | panelDesigner.page | StringLiteral | MCCB |
| frontend/src/pages/PanelDesignerPage.tsx | 284 | panelDesigner.page | StringLiteral | 4P |
| frontend/src/pages/PanelDesignerPage.tsx | 285 | panelDesigner.page | StringLiteral | Socket |
| frontend/src/pages/PanelDesignerPage.tsx | 285 | panelDesigner.page | StringLiteral | 3P |
| frontend/src/pages/PanelDesignerPage.tsx | 289 | panelDesigner.page | StringLiteral | auto |
| frontend/src/pages/PanelDesignerPage.tsx | 297 | panelDesigner.page | StringLiteral | wall |
| frontend/src/pages/PanelDesignerPage.tsx | 311 | panelDesigner.page | StringLiteral | cust |
| frontend/src/pages/PanelDesignerPage.tsx | 322 | panelDesigner.page | StringLiteral | ABC Industries Pvt Ltd |
| frontend/src/pages/PanelDesignerPage.tsx | 323 | panelDesigner.page | StringLiteral | Purchase Manager |
| frontend/src/pages/PanelDesignerPage.tsx | 324 | panelDesigner.page | StringLiteral | Industrial Area, Bhilai, Chhattisgarh |
| frontend/src/pages/PanelDesignerPage.tsx | 325 | panelDesigner.page | StringLiteral | SVX/Q/2026/014 |
| frontend/src/pages/PanelDesignerPage.tsx | 326 | panelDesigner.page | StringLiteral | 2026-12-01 |
| frontend/src/pages/PanelDesignerPage.tsx | 328 | panelDesigner.page | StringLiteral | 3–4 weeks from PO and drawing approval |
| frontend/src/pages/PanelDesignerPage.tsx | 329 | panelDesigner.page | StringLiteral | 50% advance with PO, balance before dispatch |
| frontend/src/pages/PanelDesignerPage.tsx | 332 | panelDesigner.page | StringLiteral | Transport to site |
| frontend/src/pages/PanelDesignerPage.tsx | 336 | panelDesigner.page | StringLiteral | ga |
| frontend/src/pages/PanelDesignerPage.tsx | 353 | panelDesigner.page | StringLiteral | al |
| frontend/src/pages/PanelDesignerPage.tsx | 354 | panelDesigner.page | StringLiteral | al |
| frontend/src/pages/PanelDesignerPage.tsx | 360 | panelDesigner.page | StringLiteral | floor |
| frontend/src/pages/PanelDesignerPage.tsx | 361 | panelDesigner.page | StringLiteral | us |
| frontend/src/pages/PanelDesignerPage.tsx | 372 | panelDesigner.page | StringLiteral | 1P |
| frontend/src/pages/PanelDesignerPage.tsx | 417 | panelDesigner.page | TemplateHead | * |
| frontend/src/pages/PanelDesignerPage.tsx | 417 | panelDesigner.page | StringLiteral | Your firm |
| frontend/src/pages/PanelDesignerPage.tsx | 417 | panelDesigner.page | TemplateMiddle | * — panel quotation |
| frontend/src/pages/PanelDesignerPage.tsx | 419 | panelDesigner.page | TemplateMiddle | · |
| frontend/src/pages/PanelDesignerPage.tsx | 419 | panelDesigner.page | TemplateMiddle | · Qty |
| frontend/src/pages/PanelDesignerPage.tsx | 419 | panelDesigner.page | TemplateMiddle | Enclosure: |
| frontend/src/pages/PanelDesignerPage.tsx | 421 | panelDesigner.page | TemplateMiddle | × |
| frontend/src/pages/PanelDesignerPage.tsx | 421 | panelDesigner.page | TemplateMiddle | × |
| frontend/src/pages/PanelDesignerPage.tsx | 421 | panelDesigner.page | TemplateMiddle | mm, |
| frontend/src/pages/PanelDesignerPage.tsx | 421 | panelDesigner.page | TemplateMiddle | door |
| frontend/src/pages/PanelDesignerPage.tsx | 421 | panelDesigner.page | StringLiteral | s |
| frontend/src/pages/PanelDesignerPage.tsx | 421 | panelDesigner.page | TemplateMiddle | Incomer: |
| frontend/src/pages/PanelDesignerPage.tsx | 422 | panelDesigner.page | TemplateMiddle | A · |
| frontend/src/pages/PanelDesignerPage.tsx | 422 | panelDesigner.page | TemplateMiddle | outgoing ways ↵ Busbar: |
| frontend/src/pages/PanelDesignerPage.tsx | 423 | panelDesigner.page | StringLiteral | al |
| frontend/src/pages/PanelDesignerPage.tsx | 423 | panelDesigner.page | StringLiteral | Aluminium |
| frontend/src/pages/PanelDesignerPage.tsx | 423 | panelDesigner.page | StringLiteral | Copper |
| frontend/src/pages/PanelDesignerPage.tsx | 423 | panelDesigner.page | TemplateMiddle | Price per panel: |
| frontend/src/pages/PanelDesignerPage.tsx | 425 | panelDesigner.page | TemplateMiddle | + |
| frontend/src/pages/PanelDesignerPage.tsx | 425 | panelDesigner.page | TemplateMiddle | % GST ↵ Order total: |
| frontend/src/pages/PanelDesignerPage.tsx | 426 | panelDesigner.page | TemplateMiddle | incl. GST ↵  ↵ Delivery: |
| frontend/src/pages/PanelDesignerPage.tsx | 428 | panelDesigner.page | TemplateMiddle | Payment: |
| frontend/src/pages/PanelDesignerPage.tsx | 429 | panelDesigner.page | TemplateMiddle | Validity: |
| frontend/src/pages/PanelDesignerPage.tsx | 430 | panelDesigner.page | LastTemplateToken | days |
| frontend/src/pages/PanelDesignerPage.tsx | 433 | panelDesigner.page | StringLiteral | min-h-screen bg-soft |
| frontend/src/pages/PanelDesignerPage.tsx | 435 | panelDesigner.page | StringLiteral | flex flex-wrap items-center gap-3.5 bg-ink px-[max(4vw,16px)] py-3.5 text-white |
| frontend/src/pages/PanelDesignerPage.tsx | 437 | panelDesigner.page | StringLiteral | /assets/logo.png |
| frontend/src/pages/PanelDesignerPage.tsx | 438 | panelDesigner.page | StringLiteral | Solvix Group |
| frontend/src/pages/PanelDesignerPage.tsx | 439 | panelDesigner.page | StringLiteral | size-10 shrink-0 rounded-lg bg-white object-contain p-0.5 |
| frontend/src/pages/PanelDesignerPage.tsx | 441 | panelDesigner.page | StringLiteral | mr-auto |
| frontend/src/pages/PanelDesignerPage.tsx | 442 | panelDesigner.page | StringLiteral | font-display text-[17px] font-bold tracking-[0.08em] |
| frontend/src/pages/PanelDesignerPage.tsx | 443 | panelDesigner.page | JsxText | SOLVIX PANEL DESIGNER |
| frontend/src/pages/PanelDesignerPage.tsx | 445 | panelDesigner.page | StringLiteral | block text-[12.5px] text-[#9FB0C8] |
| frontend/src/pages/PanelDesignerPage.tsx | 446 | panelDesigner.page | JsxText | LT panel sizing, drawings and costing · Electrical Capex |
| frontend/src/pages/PanelDesignerPage.tsx | 449 | panelDesigner.page | StringLiteral | flex flex-wrap items-center gap-2.5 |
| frontend/src/pages/PanelDesignerPage.tsx | 450 | panelDesigner.page | StringLiteral | max-w-[220px] truncate text-[13px] text-[#C9D5E6] |
| frontend/src/pages/PanelDesignerPage.tsx | 451 | panelDesigner.page | JsxText | you@yourfirm.in |
| frontend/src/pages/PanelDesignerPage.tsx | 453 | panelDesigner.page | StringLiteral | rounded-full bg-sun px-2.5 py-1 font-display text-[11.5px] font-bold tracking-[0.04em] text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 454 | panelDesigner.page | JsxText | PRO |
| frontend/src/pages/PanelDesignerPage.tsx | 457 | panelDesigner.page | StringLiteral | button |
| frontend/src/pages/PanelDesignerPage.tsx | 458 | panelDesigner.page | StringLiteral | min-h-9 cursor-pointer rounded-full border-[1.5px] border-white/30 px-3 py-1.5 font-display text-[13px] font-semibold text-white hover:bg-white/10 |
| frontend/src/pages/PanelDesignerPage.tsx | 460 | panelDesigner.page | JsxText | Users |
| frontend/src/pages/PanelDesignerPage.tsx | 463 | panelDesigner.page | StringLiteral | / |
| frontend/src/pages/PanelDesignerPage.tsx | 464 | panelDesigner.page | StringLiteral | inline-flex min-h-9 items-center gap-1.5 rounded-full border-[1.5px] border-white/30 px-3 py-1.5 font-display text-[13px] font-semibold text-white hover:bg-white/10 |
| frontend/src/pages/PanelDesignerPage.tsx | 466 | panelDesigner.page | StringLiteral | size-3.5 |
| frontend/src/pages/PanelDesignerPage.tsx | 466 | panelDesigner.page | StringLiteral | true |
| frontend/src/pages/PanelDesignerPage.tsx | 467 | panelDesigner.page | JsxText | Back to site |
| frontend/src/pages/PanelDesignerPage.tsx | 473 | panelDesigner.page | StringLiteral | mx-auto grid max-w-[1280px] grid-cols-1 items-start gap-5 px-[max(3vw,16px)] pt-5 pb-15 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] |
| frontend/src/pages/PanelDesignerPage.tsx | 475 | panelDesigner.page | StringLiteral | order-2 lg:order-1 |
| frontend/src/pages/PanelDesignerPage.tsx | 476 | panelDesigner.page | StringLiteral | pd-job |
| frontend/src/pages/PanelDesignerPage.tsx | 476 | panelDesigner.page | StringLiteral | Job |
| frontend/src/pages/PanelDesignerPage.tsx | 477 | panelDesigner.page | StringLiteral | grid grid-cols-2 gap-3 sm:grid-cols-3 |
| frontend/src/pages/PanelDesignerPage.tsx | 478 | panelDesigner.page | StringLiteral | pd-name |
| frontend/src/pages/PanelDesignerPage.tsx | 478 | panelDesigner.page | StringLiteral | Panel name |
| frontend/src/pages/PanelDesignerPage.tsx | 478 | panelDesigner.page | StringLiteral | col-span-2 |
| frontend/src/pages/PanelDesignerPage.tsx | 479 | panelDesigner.page | StringLiteral | pd-name |
| frontend/src/pages/PanelDesignerPage.tsx | 481 | panelDesigner.page | StringLiteral | pd-qty |
| frontend/src/pages/PanelDesignerPage.tsx | 481 | panelDesigner.page | StringLiteral | Quantity |
| frontend/src/pages/PanelDesignerPage.tsx | 482 | panelDesigner.page | StringLiteral | pd-qty |
| frontend/src/pages/PanelDesignerPage.tsx | 482 | panelDesigner.page | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 484 | panelDesigner.page | StringLiteral | pd-ptype |
| frontend/src/pages/PanelDesignerPage.tsx | 484 | panelDesigner.page | StringLiteral | Panel type |
| frontend/src/pages/PanelDesignerPage.tsx | 485 | panelDesigner.page | StringLiteral | pd-ptype |
| frontend/src/pages/PanelDesignerPage.tsx | 489 | panelDesigner.page | StringLiteral | pd-div |
| frontend/src/pages/PanelDesignerPage.tsx | 489 | panelDesigner.page | StringLiteral | Diversity |
| frontend/src/pages/PanelDesignerPage.tsx | 490 | panelDesigner.page | StringLiteral | pd-div |
| frontend/src/pages/PanelDesignerPage.tsx | 490 | panelDesigner.page | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 492 | panelDesigner.page | StringLiteral | pd-mat |
| frontend/src/pages/PanelDesignerPage.tsx | 492 | panelDesigner.page | StringLiteral | Busbar |
| frontend/src/pages/PanelDesignerPage.tsx | 493 | panelDesigner.page | StringLiteral | pd-mat |
| frontend/src/pages/PanelDesignerPage.tsx | 494 | panelDesigner.page | StringLiteral | al |
| frontend/src/pages/PanelDesignerPage.tsx | 494 | panelDesigner.page | JsxText | Aluminium 0.8 A/mm² |
| frontend/src/pages/PanelDesignerPage.tsx | 495 | panelDesigner.page | StringLiteral | cu |
| frontend/src/pages/PanelDesignerPage.tsx | 495 | panelDesigner.page | JsxText | Copper 1.6 A/mm² |
| frontend/src/pages/PanelDesignerPage.tsx | 501 | panelDesigner.page | StringLiteral | pd-feeders |
| frontend/src/pages/PanelDesignerPage.tsx | 501 | panelDesigner.page | StringLiteral | Outgoing feeders |
| frontend/src/pages/PanelDesignerPage.tsx | 502 | panelDesigner.page | StringLiteral | mb-1 hidden grid-cols-[1fr_0.8fr_0.9fr_0.6fr_40px] gap-2 font-display text-[11.5px] font-semibold tracking-[0.06em] text-sub uppercase sm:grid |
| frontend/src/pages/PanelDesignerPage.tsx | 503 | panelDesigner.page | JsxText | Type |
| frontend/src/pages/PanelDesignerPage.tsx | 504 | panelDesigner.page | JsxText | Poles |
| frontend/src/pages/PanelDesignerPage.tsx | 505 | panelDesigner.page | JsxText | Rating |
| frontend/src/pages/PanelDesignerPage.tsx | 506 | panelDesigner.page | JsxText | Qty |
| frontend/src/pages/PanelDesignerPage.tsx | 509 | panelDesigner.page | StringLiteral | grid gap-2 |
| frontend/src/pages/PanelDesignerPage.tsx | 513 | panelDesigner.page | StringLiteral | grid grid-cols-[1fr_1fr_40px] items-center gap-2 border-b border-line pb-2 sm:grid-cols-[1fr_0.8fr_0.9fr_0.6fr_40px] sm:border-0 sm:pb-0 |
| frontend/src/pages/PanelDesignerPage.tsx | 516 | panelDesigner.page | StringLiteral | Feeder type |
| frontend/src/pages/PanelDesignerPage.tsx | 524 | panelDesigner.page | StringLiteral | Poles |
| frontend/src/pages/PanelDesignerPage.tsx | 532 | panelDesigner.page | StringLiteral | Rating in amps |
| frontend/src/pages/PanelDesignerPage.tsx | 533 | panelDesigner.page | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 534 | panelDesigner.page | StringLiteral | col-start-1 sm:col-start-auto |
| frontend/src/pages/PanelDesignerPage.tsx | 539 | panelDesigner.page | StringLiteral | Quantity |
| frontend/src/pages/PanelDesignerPage.tsx | 540 | panelDesigner.page | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 546 | panelDesigner.page | StringLiteral | button |
| frontend/src/pages/PanelDesignerPage.tsx | 547 | panelDesigner.page | TemplateHead | Remove |
| frontend/src/pages/PanelDesignerPage.tsx | 547 | panelDesigner.page | LastTemplateToken | feeder |
| frontend/src/pages/PanelDesignerPage.tsx | 549 | panelDesigner.page | StringLiteral | col-start-3 row-start-1 grid h-[42px] w-10 cursor-pointer place-items-center rounded-lg border-[1.5px] border-line bg-white text-sub hover:border-ink hover:text-ink sm:col-start-auto sm:row-start-auto |
| frontend/src/pages/PanelDesignerPage.tsx | 551 | panelDesigner.page | StringLiteral | size-4 |
| frontend/src/pages/PanelDesignerPage.tsx | 551 | panelDesigner.page | StringLiteral | true |
| frontend/src/pages/PanelDesignerPage.tsx | 556 | panelDesigner.page | StringLiteral | mt-3 |
| frontend/src/pages/PanelDesignerPage.tsx | 561 | panelDesigner.page | StringLiteral | MCB |
| frontend/src/pages/PanelDesignerPage.tsx | 561 | panelDesigner.page | StringLiteral | 1P |
| frontend/src/pages/PanelDesignerPage.tsx | 565 | panelDesigner.page | StringLiteral | size-4 |
| frontend/src/pages/PanelDesignerPage.tsx | 565 | panelDesigner.page | StringLiteral | true |
| frontend/src/pages/PanelDesignerPage.tsx | 566 | panelDesigner.page | JsxText | Add feeder |
| frontend/src/pages/PanelDesignerPage.tsx | 569 | panelDesigner.page | JsxText | One row per feeder type. A for breakers, HP for motors. Do not add the incomer here. |
| frontend/src/pages/PanelDesignerPage.tsx | 572 | panelDesigner.page | StringLiteral | pd-enclosure |
| frontend/src/pages/PanelDesignerPage.tsx | 572 | panelDesigner.page | StringLiteral | Enclosure & sheet |
| frontend/src/pages/PanelDesignerPage.tsx | 573 | panelDesigner.page | StringLiteral | mb-3 flex gap-1.5 |
| frontend/src/pages/PanelDesignerPage.tsx | 573 | panelDesigner.page | StringLiteral | group |
| frontend/src/pages/PanelDesignerPage.tsx | 573 | panelDesigner.page | StringLiteral | Size mode |
| frontend/src/pages/PanelDesignerPage.tsx | 574 | panelDesigner.page | StringLiteral | auto |
| frontend/src/pages/PanelDesignerPage.tsx | 574 | panelDesigner.page | StringLiteral | Auto size |
| frontend/src/pages/PanelDesignerPage.tsx | 574 | panelDesigner.page | StringLiteral | man |
| frontend/src/pages/PanelDesignerPage.tsx | 574 | panelDesigner.page | StringLiteral | Manual (from customer GA) |
| frontend/src/pages/PanelDesignerPage.tsx | 577 | panelDesigner.page | StringLiteral | button |
| frontend/src/pages/PanelDesignerPage.tsx | 581 | panelDesigner.page | StringLiteral | flex-1 cursor-pointer rounded-lg border-[1.5px] p-2.5 font-display text-[14.5px] font-semibold transition-colors |
| frontend/src/pages/PanelDesignerPage.tsx | 582 | panelDesigner.page | StringLiteral | border-blue bg-[#EEF4FC] text-blue |
| frontend/src/pages/PanelDesignerPage.tsx | 582 | panelDesigner.page | StringLiteral | border-line bg-white text-ink hover:border-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 589 | panelDesigner.page | StringLiteral | grid grid-cols-2 gap-3 sm:grid-cols-3 |
| frontend/src/pages/PanelDesignerPage.tsx | 590 | panelDesigner.page | StringLiteral | pd-h |
| frontend/src/pages/PanelDesignerPage.tsx | 590 | panelDesigner.page | StringLiteral | Height |
| frontend/src/pages/PanelDesignerPage.tsx | 590 | panelDesigner.page | StringLiteral | mm |
| frontend/src/pages/PanelDesignerPage.tsx | 591 | panelDesigner.page | StringLiteral | pd-h |
| frontend/src/pages/PanelDesignerPage.tsx | 591 | panelDesigner.page | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 593 | panelDesigner.page | StringLiteral | pd-w |
| frontend/src/pages/PanelDesignerPage.tsx | 593 | panelDesigner.page | StringLiteral | Width |
| frontend/src/pages/PanelDesignerPage.tsx | 593 | panelDesigner.page | StringLiteral | mm |
| frontend/src/pages/PanelDesignerPage.tsx | 594 | panelDesigner.page | StringLiteral | pd-w |
| frontend/src/pages/PanelDesignerPage.tsx | 594 | panelDesigner.page | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 596 | panelDesigner.page | StringLiteral | pd-d |
| frontend/src/pages/PanelDesignerPage.tsx | 596 | panelDesigner.page | StringLiteral | Depth |
| frontend/src/pages/PanelDesignerPage.tsx | 596 | panelDesigner.page | StringLiteral | mm |
| frontend/src/pages/PanelDesignerPage.tsx | 597 | panelDesigner.page | StringLiteral | pd-d |
| frontend/src/pages/PanelDesignerPage.tsx | 597 | panelDesigner.page | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 600 | panelDesigner.page | StringLiteral | mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 |
| frontend/src/pages/PanelDesignerPage.tsx | 601 | panelDesigner.page | StringLiteral | pd-tb |
| frontend/src/pages/PanelDesignerPage.tsx | 601 | panelDesigner.page | StringLiteral | Body |
| frontend/src/pages/PanelDesignerPage.tsx | 601 | panelDesigner.page | StringLiteral | mm |
| frontend/src/pages/PanelDesignerPage.tsx | 602 | panelDesigner.page | StringLiteral | pd-tb |
| frontend/src/pages/PanelDesignerPage.tsx | 602 | panelDesigner.page | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 604 | panelDesigner.page | StringLiteral | pd-td |
| frontend/src/pages/PanelDesignerPage.tsx | 604 | panelDesigner.page | StringLiteral | Door |
| frontend/src/pages/PanelDesignerPage.tsx | 604 | panelDesigner.page | StringLiteral | mm |
| frontend/src/pages/PanelDesignerPage.tsx | 605 | panelDesigner.page | StringLiteral | pd-td |
| frontend/src/pages/PanelDesignerPage.tsx | 605 | panelDesigner.page | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 607 | panelDesigner.page | StringLiteral | pd-tm |
| frontend/src/pages/PanelDesignerPage.tsx | 607 | panelDesigner.page | StringLiteral | Mtg plate |
| frontend/src/pages/PanelDesignerPage.tsx | 607 | panelDesigner.page | StringLiteral | mm |
| frontend/src/pages/PanelDesignerPage.tsx | 608 | panelDesigner.page | StringLiteral | pd-tm |
| frontend/src/pages/PanelDesignerPage.tsx | 608 | panelDesigner.page | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 610 | panelDesigner.page | StringLiteral | pd-tg |
| frontend/src/pages/PanelDesignerPage.tsx | 610 | panelDesigner.page | StringLiteral | Gland plate |
| frontend/src/pages/PanelDesignerPage.tsx | 610 | panelDesigner.page | StringLiteral | mm |
| frontend/src/pages/PanelDesignerPage.tsx | 611 | panelDesigner.page | StringLiteral | pd-tg |
| frontend/src/pages/PanelDesignerPage.tsx | 611 | panelDesigner.page | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 614 | panelDesigner.page | StringLiteral | mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 |
| frontend/src/pages/PanelDesignerPage.tsx | 615 | panelDesigner.page | StringLiteral | pd-mount |
| frontend/src/pages/PanelDesignerPage.tsx | 615 | panelDesigner.page | StringLiteral | Mounting |
| frontend/src/pages/PanelDesignerPage.tsx | 616 | panelDesigner.page | StringLiteral | pd-mount |
| frontend/src/pages/PanelDesignerPage.tsx | 617 | panelDesigner.page | StringLiteral | wall |
| frontend/src/pages/PanelDesignerPage.tsx | 617 | panelDesigner.page | JsxText | Wall |
| frontend/src/pages/PanelDesignerPage.tsx | 618 | panelDesigner.page | StringLiteral | floor |
| frontend/src/pages/PanelDesignerPage.tsx | 618 | panelDesigner.page | JsxText | Floor + base channel |
| frontend/src/pages/PanelDesignerPage.tsx | 621 | panelDesigner.page | StringLiteral | pd-doors |
| frontend/src/pages/PanelDesignerPage.tsx | 621 | panelDesigner.page | StringLiteral | Doors |
| frontend/src/pages/PanelDesignerPage.tsx | 622 | panelDesigner.page | StringLiteral | pd-doors |
| frontend/src/pages/PanelDesignerPage.tsx | 626 | panelDesigner.page | StringLiteral | pd-wf |
| frontend/src/pages/PanelDesignerPage.tsx | 626 | panelDesigner.page | StringLiteral | Wastage factor |
| frontend/src/pages/PanelDesignerPage.tsx | 627 | panelDesigner.page | StringLiteral | pd-wf |
| frontend/src/pages/PanelDesignerPage.tsx | 627 | panelDesigner.page | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 632 | panelDesigner.page | StringLiteral | pd-rates |
| frontend/src/pages/PanelDesignerPage.tsx | 632 | panelDesigner.page | StringLiteral | Rates & costing |
| frontend/src/pages/PanelDesignerPage.tsx | 633 | panelDesigner.page | StringLiteral | grid grid-cols-2 gap-3 sm:grid-cols-3 |
| frontend/src/pages/PanelDesignerPage.tsx | 634 | panelDesigner.page | StringLiteral | pd-rfab |
| frontend/src/pages/PanelDesignerPage.tsx | 634 | panelDesigner.page | StringLiteral | Fabrication |
| frontend/src/pages/PanelDesignerPage.tsx | 634 | panelDesigner.page | StringLiteral | ₹/kg |
| frontend/src/pages/PanelDesignerPage.tsx | 635 | panelDesigner.page | StringLiteral | pd-rfab |
| frontend/src/pages/PanelDesignerPage.tsx | 635 | panelDesigner.page | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 637 | panelDesigner.page | StringLiteral | pd-rpc |
| frontend/src/pages/PanelDesignerPage.tsx | 637 | panelDesigner.page | StringLiteral | Powder coating |
| frontend/src/pages/PanelDesignerPage.tsx | 637 | panelDesigner.page | StringLiteral | ₹/m² |
| frontend/src/pages/PanelDesignerPage.tsx | 638 | panelDesigner.page | StringLiteral | pd-rpc |
| frontend/src/pages/PanelDesignerPage.tsx | 638 | panelDesigner.page | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 640 | panelDesigner.page | StringLiteral | pd-rcnc |
| frontend/src/pages/PanelDesignerPage.tsx | 640 | panelDesigner.page | StringLiteral | CNC cutting |
| frontend/src/pages/PanelDesignerPage.tsx | 640 | panelDesigner.page | StringLiteral | ₹/pnl |
| frontend/src/pages/PanelDesignerPage.tsx | 641 | panelDesigner.page | StringLiteral | pd-rcnc |
| frontend/src/pages/PanelDesignerPage.tsx | 641 | panelDesigner.page | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 643 | panelDesigner.page | StringLiteral | pd-rbus |
| frontend/src/pages/PanelDesignerPage.tsx | 643 | panelDesigner.page | StringLiteral | Busbar rate |
| frontend/src/pages/PanelDesignerPage.tsx | 643 | panelDesigner.page | StringLiteral | ₹/kg |
| frontend/src/pages/PanelDesignerPage.tsx | 644 | panelDesigner.page | StringLiteral | pd-rbus |
| frontend/src/pages/PanelDesignerPage.tsx | 644 | panelDesigner.page | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 646 | panelDesigner.page | StringLiteral | pd-rwire |
| frontend/src/pages/PanelDesignerPage.tsx | 646 | panelDesigner.page | StringLiteral | Wire (avg) |
| frontend/src/pages/PanelDesignerPage.tsx | 646 | panelDesigner.page | StringLiteral | ₹/sq·m |
| frontend/src/pages/PanelDesignerPage.tsx | 647 | panelDesigner.page | StringLiteral | pd-rwire |
| frontend/src/pages/PanelDesignerPage.tsx | 647 | panelDesigner.page | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 649 | panelDesigner.page | StringLiteral | pd-rctl |
| frontend/src/pages/PanelDesignerPage.tsx | 649 | panelDesigner.page | StringLiteral | Control wiring |
| frontend/src/pages/PanelDesignerPage.tsx | 649 | panelDesigner.page | StringLiteral | ₹/pnl |
| frontend/src/pages/PanelDesignerPage.tsx | 650 | panelDesigner.page | StringLiteral | pd-rctl |
| frontend/src/pages/PanelDesignerPage.tsx | 650 | panelDesigner.page | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 652 | panelDesigner.page | StringLiteral | pd-racc |
| frontend/src/pages/PanelDesignerPage.tsx | 652 | panelDesigner.page | StringLiteral | Accessories |
| frontend/src/pages/PanelDesignerPage.tsx | 652 | panelDesigner.page | StringLiteral | ₹/pnl |
| frontend/src/pages/PanelDesignerPage.tsx | 653 | panelDesigner.page | StringLiteral | pd-racc |
| frontend/src/pages/PanelDesignerPage.tsx | 653 | panelDesigner.page | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 655 | panelDesigner.page | StringLiteral | pd-rlab |
| frontend/src/pages/PanelDesignerPage.tsx | 655 | panelDesigner.page | StringLiteral | Labour |
| frontend/src/pages/PanelDesignerPage.tsx | 655 | panelDesigner.page | StringLiteral | ₹/pnl |
| frontend/src/pages/PanelDesignerPage.tsx | 656 | panelDesigner.page | StringLiteral | pd-rlab |
| frontend/src/pages/PanelDesignerPage.tsx | 656 | panelDesigner.page | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 658 | panelDesigner.page | StringLiteral | pd-rtest |
| frontend/src/pages/PanelDesignerPage.tsx | 658 | panelDesigner.page | StringLiteral | Testing |
| frontend/src/pages/PanelDesignerPage.tsx | 658 | panelDesigner.page | StringLiteral | ₹/pnl |
| frontend/src/pages/PanelDesignerPage.tsx | 659 | panelDesigner.page | StringLiteral | pd-rtest |
| frontend/src/pages/PanelDesignerPage.tsx | 659 | panelDesigner.page | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 662 | panelDesigner.page | StringLiteral | mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 |
| frontend/src/pages/PanelDesignerPage.tsx | 663 | panelDesigner.page | StringLiteral | pd-swby |
| frontend/src/pages/PanelDesignerPage.tsx | 663 | panelDesigner.page | StringLiteral | Switchgear by |
| frontend/src/pages/PanelDesignerPage.tsx | 664 | panelDesigner.page | StringLiteral | pd-swby |
| frontend/src/pages/PanelDesignerPage.tsx | 665 | panelDesigner.page | StringLiteral | cust |
| frontend/src/pages/PanelDesignerPage.tsx | 665 | panelDesigner.page | JsxText | Customer (excluded) |
| frontend/src/pages/PanelDesignerPage.tsx | 666 | panelDesigner.page | StringLiteral | us |
| frontend/src/pages/PanelDesignerPage.tsx | 666 | panelDesigner.page | JsxText | Our firm |
| frontend/src/pages/PanelDesignerPage.tsx | 669 | panelDesigner.page | StringLiteral | pd-rsw |
| frontend/src/pages/PanelDesignerPage.tsx | 669 | panelDesigner.page | StringLiteral | Switchgear ₹/pnl |
| frontend/src/pages/PanelDesignerPage.tsx | 670 | panelDesigner.page | StringLiteral | pd-rsw |
| frontend/src/pages/PanelDesignerPage.tsx | 670 | panelDesigner.page | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 672 | panelDesigner.page | StringLiteral | pd-swm |
| frontend/src/pages/PanelDesignerPage.tsx | 672 | panelDesigner.page | StringLiteral | Switchgear margin |
| frontend/src/pages/PanelDesignerPage.tsx | 672 | panelDesigner.page | StringLiteral | % |
| frontend/src/pages/PanelDesignerPage.tsx | 673 | panelDesigner.page | StringLiteral | pd-swm |
| frontend/src/pages/PanelDesignerPage.tsx | 673 | panelDesigner.page | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 675 | panelDesigner.page | StringLiteral | pd-prof |
| frontend/src/pages/PanelDesignerPage.tsx | 675 | panelDesigner.page | StringLiteral | Profit (markup) |
| frontend/src/pages/PanelDesignerPage.tsx | 675 | panelDesigner.page | StringLiteral | % |
| frontend/src/pages/PanelDesignerPage.tsx | 676 | panelDesigner.page | StringLiteral | pd-prof |
| frontend/src/pages/PanelDesignerPage.tsx | 676 | panelDesigner.page | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 678 | panelDesigner.page | StringLiteral | pd-gst |
| frontend/src/pages/PanelDesignerPage.tsx | 678 | panelDesigner.page | StringLiteral | GST |
| frontend/src/pages/PanelDesignerPage.tsx | 678 | panelDesigner.page | StringLiteral | % |
| frontend/src/pages/PanelDesignerPage.tsx | 679 | panelDesigner.page | StringLiteral | pd-gst |
| frontend/src/pages/PanelDesignerPage.tsx | 679 | panelDesigner.page | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 682 | panelDesigner.page | JsxText | Demo rates. Replace them with your own supplier invoice rates (excluding GST). |
| frontend/src/pages/PanelDesignerPage.tsx | 685 | panelDesigner.page | StringLiteral | pd-firm |
| frontend/src/pages/PanelDesignerPage.tsx | 685 | panelDesigner.page | StringLiteral | Your firm (printed on the quotation) |
| frontend/src/pages/PanelDesignerPage.tsx | 686 | panelDesigner.page | StringLiteral | mb-3 flex flex-wrap items-center gap-3.5 |
| frontend/src/pages/PanelDesignerPage.tsx | 687 | panelDesigner.page | StringLiteral | grid h-[72px] w-[120px] shrink-0 place-items-center overflow-hidden rounded-[10px] border-[1.5px] border-dashed border-line bg-white text-xs text-[#8A97AA] |
| frontend/src/pages/PanelDesignerPage.tsx | 688 | panelDesigner.page | JsxText | No logo |
| frontend/src/pages/PanelDesignerPage.tsx | 690 | panelDesigner.page | StringLiteral | flex flex-wrap gap-2 |
| frontend/src/pages/PanelDesignerPage.tsx | 691 | panelDesigner.page | JsxText | Upload logo |
| frontend/src/pages/PanelDesignerPage.tsx | 692 | panelDesigner.page | JsxText | Remove |
| frontend/src/pages/PanelDesignerPage.tsx | 694 | panelDesigner.page | StringLiteral | m-0 basis-full text-[12.5px] text-sub |
| frontend/src/pages/PanelDesignerPage.tsx | 695 | panelDesigner.page | JsxText | PNG or JPG. Saved on this device with your login. |
| frontend/src/pages/PanelDesignerPage.tsx | 698 | panelDesigner.page | StringLiteral | grid grid-cols-1 gap-3 sm:grid-cols-2 |
| frontend/src/pages/PanelDesignerPage.tsx | 699 | panelDesigner.page | StringLiteral | pd-fname |
| frontend/src/pages/PanelDesignerPage.tsx | 699 | panelDesigner.page | StringLiteral | Firm name |
| frontend/src/pages/PanelDesignerPage.tsx | 700 | panelDesigner.page | StringLiteral | pd-fname |
| frontend/src/pages/PanelDesignerPage.tsx | 700 | panelDesigner.page | StringLiteral | Your company name |
| frontend/src/pages/PanelDesignerPage.tsx | 702 | panelDesigner.page | StringLiteral | pd-fphone |
| frontend/src/pages/PanelDesignerPage.tsx | 702 | panelDesigner.page | StringLiteral | Phone |
| frontend/src/pages/PanelDesignerPage.tsx | 703 | panelDesigner.page | StringLiteral | pd-fphone |
| frontend/src/pages/PanelDesignerPage.tsx | 703 | panelDesigner.page | StringLiteral | +91 … |
| frontend/src/pages/PanelDesignerPage.tsx | 705 | panelDesigner.page | StringLiteral | pd-femail |
| frontend/src/pages/PanelDesignerPage.tsx | 705 | panelDesigner.page | StringLiteral | Email |
| frontend/src/pages/PanelDesignerPage.tsx | 706 | panelDesigner.page | StringLiteral | pd-femail |
| frontend/src/pages/PanelDesignerPage.tsx | 706 | panelDesigner.page | StringLiteral | email |
| frontend/src/pages/PanelDesignerPage.tsx | 708 | panelDesigner.page | StringLiteral | pd-fgst |
| frontend/src/pages/PanelDesignerPage.tsx | 708 | panelDesigner.page | StringLiteral | GSTIN (optional) |
| frontend/src/pages/PanelDesignerPage.tsx | 709 | panelDesigner.page | StringLiteral | pd-fgst |
| frontend/src/pages/PanelDesignerPage.tsx | 711 | panelDesigner.page | StringLiteral | pd-faddr |
| frontend/src/pages/PanelDesignerPage.tsx | 711 | panelDesigner.page | StringLiteral | Address |
| frontend/src/pages/PanelDesignerPage.tsx | 711 | panelDesigner.page | StringLiteral | sm:col-span-2 |
| frontend/src/pages/PanelDesignerPage.tsx | 712 | panelDesigner.page | StringLiteral | pd-faddr |
| frontend/src/pages/PanelDesignerPage.tsx | 717 | panelDesigner.page | StringLiteral | pd-quote |
| frontend/src/pages/PanelDesignerPage.tsx | 717 | panelDesigner.page | StringLiteral | Customer & quotation |
| frontend/src/pages/PanelDesignerPage.tsx | 718 | panelDesigner.page | StringLiteral | grid grid-cols-1 gap-3 sm:grid-cols-2 |
| frontend/src/pages/PanelDesignerPage.tsx | 719 | panelDesigner.page | StringLiteral | pd-cust |
| frontend/src/pages/PanelDesignerPage.tsx | 719 | panelDesigner.page | StringLiteral | Customer / company |
| frontend/src/pages/PanelDesignerPage.tsx | 720 | panelDesigner.page | StringLiteral | pd-cust |
| frontend/src/pages/PanelDesignerPage.tsx | 722 | panelDesigner.page | StringLiteral | pd-attn |
| frontend/src/pages/PanelDesignerPage.tsx | 722 | panelDesigner.page | StringLiteral | Kind attention |
| frontend/src/pages/PanelDesignerPage.tsx | 723 | panelDesigner.page | StringLiteral | pd-attn |
| frontend/src/pages/PanelDesignerPage.tsx | 725 | panelDesigner.page | StringLiteral | pd-site |
| frontend/src/pages/PanelDesignerPage.tsx | 725 | panelDesigner.page | StringLiteral | Site / address |
| frontend/src/pages/PanelDesignerPage.tsx | 725 | panelDesigner.page | StringLiteral | sm:col-span-2 |
| frontend/src/pages/PanelDesignerPage.tsx | 726 | panelDesigner.page | StringLiteral | pd-site |
| frontend/src/pages/PanelDesignerPage.tsx | 728 | panelDesigner.page | StringLiteral | pd-qno |
| frontend/src/pages/PanelDesignerPage.tsx | 728 | panelDesigner.page | StringLiteral | Quotation no. |
| frontend/src/pages/PanelDesignerPage.tsx | 729 | panelDesigner.page | StringLiteral | pd-qno |
| frontend/src/pages/PanelDesignerPage.tsx | 731 | panelDesigner.page | StringLiteral | pd-qdate |
| frontend/src/pages/PanelDesignerPage.tsx | 731 | panelDesigner.page | StringLiteral | Date |
| frontend/src/pages/PanelDesignerPage.tsx | 732 | panelDesigner.page | StringLiteral | pd-qdate |
| frontend/src/pages/PanelDesignerPage.tsx | 732 | panelDesigner.page | StringLiteral | date |
| frontend/src/pages/PanelDesignerPage.tsx | 734 | panelDesigner.page | StringLiteral | pd-qvalid |
| frontend/src/pages/PanelDesignerPage.tsx | 734 | panelDesigner.page | StringLiteral | Valid for |
| frontend/src/pages/PanelDesignerPage.tsx | 734 | panelDesigner.page | StringLiteral | days |
| frontend/src/pages/PanelDesignerPage.tsx | 735 | panelDesigner.page | StringLiteral | pd-qvalid |
| frontend/src/pages/PanelDesignerPage.tsx | 735 | panelDesigner.page | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 737 | panelDesigner.page | StringLiteral | pd-qdel |
| frontend/src/pages/PanelDesignerPage.tsx | 737 | panelDesigner.page | StringLiteral | Delivery |
| frontend/src/pages/PanelDesignerPage.tsx | 738 | panelDesigner.page | StringLiteral | pd-qdel |
| frontend/src/pages/PanelDesignerPage.tsx | 740 | panelDesigner.page | StringLiteral | pd-qpay |
| frontend/src/pages/PanelDesignerPage.tsx | 740 | panelDesigner.page | StringLiteral | Payment terms |
| frontend/src/pages/PanelDesignerPage.tsx | 740 | panelDesigner.page | StringLiteral | sm:col-span-2 |
| frontend/src/pages/PanelDesignerPage.tsx | 741 | panelDesigner.page | StringLiteral | pd-qpay |
| frontend/src/pages/PanelDesignerPage.tsx | 744 | panelDesigner.page | JsxText | Sample customer filled in. Replace it with your customer's details. |
| frontend/src/pages/PanelDesignerPage.tsx | 746 | panelDesigner.page | StringLiteral | mt-3.5 mb-1.5 font-display text-[13px] font-semibold text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 747 | panelDesigner.page | JsxText | Extra lines (excl. GST, for the whole order) |
| frontend/src/pages/PanelDesignerPage.tsx | 749 | panelDesigner.page | StringLiteral | grid gap-2 |
| frontend/src/pages/PanelDesignerPage.tsx | 751 | panelDesigner.page | StringLiteral | grid grid-cols-[minmax(0,1fr)_120px_40px] gap-2 |
| frontend/src/pages/PanelDesignerPage.tsx | 753 | panelDesigner.page | StringLiteral | Extra line description |
| frontend/src/pages/PanelDesignerPage.tsx | 759 | panelDesigner.page | StringLiteral | Extra line amount |
| frontend/src/pages/PanelDesignerPage.tsx | 760 | panelDesigner.page | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 766 | panelDesigner.page | StringLiteral | button |
| frontend/src/pages/PanelDesignerPage.tsx | 767 | panelDesigner.page | TemplateHead | Remove |
| frontend/src/pages/PanelDesignerPage.tsx | 767 | panelDesigner.page | StringLiteral | extra line |
| frontend/src/pages/PanelDesignerPage.tsx | 769 | panelDesigner.page | StringLiteral | grid h-[42px] w-10 cursor-pointer place-items-center rounded-lg border-[1.5px] border-line bg-white text-sub hover:border-ink hover:text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 771 | panelDesigner.page | StringLiteral | size-4 |
| frontend/src/pages/PanelDesignerPage.tsx | 771 | panelDesigner.page | StringLiteral | true |
| frontend/src/pages/PanelDesignerPage.tsx | 776 | panelDesigner.page | StringLiteral | mt-3 |
| frontend/src/pages/PanelDesignerPage.tsx | 780 | panelDesigner.page | StringLiteral | size-4 |
| frontend/src/pages/PanelDesignerPage.tsx | 780 | panelDesigner.page | StringLiteral | true |
| frontend/src/pages/PanelDesignerPage.tsx | 781 | panelDesigner.page | JsxText | Add line |
| frontend/src/pages/PanelDesignerPage.tsx | 785 | panelDesigner.page | StringLiteral | mt-3.5 mb-1.5 font-display text-[13px] font-semibold text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 786 | panelDesigner.page | JsxText | Annexures in the PDF |
| frontend/src/pages/PanelDesignerPage.tsx | 788 | panelDesigner.page | StringLiteral | flex flex-wrap gap-4 text-sm |
| frontend/src/pages/PanelDesignerPage.tsx | 789 | panelDesigner.page | StringLiteral | ga |
| frontend/src/pages/PanelDesignerPage.tsx | 789 | panelDesigner.page | StringLiteral | GA drawing |
| frontend/src/pages/PanelDesignerPage.tsx | 789 | panelDesigner.page | StringLiteral | sld |
| frontend/src/pages/PanelDesignerPage.tsx | 789 | panelDesigner.page | StringLiteral | SLD |
| frontend/src/pages/PanelDesignerPage.tsx | 789 | panelDesigner.page | StringLiteral | spec |
| frontend/src/pages/PanelDesignerPage.tsx | 789 | panelDesigner.page | StringLiteral | Technical specification |
| frontend/src/pages/PanelDesignerPage.tsx | 790 | panelDesigner.page | StringLiteral | flex min-h-9 cursor-pointer items-center gap-2 |
| frontend/src/pages/PanelDesignerPage.tsx | 792 | panelDesigner.page | StringLiteral | checkbox |
| frontend/src/pages/PanelDesignerPage.tsx | 793 | panelDesigner.page | StringLiteral | size-[18px] accent-blue |
| frontend/src/pages/PanelDesignerPage.tsx | 805 | panelDesigner.page | StringLiteral | order-1 lg:sticky lg:top-3 lg:order-2 |
| frontend/src/pages/PanelDesignerPage.tsx | 807 | panelDesigner.page | StringLiteral | polite |
| frontend/src/pages/PanelDesignerPage.tsx | 808 | panelDesigner.page | StringLiteral | mb-3.5 grid grid-cols-2 gap-3 rounded-xl bg-ink px-5 py-4.5 text-[#C9D5E6] sm:grid-cols-3 |
| frontend/src/pages/PanelDesignerPage.tsx | 811 | panelDesigner.page | StringLiteral | block font-display text-[clamp(19px,2.2vw,26px)] font-bold whitespace-nowrap text-white tabular |
| frontend/src/pages/PanelDesignerPage.tsx | 814 | panelDesigner.page | StringLiteral | text-[12.5px] |
| frontend/src/pages/PanelDesignerPage.tsx | 814 | panelDesigner.page | JsxText | Cost / panel |
| frontend/src/pages/PanelDesignerPage.tsx | 817 | panelDesigner.page | StringLiteral | block font-display text-[clamp(19px,2.2vw,26px)] font-bold whitespace-nowrap text-white tabular |
| frontend/src/pages/PanelDesignerPage.tsx | 820 | panelDesigner.page | StringLiteral | text-[12.5px] |
| frontend/src/pages/PanelDesignerPage.tsx | 820 | panelDesigner.page | JsxText | Price / panel + GST |
| frontend/src/pages/PanelDesignerPage.tsx | 822 | panelDesigner.page | StringLiteral | col-span-2 sm:col-span-1 |
| frontend/src/pages/PanelDesignerPage.tsx | 823 | panelDesigner.page | StringLiteral | block font-display text-[clamp(19px,2.2vw,26px)] font-bold whitespace-nowrap text-amber-ink tabular |
| frontend/src/pages/PanelDesignerPage.tsx | 826 | panelDesigner.page | StringLiteral | text-[12.5px] |
| frontend/src/pages/PanelDesignerPage.tsx | 826 | panelDesigner.page | JsxText | Order total incl. GST |
| frontend/src/pages/PanelDesignerPage.tsx | 830 | panelDesigner.page | StringLiteral | mb-3.5 grid gap-2.5 sm:grid-cols-2 |
| frontend/src/pages/PanelDesignerPage.tsx | 832 | panelDesigner.page | LastTemplateToken | A |
| frontend/src/pages/PanelDesignerPage.tsx | 832 | panelDesigner.page | TemplateHead | Incomer for |
| frontend/src/pages/PanelDesignerPage.tsx | 832 | panelDesigner.page | LastTemplateToken | A design load |
| frontend/src/pages/PanelDesignerPage.tsx | 833 | panelDesigner.page | LastTemplateToken | ways |
| frontend/src/pages/PanelDesignerPage.tsx | 833 | panelDesigner.page | TemplateMiddle | feeder types, |
| frontend/src/pages/PanelDesignerPage.tsx | 833 | panelDesigner.page | LastTemplateToken | A connected |
| frontend/src/pages/PanelDesignerPage.tsx | 834 | panelDesigner.page | LastTemplateToken | kg |
| frontend/src/pages/PanelDesignerPage.tsx | 834 | panelDesigner.page | TemplateHead | CRCA sheet at |
| frontend/src/pages/PanelDesignerPage.tsx | 834 | panelDesigner.page | LastTemplateToken | × wastage |
| frontend/src/pages/PanelDesignerPage.tsx | 835 | panelDesigner.page | LastTemplateToken | kg |
| frontend/src/pages/PanelDesignerPage.tsx | 835 | panelDesigner.page | StringLiteral | al |
| frontend/src/pages/PanelDesignerPage.tsx | 835 | panelDesigner.page | StringLiteral | Aluminium |
| frontend/src/pages/PanelDesignerPage.tsx | 835 | panelDesigner.page | StringLiteral | Copper |
| frontend/src/pages/PanelDesignerPage.tsx | 835 | panelDesigner.page | LastTemplateToken | busbar, 3 runs |
| frontend/src/pages/PanelDesignerPage.tsx | 837 | panelDesigner.page | StringLiteral | rounded-[10px] border border-line border-l-4 border-l-blue bg-white px-3.5 py-3 |
| frontend/src/pages/PanelDesignerPage.tsx | 838 | panelDesigner.page | StringLiteral | font-display text-base font-semibold text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 839 | panelDesigner.page | StringLiteral | mt-1 text-[12.5px] text-sub |
| frontend/src/pages/PanelDesignerPage.tsx | 844 | panelDesigner.page | StringLiteral | rounded-xl border border-line bg-white p-[clamp(16px,2.2vw,22px)] |
| frontend/src/pages/PanelDesignerPage.tsx | 845 | panelDesigner.page | StringLiteral | mb-2.5 flex flex-wrap gap-1.5 |
| frontend/src/pages/PanelDesignerPage.tsx | 845 | panelDesigner.page | StringLiteral | tablist |
| frontend/src/pages/PanelDesignerPage.tsx | 845 | panelDesigner.page | StringLiteral | Panel outputs |
| frontend/src/pages/PanelDesignerPage.tsx | 853 | panelDesigner.page | StringLiteral | ga |
| frontend/src/pages/PanelDesignerPage.tsx | 854 | panelDesigner.page | StringLiteral | rounded-[10px] border border-line bg-white p-2.5 [&_svg]:block [&_svg]:h-auto [&_svg]:w-full |
| frontend/src/pages/PanelDesignerPage.tsx | 859 | panelDesigner.page | StringLiteral | sld |
| frontend/src/pages/PanelDesignerPage.tsx | 860 | panelDesigner.page | StringLiteral | rounded-[10px] border border-line bg-white p-2.5 [&_svg]:block [&_svg]:h-auto [&_svg]:w-full |
| frontend/src/pages/PanelDesignerPage.tsx | 865 | panelDesigner.page | StringLiteral | cost |
| frontend/src/pages/PanelDesignerPage.tsx | 866 | panelDesigner.page | StringLiteral | w-full border-collapse text-sm |
| frontend/src/pages/PanelDesignerPage.tsx | 867 | panelDesigner.page | StringLiteral | sr-only |
| frontend/src/pages/PanelDesignerPage.tsx | 867 | panelDesigner.page | JsxText | Cost breakup per panel |
| frontend/src/pages/PanelDesignerPage.tsx | 870 | panelDesigner.page | StringLiteral | Fabrication |
| frontend/src/pages/PanelDesignerPage.tsx | 871 | panelDesigner.page | StringLiteral | Powder coating |
| frontend/src/pages/PanelDesignerPage.tsx | 872 | panelDesigner.page | StringLiteral | CNC cutting |
| frontend/src/pages/PanelDesignerPage.tsx | 873 | panelDesigner.page | StringLiteral | Busbar |
| frontend/src/pages/PanelDesignerPage.tsx | 874 | panelDesigner.page | StringLiteral | Power & control wire |
| frontend/src/pages/PanelDesignerPage.tsx | 875 | panelDesigner.page | StringLiteral | Accessories |
| frontend/src/pages/PanelDesignerPage.tsx | 876 | panelDesigner.page | StringLiteral | Labour |
| frontend/src/pages/PanelDesignerPage.tsx | 877 | panelDesigner.page | StringLiteral | Testing |
| frontend/src/pages/PanelDesignerPage.tsx | 878 | panelDesigner.page | StringLiteral | Base channel |
| frontend/src/pages/PanelDesignerPage.tsx | 879 | panelDesigner.page | StringLiteral | Switchgear |
| frontend/src/pages/PanelDesignerPage.tsx | 882 | panelDesigner.page | StringLiteral | border-b border-line py-1.5 |
| frontend/src/pages/PanelDesignerPage.tsx | 883 | panelDesigner.page | StringLiteral | border-b border-line py-1.5 text-right font-semibold whitespace-nowrap text-ink tabular |
| frontend/src/pages/PanelDesignerPage.tsx | 889 | panelDesigner.page | StringLiteral | border-b-2 border-ink py-1.5 font-bold text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 889 | panelDesigner.page | JsxText | Cost per panel |
| frontend/src/pages/PanelDesignerPage.tsx | 890 | panelDesigner.page | StringLiteral | border-b-2 border-ink py-1.5 text-right font-bold whitespace-nowrap text-ink tabular |
| frontend/src/pages/PanelDesignerPage.tsx | 895 | panelDesigner.page | StringLiteral | border-b border-line py-1.5 |
| frontend/src/pages/PanelDesignerPage.tsx | 895 | panelDesigner.page | JsxText | Profit |
| frontend/src/pages/PanelDesignerPage.tsx | 895 | panelDesigner.page | JsxText | % |
| frontend/src/pages/PanelDesignerPage.tsx | 896 | panelDesigner.page | StringLiteral | border-b border-line py-1.5 text-right font-semibold whitespace-nowrap text-ink tabular |
| frontend/src/pages/PanelDesignerPage.tsx | 901 | panelDesigner.page | StringLiteral | border-b-2 border-ink py-1.5 font-bold text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 901 | panelDesigner.page | JsxText | Price per panel |
| frontend/src/pages/PanelDesignerPage.tsx | 902 | panelDesigner.page | StringLiteral | border-b-2 border-ink py-1.5 text-right font-bold whitespace-nowrap text-ink tabular |
| frontend/src/pages/PanelDesignerPage.tsx | 910 | panelDesigner.page | StringLiteral | bal |
| frontend/src/pages/PanelDesignerPage.tsx | 911 | panelDesigner.page | StringLiteral | grid gap-2 |
| frontend/src/pages/PanelDesignerPage.tsx | 915 | panelDesigner.page | StringLiteral | grid grid-cols-[28px_minmax(0,1fr)_64px] items-center gap-2 text-[13.5px] |
| frontend/src/pages/PanelDesignerPage.tsx | 916 | panelDesigner.page | StringLiteral | font-display font-semibold text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 916 | panelDesigner.page | StringLiteral | R |
| frontend/src/pages/PanelDesignerPage.tsx | 916 | panelDesigner.page | StringLiteral | Y |
| frontend/src/pages/PanelDesignerPage.tsx | 916 | panelDesigner.page | StringLiteral | B |
| frontend/src/pages/PanelDesignerPage.tsx | 918 | panelDesigner.page | StringLiteral | block h-3.5 rounded-full |
| frontend/src/pages/PanelDesignerPage.tsx | 920 | panelDesigner.page | LastTemplateToken | % |
| frontend/src/pages/PanelDesignerPage.tsx | 921 | panelDesigner.page | StringLiteral | #1F6FD1 |
| frontend/src/pages/PanelDesignerPage.tsx | 921 | panelDesigner.page | StringLiteral | #F2A007 |
| frontend/src/pages/PanelDesignerPage.tsx | 921 | panelDesigner.page | StringLiteral | #0B2447 |
| frontend/src/pages/PanelDesignerPage.tsx | 924 | panelDesigner.page | StringLiteral | text-right font-semibold tabular |
| frontend/src/pages/PanelDesignerPage.tsx | 924 | panelDesigner.page | JsxText | A |
| frontend/src/pages/PanelDesignerPage.tsx | 928 | panelDesigner.page | StringLiteral | mt-2 rounded-md bg-[#FFF6E6] px-2.5 py-1.5 text-[13px] text-[#8A4B00] |
| frontend/src/pages/PanelDesignerPage.tsx | 929 | panelDesigner.page | JsxText | Single-pole feeders are spread R→Y→B in the order they are listed. Reorder rows to ↵                   even out the phases. |
| frontend/src/pages/PanelDesignerPage.tsx | 935 | panelDesigner.page | StringLiteral | quote |
| frontend/src/pages/PanelDesignerPage.tsx | 936 | panelDesigner.page | StringLiteral | rounded-lg border border-line bg-white p-5 text-[12.5px] leading-[1.5] text-body |
| frontend/src/pages/PanelDesignerPage.tsx | 937 | panelDesigner.page | StringLiteral | mb-3 flex items-start gap-3.5 border-b-2 border-ink pb-3 |
| frontend/src/pages/PanelDesignerPage.tsx | 939 | panelDesigner.page | StringLiteral | block font-display text-base font-bold text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 940 | panelDesigner.page | StringLiteral | Your firm name |
| frontend/src/pages/PanelDesignerPage.tsx | 942 | panelDesigner.page | StringLiteral | block text-[11.5px] text-sub |
| frontend/src/pages/PanelDesignerPage.tsx | 942 | panelDesigner.page | StringLiteral | Firm address |
| frontend/src/pages/PanelDesignerPage.tsx | 943 | panelDesigner.page | StringLiteral | block text-[11.5px] text-sub |
| frontend/src/pages/PanelDesignerPage.tsx | 944 | panelDesigner.page | StringLiteral | +91 … |
| frontend/src/pages/PanelDesignerPage.tsx | 944 | panelDesigner.page | JsxText | · |
| frontend/src/pages/PanelDesignerPage.tsx | 944 | panelDesigner.page | StringLiteral | you@yourfirm.in |
| frontend/src/pages/PanelDesignerPage.tsx | 947 | panelDesigner.page | StringLiteral | ml-auto text-right |
| frontend/src/pages/PanelDesignerPage.tsx | 948 | panelDesigner.page | StringLiteral | font-display text-lg tracking-[0.08em] text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 948 | panelDesigner.page | JsxText | QUOTATION |
| frontend/src/pages/PanelDesignerPage.tsx | 949 | panelDesigner.page | StringLiteral | block text-[11.5px] text-sub |
| frontend/src/pages/PanelDesignerPage.tsx | 950 | panelDesigner.page | StringLiteral | block text-[11.5px] text-sub |
| frontend/src/pages/PanelDesignerPage.tsx | 953 | panelDesigner.page | StringLiteral | m-0 |
| frontend/src/pages/PanelDesignerPage.tsx | 954 | panelDesigner.page | JsxText | To: |
| frontend/src/pages/PanelDesignerPage.tsx | 954 | panelDesigner.page | StringLiteral | text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 956 | panelDesigner.page | JsxText | Kind attention: |
| frontend/src/pages/PanelDesignerPage.tsx | 960 | panelDesigner.page | StringLiteral | my-2.5 w-full border-collapse |
| frontend/src/pages/PanelDesignerPage.tsx | 963 | panelDesigner.page | StringLiteral | bg-ink p-2 text-left font-display text-[11px] font-semibold text-white |
| frontend/src/pages/PanelDesignerPage.tsx | 963 | panelDesigner.page | JsxText | Description |
| frontend/src/pages/PanelDesignerPage.tsx | 964 | panelDesigner.page | StringLiteral | bg-ink p-2 text-right font-display text-[11px] font-semibold text-white |
| frontend/src/pages/PanelDesignerPage.tsx | 964 | panelDesigner.page | JsxText | Qty |
| frontend/src/pages/PanelDesignerPage.tsx | 965 | panelDesigner.page | StringLiteral | bg-ink p-2 text-right font-display text-[11px] font-semibold text-white |
| frontend/src/pages/PanelDesignerPage.tsx | 965 | panelDesigner.page | JsxText | Rate |
| frontend/src/pages/PanelDesignerPage.tsx | 966 | panelDesigner.page | StringLiteral | bg-ink p-2 text-right font-display text-[11px] font-semibold text-white |
| frontend/src/pages/PanelDesignerPage.tsx | 966 | panelDesigner.page | JsxText | Amount |
| frontend/src/pages/PanelDesignerPage.tsx | 971 | panelDesigner.page | StringLiteral | border-b border-line p-2 align-top |
| frontend/src/pages/PanelDesignerPage.tsx | 972 | panelDesigner.page | StringLiteral | text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 972 | panelDesigner.page | JsxText | — |
| frontend/src/pages/PanelDesignerPage.tsx | 974 | panelDesigner.page | JsxText | × |
| frontend/src/pages/PanelDesignerPage.tsx | 974 | panelDesigner.page | JsxText | × |
| frontend/src/pages/PanelDesignerPage.tsx | 974 | panelDesigner.page | JsxText | mm, |
| frontend/src/pages/PanelDesignerPage.tsx | 974 | panelDesigner.page | JsxText | door |
| frontend/src/pages/PanelDesignerPage.tsx | 974 | panelDesigner.page | StringLiteral | s |
| frontend/src/pages/PanelDesignerPage.tsx | 974 | panelDesigner.page | JsxText | , |
| frontend/src/pages/PanelDesignerPage.tsx | 974 | panelDesigner.page | StringLiteral | floor |
| frontend/src/pages/PanelDesignerPage.tsx | 974 | panelDesigner.page | StringLiteral | floor mounted |
| frontend/src/pages/PanelDesignerPage.tsx | 974 | panelDesigner.page | StringLiteral | wall mounted |
| frontend/src/pages/PanelDesignerPage.tsx | 976 | panelDesigner.page | JsxText | A incomer, |
| frontend/src/pages/PanelDesignerPage.tsx | 976 | panelDesigner.page | JsxText | outgoing ways, |
| frontend/src/pages/PanelDesignerPage.tsx | 977 | panelDesigner.page | StringLiteral | al |
| frontend/src/pages/PanelDesignerPage.tsx | 977 | panelDesigner.page | StringLiteral | aluminium |
| frontend/src/pages/PanelDesignerPage.tsx | 977 | panelDesigner.page | StringLiteral | copper |
| frontend/src/pages/PanelDesignerPage.tsx | 977 | panelDesigner.page | JsxText | busbar |
| frontend/src/pages/PanelDesignerPage.tsx | 979 | panelDesigner.page | StringLiteral | border-b border-line p-2 text-right tabular |
| frontend/src/pages/PanelDesignerPage.tsx | 980 | panelDesigner.page | StringLiteral | border-b border-line p-2 text-right tabular |
| frontend/src/pages/PanelDesignerPage.tsx | 981 | panelDesigner.page | StringLiteral | border-b border-line p-2 text-right tabular |
| frontend/src/pages/PanelDesignerPage.tsx | 985 | panelDesigner.page | StringLiteral | border-b border-line p-2 align-top |
| frontend/src/pages/PanelDesignerPage.tsx | 985 | panelDesigner.page | StringLiteral | Extra line |
| frontend/src/pages/PanelDesignerPage.tsx | 986 | panelDesigner.page | StringLiteral | border-b border-line p-2 text-right tabular |
| frontend/src/pages/PanelDesignerPage.tsx | 986 | panelDesigner.page | JsxText | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 987 | panelDesigner.page | StringLiteral | border-b border-line p-2 text-right tabular |
| frontend/src/pages/PanelDesignerPage.tsx | 988 | panelDesigner.page | StringLiteral | border-b border-line p-2 text-right tabular |
| frontend/src/pages/PanelDesignerPage.tsx | 992 | panelDesigner.page | StringLiteral | bg-[#EEF4FC] p-2 font-bold text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 993 | panelDesigner.page | JsxText | Total incl. |
| frontend/src/pages/PanelDesignerPage.tsx | 993 | panelDesigner.page | JsxText | % GST |
| frontend/src/pages/PanelDesignerPage.tsx | 995 | panelDesigner.page | StringLiteral | bg-[#EEF4FC] p-2 text-right font-bold text-ink tabular |
| frontend/src/pages/PanelDesignerPage.tsx | 1001 | panelDesigner.page | StringLiteral | mt-3 mb-1 font-display text-[12.5px] font-semibold text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 1001 | panelDesigner.page | JsxText | Terms |
| frontend/src/pages/PanelDesignerPage.tsx | 1002 | panelDesigner.page | StringLiteral | m-0 list-disc pl-4.5 |
| frontend/src/pages/PanelDesignerPage.tsx | 1003 | panelDesigner.page | JsxText | Delivery: |
| frontend/src/pages/PanelDesignerPage.tsx | 1004 | panelDesigner.page | JsxText | Payment: |
| frontend/src/pages/PanelDesignerPage.tsx | 1005 | panelDesigner.page | JsxText | Offer valid for |
| frontend/src/pages/PanelDesignerPage.tsx | 1005 | panelDesigner.page | JsxText | days from the date above. |
| frontend/src/pages/PanelDesignerPage.tsx | 1007 | panelDesigner.page | JsxText | Switchgear |
| frontend/src/pages/PanelDesignerPage.tsx | 1007 | panelDesigner.page | StringLiteral | cust |
| frontend/src/pages/PanelDesignerPage.tsx | 1007 | panelDesigner.page | StringLiteral | in customer scope |
| frontend/src/pages/PanelDesignerPage.tsx | 1007 | panelDesigner.page | StringLiteral | included in our scope |
| frontend/src/pages/PanelDesignerPage.tsx | 1007 | panelDesigner.page | JsxText | . |
| frontend/src/pages/PanelDesignerPage.tsx | 1010 | panelDesigner.page | StringLiteral | mt-3 mb-1 font-display text-[12.5px] font-semibold text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 1010 | panelDesigner.page | JsxText | Annexures |
| frontend/src/pages/PanelDesignerPage.tsx | 1011 | panelDesigner.page | StringLiteral | m-0 list-disc pl-4.5 |
| frontend/src/pages/PanelDesignerPage.tsx | 1012 | panelDesigner.page | JsxText | GA drawing |
| frontend/src/pages/PanelDesignerPage.tsx | 1013 | panelDesigner.page | JsxText | Single line diagram |
| frontend/src/pages/PanelDesignerPage.tsx | 1014 | panelDesigner.page | JsxText | Technical specification |
| frontend/src/pages/PanelDesignerPage.tsx | 1015 | panelDesigner.page | JsxText | None selected |
| frontend/src/pages/PanelDesignerPage.tsx | 1017 | panelDesigner.page | StringLiteral | mt-5 text-right |
| frontend/src/pages/PanelDesignerPage.tsx | 1018 | panelDesigner.page | StringLiteral | text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 1018 | panelDesigner.page | JsxText | For |
| frontend/src/pages/PanelDesignerPage.tsx | 1018 | panelDesigner.page | StringLiteral | your firm |
| frontend/src/pages/PanelDesignerPage.tsx | 1020 | panelDesigner.page | JsxText | Authorised signatory |
| frontend/src/pages/PanelDesignerPage.tsx | 1025 | panelDesigner.page | StringLiteral | wa |
| frontend/src/pages/PanelDesignerPage.tsx | 1029 | panelDesigner.page | StringLiteral | WhatsApp summary |
| frontend/src/pages/PanelDesignerPage.tsx | 1031 | panelDesigner.page | StringLiteral | min-h-[220px] w-full rounded-lg border-[1.5px] border-line bg-soft px-3 py-2.5 font-mono text-[13.5px] leading-[1.5] font-medium text-body |
| frontend/src/pages/PanelDesignerPage.tsx | 1033 | panelDesigner.page | StringLiteral | mt-2.5 flex flex-wrap gap-2.5 |
| frontend/src/pages/PanelDesignerPage.tsx | 1034 | panelDesigner.page | JsxText | Copy message |
| frontend/src/pages/PanelDesignerPage.tsx | 1035 | panelDesigner.page | JsxText | Open WhatsApp |
| frontend/src/pages/PanelDesignerPage.tsx | 1041 | panelDesigner.page | StringLiteral | mt-1.5 text-center text-[12.5px] text-sub |
| frontend/src/pages/PanelDesignerPage.tsx | 1042 | panelDesigner.page | JsxText | Example SPDB loaded. Sizes and ratings are estimates; check against your chosen make ↵             before cutting sheet. |
| frontend/src/pages/SubscriptionPage.tsx | 12 | subscription.page | StringLiteral | min-h-screen bg-soft px-5 py-10 |
| frontend/src/pages/SubscriptionPage.tsx | 12 | subscription.page | StringLiteral | mx-auto max-w-6xl |
| frontend/src/pages/SubscriptionPage.tsx | 13 | subscription.page | StringLiteral | flex items-center justify-between gap-3 |
| frontend/src/pages/SubscriptionPage.tsx | 13 | subscription.page | StringLiteral | ghost |
| frontend/src/pages/SubscriptionPage.tsx | 13 | subscription.page | StringLiteral | / |
| frontend/src/pages/SubscriptionPage.tsx | 13 | subscription.page | JsxText | Back to Solvix |
| frontend/src/pages/SubscriptionPage.tsx | 14 | subscription.page | StringLiteral | mt-8 font-display text-4xl font-bold text-ink |
| frontend/src/pages/SubscriptionPage.tsx | 14 | subscription.page | JsxText | Your Solvix plan |
| frontend/src/pages/SubscriptionPage.tsx | 15 | subscription.page | StringLiteral | status |
| frontend/src/pages/SubscriptionPage.tsx | 15 | subscription.page | StringLiteral | mt-5 |
| frontend/src/pages/SubscriptionPage.tsx | 15 | subscription.page | JsxText | Loading your plan… |
| frontend/src/pages/SubscriptionPage.tsx | 15 | subscription.page | StringLiteral | mt-5 |
| frontend/src/pages/SubscriptionPage.tsx | 15 | subscription.page | StringLiteral | alert |
| frontend/src/pages/SubscriptionPage.tsx | 15 | subscription.page | JsxText | Unable to load your plan. |
| frontend/src/pages/SubscriptionPage.tsx | 15 | subscription.page | JsxText | Retry |
| frontend/src/pages/SubscriptionPage.tsx | 16 | subscription.page | StringLiteral | mt-3 break-all text-sub |
| frontend/src/pages/SubscriptionPage.tsx | 16 | subscription.page | StringLiteral | Register to start your free trial. No card required. |
| frontend/src/pages/SubscriptionPage.tsx | 17 | subscription.page | StringLiteral | status |
| frontend/src/pages/SubscriptionPage.tsx | 17 | subscription.page | StringLiteral | mt-5 rounded-lg border border-amber-300 bg-amber-50 p-4 text-ink |
| frontend/src/pages/SubscriptionPage.tsx | 17 | subscription.page | StringLiteral | Your free trial credits have ended. |
| frontend/src/pages/SubscriptionPage.tsx | 17 | subscription.page | StringLiteral | Your free trial has ended. |
| frontend/src/pages/SubscriptionPage.tsx | 17 | subscription.page | JsxText | Subscribe to get Premium. |
| frontend/src/pages/SubscriptionPage.tsx | 18 | subscription.page | StringLiteral | mt-6 mb-8 border-line shadow-none |
| frontend/src/pages/SubscriptionPage.tsx | 18 | subscription.page | StringLiteral | flex flex-wrap items-center justify-between gap-4 |
| frontend/src/pages/SubscriptionPage.tsx | 18 | subscription.page | StringLiteral | font-display text-lg font-semibold text-ink |
| frontend/src/pages/SubscriptionPage.tsx | 18 | subscription.page | LastTemplateToken | free trial credits left |
| frontend/src/pages/SubscriptionPage.tsx | 18 | subscription.page | StringLiteral | Start with 20 free credits |
| frontend/src/pages/SubscriptionPage.tsx | 18 | subscription.page | StringLiteral | mt-1 text-sm text-sub |
| frontend/src/pages/SubscriptionPage.tsx | 18 | subscription.page | JsxText | 5 credits per submitted calculation, shared across both tools. |
| frontend/src/pages/SubscriptionPage.tsx | 18 | subscription.page | StringLiteral | mt-1 text-sm text-sub |
| frontend/src/pages/SubscriptionPage.tsx | 18 | subscription.page | JsxText | Trial ends |
| frontend/src/pages/SubscriptionPage.tsx | 18 | subscription.page | StringLiteral | en-IN |
| frontend/src/pages/SubscriptionPage.tsx | 18 | subscription.page | JsxText | . |
| frontend/src/pages/SubscriptionPage.tsx | 18 | subscription.page | StringLiteral | outline |
| frontend/src/pages/SubscriptionPage.tsx | 18 | subscription.page | StringLiteral | /tools |
| frontend/src/pages/SubscriptionPage.tsx | 18 | subscription.page | StringLiteral | /login |
| frontend/src/pages/SubscriptionPage.tsx | 18 | subscription.page | StringLiteral | Open tools |
| frontend/src/pages/SubscriptionPage.tsx | 18 | subscription.page | StringLiteral | Start free trial |
| frontend/src/pages/SubscriptionPage.tsx | 20 | subscription.page | StringLiteral | ghost |
| frontend/src/pages/SubscriptionPage.tsx | 20 | subscription.page | StringLiteral | mt-6 |
| frontend/src/pages/SubscriptionPage.tsx | 20 | subscription.page | StringLiteral | Signing out… |
| frontend/src/pages/SubscriptionPage.tsx | 20 | subscription.page | StringLiteral | Sign out |
| frontend/src/pages/SubscriptionPage.tsx | 21 | subscription.page | StringLiteral | alert |
| frontend/src/pages/SubscriptionPage.tsx | 21 | subscription.page | StringLiteral | mt-3 text-destructive |
| frontend/src/pages/SubscriptionPage.tsx | 21 | subscription.page | JsxText | Could not sign out. Please try again. |
| frontend/src/pages/ToolsPage.tsx | 13 | tools.page | StringLiteral | @/components/sections/CalculatorSection |
| frontend/src/pages/ToolsPage.tsx | 14 | tools.page | StringLiteral | @/components/sections/PanelDesignerSection |
| frontend/src/pages/ToolsPage.tsx | 20 | tools.page | StringLiteral | tab |
| frontend/src/pages/ToolsPage.tsx | 20 | tools.page | StringLiteral | panel-designer |
| frontend/src/pages/ToolsPage.tsx | 20 | tools.page | StringLiteral | panel-designer |
| frontend/src/pages/ToolsPage.tsx | 20 | tools.page | StringLiteral | calculator |
| frontend/src/pages/ToolsPage.tsx | 22 | tools.page | StringLiteral | panel-designer |
| frontend/src/pages/ToolsPage.tsx | 22 | tools.page | StringLiteral | /login?tool=panel-designer |
| frontend/src/pages/ToolsPage.tsx | 22 | tools.page | StringLiteral | /login |
| frontend/src/pages/ToolsPage.tsx | 25 | tools.page | StringLiteral | min-h-screen bg-soft px-4 py-6 sm:px-8 sm:py-10 |
| frontend/src/pages/ToolsPage.tsx | 26 | tools.page | StringLiteral | mx-auto max-w-7xl |
| frontend/src/pages/ToolsPage.tsx | 27 | tools.page | StringLiteral | mb-7 border-b border-line pb-5 |
| frontend/src/pages/ToolsPage.tsx | 28 | tools.page | StringLiteral | Workspace |
| frontend/src/pages/ToolsPage.tsx | 28 | tools.page | StringLiteral | flex items-center justify-between gap-3 |
| frontend/src/pages/ToolsPage.tsx | 29 | tools.page | StringLiteral | outline |
| frontend/src/pages/ToolsPage.tsx | 29 | tools.page | StringLiteral | gap-2 bg-white |
| frontend/src/pages/ToolsPage.tsx | 29 | tools.page | StringLiteral | / |
| frontend/src/pages/ToolsPage.tsx | 29 | tools.page | StringLiteral | size-4 |
| frontend/src/pages/ToolsPage.tsx | 29 | tools.page | StringLiteral | true |
| frontend/src/pages/ToolsPage.tsx | 29 | tools.page | JsxText | Back |
| frontend/src/pages/ToolsPage.tsx | 30 | tools.page | StringLiteral | flex items-center gap-2 |
| frontend/src/pages/ToolsPage.tsx | 30 | tools.page | StringLiteral | outline |
| frontend/src/pages/ToolsPage.tsx | 30 | tools.page | StringLiteral | /subscription |
| frontend/src/pages/ToolsPage.tsx | 30 | tools.page | JsxText | Your plan |
| frontend/src/pages/ToolsPage.tsx | 33 | tools.page | StringLiteral | font-display text-3xl font-bold text-ink sm:text-4xl |
| frontend/src/pages/ToolsPage.tsx | 33 | tools.page | JsxText | Your engineering workspace |
| frontend/src/pages/ToolsPage.tsx | 34 | tools.page | StringLiteral | mt-3 mb-6 max-w-2xl text-sub |
| frontend/src/pages/ToolsPage.tsx | 34 | tools.page | JsxText | Plan renewable energy systems or price an electrical panel. Both tools share your trial credits. |
| frontend/src/pages/ToolsPage.tsx | 36 | tools.page | StringLiteral | gap-5 |
| frontend/src/pages/ToolsPage.tsx | 37 | tools.page | StringLiteral | Engineering tools |
| frontend/src/pages/ToolsPage.tsx | 37 | tools.page | StringLiteral | grid w-full grid-cols-2 gap-1 border border-line bg-white p-1 group-data-[orientation=horizontal]/tabs:h-auto sm:w-fit |
| frontend/src/pages/ToolsPage.tsx | 38 | tools.page | StringLiteral | calculator |
| frontend/src/pages/ToolsPage.tsx | 38 | tools.page | StringLiteral | h-auto gap-2 px-3 py-3 whitespace-normal data-[state=active]:bg-ink data-[state=active]:text-white sm:px-6 |
| frontend/src/pages/ToolsPage.tsx | 39 | tools.page | StringLiteral | hidden size-4 sm:block |
| frontend/src/pages/ToolsPage.tsx | 39 | tools.page | StringLiteral | true |
| frontend/src/pages/ToolsPage.tsx | 39 | tools.page | JsxText | Solar, Wind & Storage |
| frontend/src/pages/ToolsPage.tsx | 41 | tools.page | StringLiteral | panel-designer |
| frontend/src/pages/ToolsPage.tsx | 41 | tools.page | StringLiteral | h-auto gap-2 px-3 py-3 whitespace-normal data-[state=active]:bg-ink data-[state=active]:text-white sm:px-6 |
| frontend/src/pages/ToolsPage.tsx | 42 | tools.page | StringLiteral | hidden size-4 sm:block |
| frontend/src/pages/ToolsPage.tsx | 42 | tools.page | StringLiteral | true |
| frontend/src/pages/ToolsPage.tsx | 42 | tools.page | JsxText | Panel Designer Basic |
| frontend/src/pages/ToolsPage.tsx | 45 | tools.page | StringLiteral | calculator |
| frontend/src/pages/ToolsPage.tsx | 45 | tools.page | StringLiteral | data-[state=inactive]:hidden |
| frontend/src/pages/ToolsPage.tsx | 46 | tools.page | StringLiteral | border-line shadow-none |
| frontend/src/pages/ToolsPage.tsx | 48 | tools.page | StringLiteral | heading |
| frontend/src/pages/ToolsPage.tsx | 48 | tools.page | StringLiteral | font-display text-2xl text-ink |
| frontend/src/pages/ToolsPage.tsx | 48 | tools.page | JsxText | Solar, Wind & Storage Calculator |
| frontend/src/pages/ToolsPage.tsx | 49 | tools.page | JsxText | Estimate system size, generation, savings and recommended battery storage. Each submitted calculation uses 5 credits. |
| frontend/src/pages/ToolsPage.tsx | 51 | tools.page | StringLiteral | px-4 sm:px-6 |
| frontend/src/pages/ToolsPage.tsx | 51 | tools.page | StringLiteral | h-80 w-full |
| frontend/src/pages/ToolsPage.tsx | 51 | tools.page | StringLiteral | Loading calculators |
| frontend/src/pages/ToolsPage.tsx | 54 | tools.page | StringLiteral | panel-designer |
| frontend/src/pages/ToolsPage.tsx | 54 | tools.page | StringLiteral | data-[state=inactive]:hidden |
| frontend/src/pages/ToolsPage.tsx | 55 | tools.page | StringLiteral | border-line shadow-none |
| frontend/src/pages/ToolsPage.tsx | 57 | tools.page | StringLiteral | text-sm font-medium text-blue |
| frontend/src/pages/ToolsPage.tsx | 57 | tools.page | JsxText | Electrical Capex · Free trial |
| frontend/src/pages/ToolsPage.tsx | 58 | tools.page | StringLiteral | heading |
| frontend/src/pages/ToolsPage.tsx | 58 | tools.page | StringLiteral | font-display text-2xl text-ink |
| frontend/src/pages/ToolsPage.tsx | 58 | tools.page | JsxText | Solvix Panel Designer Basic |
| frontend/src/pages/ToolsPage.tsx | 59 | tools.page | JsxText | Size an LT panel, estimate sheet weight and fabrication cost, and get a suggested incomer and busbar. Each submitted design uses 5 credits. |
| frontend/src/pages/ToolsPage.tsx | 61 | tools.page | StringLiteral | px-4 sm:px-6 |
| frontend/src/pages/ToolsPage.tsx | 61 | tools.page | StringLiteral | h-80 w-full |
| frontend/src/pages/ToolsPage.tsx | 61 | tools.page | StringLiteral | Loading Panel Designer |

## Migration and acceptance gates

1. Keep all current defaults and DOM/layout/classes; publish defaults only for absent keys. Never overwrite existing drafts, published content or revisions.
2. Add an independent live snapshot: saving a draft must not unpublish or alter the live version. Public reads validate and omit invalid/unknown/deleted blocks; client uses typed defaults.
3. Validate and bound every input; plain text is escaped by React. Only safe relative/HTTP(S)/mailto/tel URLs; no arbitrary HTML, JavaScript URLs, SVG uploads or executable content.
4. Use administrator-only writes consistent with existing Team & access. Editors remain read-only; no silent privilege expansion.
5. Soft-delete blocks, snapshot previous values, restore as draft, warn about core-block fallback. Track actor/time/actions. Media deletion must check draft, live and historical references to avoid breaking restores.
6. Tests use disposable PostgreSQL, not configured production data. Real production migration/seed, storage persistence and deployment routing need an operator-controlled rollout.

## Implemented block registry (post-migration)

The inventory above is the Phase 1 baseline (commit 1639f59). This registry is authoritative for the implementation: **63 registered blocks** and **1055 source bindings**. Existing data keys are retained without renaming. Inline media/logo paths are grouped with their owning component; SEO uses eight per-page blocks. The source-accurate field-to-file/line map is [cms-field-map.json](cms-field-map.json). Original hardcoded values remain bundled solely as typed, validated outage/missing-content fallbacks, not the editing source of truth.

| Block key | Friendly name | Library group | Open on site | Consumers |
| --- | --- | --- | --- | --- |
| account.accountMenu | Account · Account Menu | Account | /account | frontend/src/components/account/AccountMenu.tsx |
| account.page | Account · Page | Account | /account | frontend/src/pages/AccountPage.tsx |
| account.pricingPlans | Account · Pricing Plans | Account | /account | frontend/src/components/account/PricingPlans.tsx |
| account.submitCalculation | Account · Submit Calculation | Account | /account | frontend/src/components/account/SubmitCalculation.tsx |
| account.toolAccess | Account · Tool Access | Account | /account | frontend/src/components/account/ToolAccess.tsx |
| businesses.verticals | Businesses · Verticals | Businesses | / | frontend/src/components/sections/BusinessesSection.tsx |
| contact.details | Contact · Details | Contact | /contact | frontend/src/components/calculator/BatteryPanel.tsx, frontend/src/components/calculator/SolarPanel.tsx, frontend/src/components/calculator/WindPanel.tsx, frontend/src/components/common/CmsContent.tsx, frontend/src/components/layout/AskSolvix.tsx, frontend/src/components/layout/Footer.tsx, frontend/src/components/sections/BusinessesSection.tsx, frontend/src/components/sections/CareersSection.tsx, frontend/src/components/sections/ContactSection.tsx, frontend/src/components/sections/InvestorsSection.tsx, frontend/src/components/sections/PanelDesignerSection.tsx, frontend/src/components/sections/ServiceRequestSection.tsx, frontend/src/data/askSolvix.ts |
| contact.page | Contact · Page | Contact | /contact | frontend/src/pages/ContactPage.tsx |
| designer.controls | Designer · Controls | Tools | /tools | frontend/src/components/panel-designer/controls.tsx |
| designer.feederRows | Designer · Feeder Rows | Tools | /tools | frontend/src/components/panel-designer/FeederRows.tsx |
| designer.proUpgrade | Designer · Pro Upgrade | Tools | /tools | frontend/src/components/panel-designer/ProUpgrade.tsx |
| footer.content | Footer · Content | Footer | / | frontend/src/components/layout/Footer.tsx |
| hero.slides | Hero · Slides | Home | / | frontend/src/components/sections/HeroSection.tsx |
| home.about | Home · About | About | /#about | frontend/src/components/sections/AboutSection.tsx |
| home.businesses | Home · Businesses | Businesses | /#businesses | frontend/src/components/sections/BusinessesSection.tsx |
| home.calculator | Home · Calculator | Tools | /tools | frontend/src/components/sections/CalculatorSection.tsx |
| home.careers | Home · Careers | Home | /#careers | frontend/src/components/sections/CareersSection.tsx |
| home.clients | Home · Clients | Home | /#clients | frontend/src/components/sections/ClientsSection.tsx |
| home.contact | Home · Contact | Contact | /contact | frontend/src/components/sections/ContactSection.tsx |
| home.film | Home · Film | Home | /#film | frontend/src/components/sections/FilmSection.tsx |
| home.future | Home · Future | Home | /#future | frontend/src/components/sections/FutureSection.tsx |
| home.hero | Home · Hero | Home | /#hero | frontend/src/components/sections/HeroSection.tsx |
| home.impact | Home · Impact | Home | /#impact | frontend/src/components/sections/ImpactSection.tsx |
| home.investors | Home · Investors | Home | /#investors | frontend/src/components/sections/InvestorsSection.tsx |
| home.page | Home · Page | Home | /#page | frontend/src/pages/HomePage.tsx |
| home.panelDesigner | Home · Panel Designer | Tools | /tools | frontend/src/components/sections/PanelDesignerSection.tsx |
| home.pricing | Home · Pricing | Home | /#pricing | frontend/src/components/sections/PricingSection.tsx |
| home.projects | Home · Projects | Home | /#projects | frontend/src/components/sections/ProjectsSection.tsx |
| home.research | Home · Research | Home | /#research | frontend/src/components/sections/ResearchSection.tsx |
| home.serviceRequest | Home · Service Request | Home | /#service-request | frontend/src/components/sections/ServiceRequestSection.tsx |
| home.services | Home · Services | Home | /#services | frontend/src/components/sections/ServicesSection.tsx |
| home.updates | Home · Updates | Home | /#updates | frontend/src/components/sections/UpdatesSection.tsx |
| login.page | Login · Page | Account | /login | frontend/src/pages/LoginPage.tsx |
| navigation.labels | Navigation · Labels | Navigation | / | frontend/src/components/layout/Header.tsx, frontend/src/components/layout/MegaPanel.tsx |
| navigation.links | Navigation · Links | Navigation | / | frontend/src/components/layout/Header.tsx |
| navigation.megaMenus | Navigation · Mega Menus | Navigation | / | frontend/src/components/layout/Header.tsx |
| navigation.mobileLinks | Navigation · Mobile Links | Navigation | / | frontend/src/components/layout/Header.tsx |
| notFound.page | Not Found · Page | Site settings | /not-found | frontend/src/pages/NotFoundPage.tsx |
| panelDesigner.page | Panel Designer · Page | Site settings | /panel-designer | frontend/src/pages/PanelDesignerPage.tsx |
| seo.account | SEO · Account | SEO | /account | SEO/site HTML rendering and hydration |
| seo.contact | SEO · Contact | SEO | /contact | SEO/site HTML rendering and hydration |
| seo.home | SEO · Home | SEO | / | SEO/site HTML rendering and hydration |
| seo.login | SEO · Login | SEO | /login | SEO/site HTML rendering and hydration |
| seo.notFound | SEO · Not Found | SEO | /not-found | SEO/site HTML rendering and hydration |
| seo.panelDesigner | SEO · Panel Designer | SEO | /panel-designer | SEO/site HTML rendering and hydration |
| seo.subscription | SEO · Subscription | SEO | /subscription | SEO/site HTML rendering and hydration |
| seo.tools | SEO · Tools | SEO | /tools | SEO/site HTML rendering and hydration |
| site.app | Site · App | Site settings | / | frontend/src/App.tsx |
| site.assistant | Site · Assistant | Site settings | / | frontend/src/components/layout/AskSolvix.tsx, frontend/src/data/askSolvix.ts |
| site.formControls | Site · Form Controls | Site settings | / | frontend/src/components/forms/FormControls.tsx |
| site.formOptions | Site · Form Options | Site settings | / | frontend/src/components/forms/FormControls.tsx |
| site.logo | Site · Logo | Site settings | / | frontend/src/components/layout/AskSolvix.tsx, frontend/src/components/layout/Header.tsx, frontend/src/pages/AccountPage.tsx, frontend/src/pages/LoginPage.tsx, frontend/src/pages/PanelDesignerPage.tsx |
| site.messages | Site · Messages | Site settings | / | frontend/src/hooks/useAccount.ts, frontend/src/hooks/useToolSubmission.ts, frontend/src/lib/cms.ts |
| site.panelDesignerText | Site · Panel Designer Text | Tools | / | frontend/src/components/panel-designer/controls.tsx |
| site.pricing | Site · Pricing | Site settings | / | frontend/src/components/account/PricingPlans.tsx, frontend/src/data/pricing.ts |
| site.search | Site · Search | Site settings | / | frontend/src/components/layout/SearchOverlay.tsx, frontend/src/data/searchIndex.ts |
| site.serviceRequest | Site · Service Request | Site settings | / | frontend/src/data/serviceRequest.ts |
| site.settings | Site · Settings | Site settings | / | frontend/src/components/common/CmsContent.tsx |
| subscription.page | Subscription · Page | Account | /subscription | frontend/src/pages/SubscriptionPage.tsx |
| tools.battery | Tools · Battery | Tools | /tools | frontend/src/components/calculator/BatteryPanel.tsx |
| tools.page | Tools · Page | Tools | /tools | frontend/src/pages/ToolsPage.tsx |
| tools.solar | Tools · Solar | Tools | /tools | frontend/src/components/calculator/SolarPanel.tsx |
| tools.wind | Tools · Wind | Tools | /tools | frontend/src/components/calculator/WindPanel.tsx |

### Implementation boundaries

- CMS content is escaped plain text, styled heading segments and structured lists/groups, never arbitrary HTML. Existing presentation needs no rich-text HTML editor or sanitizer because executable markup is not accepted/rendered.
- Layout, CSS, animations, vector interface controls, engineering formulae, enums/IDs, authenticated access decisions, billing/credit rules, validation contracts and user-entered/private/generated data remain code. Form option **labels** are editable in site.formOptions; their submitted enum values remain fixed to preserve server validation. New service types/tool behaviours still require development.
- Hero slides, business verticals, menus, mobile/desktop links, footer columns, project cards, publications, impact/service cards, milestone/future lists, pricing features, careers tiles, search entries and assistant chips have structured fields. Fixed heading/tuple slots and minimum one-item lists cannot be removed into an invalid shape.
- The assistant's answers/chips/greeting are editable; its regular-expression routing is application behaviour, not editable executable content.
- Uploaded images use durable Postgres bytea storage (existing database infrastructure), with bounded WebP display/thumbnail variants. Originals are not exposed publicly. Bundled files remain read-only references and can be replaced in content by choosing an upload. Media deletion hides the asset from the library; bytes/URLs remain available to keep current pages and historical restores safe.
- Draft/live/old-version references are checked for uploaded media. Bundled inventory references are in the baseline media table above; bundled assets cannot be deleted in the UI.
- Browser HTML and published content use ETag revalidation; open public tabs refresh on focus/visibility and every minute. Public page HTML includes server-rendered SEO and escaped published bootstrap data; known public routes are forwarded by frontend/vercel.json to /api/site. Backend deployments must include the frontend production build.
- Firebase is not connected to the React build; its source is retained as historical reference. Remote export and disabling any old hosting/Firestore writes are operational tasks and were not performed here.

### Baseline data-owner resolution

Some baseline proposed owners described a source module, rather than a final database key. Resolve every literal in these exported data structures using the retained keys below; no duplicate site.heroSlides/site.businesses/site.navigation blocks were introduced. Other inline component owners map directly to the implemented registry.

| Baseline source/export | Implemented key |
| --- | --- |
| data/heroSlides.ts · HERO_SLIDES | hero.slides |
| data/businesses.ts · VERTICALS | businesses.verticals |
| data/navigation.ts · MEGA_MENUS | navigation.megaMenus |
| data/navigation.ts · NAV_LINKS | navigation.links |
| data/navigation.ts · MOBILE_LINKS | navigation.mobileLinks |
| data/navigation.ts · CONTACT | contact.details |
| data/serviceRequest.ts / investor/contact enum options | site.formOptions for display labels; original submitted enum values remain code |
| public layout/page logo sources | site.logo; page-specific alt text remains with its owning block |
