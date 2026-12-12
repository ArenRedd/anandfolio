# Anandram Mohan Portfolio (`anandfolio`) — System Architecture

> Companion document to the interactive explorer in [`public/architecture.html`](public/architecture.html) (live at [anandram.me/architecture.html](https://anandram.me/architecture.html)).

## 1. Component Map (8 Components)

| Component              | Module / Location                  | Role                                                                                                                                                         |
| ---------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Visitor Browser**    | Client UA                          | Renders Motion animations, keyboard `Ctrl+K` palette, `?project=` deep links, Full/Reduced motion preference                                                 |
| **GitHub Pages CDN**   | `build/` + `CNAME` (`anandram.me`) | Serves static production HTML with build-time CSP meta tag and preloaded variable `.woff2` fonts                                                             |
| **React 19 App Shell** | `src/App.tsx`                      | Coordinates `IntroSplash`, `SmoothScroll` (Lenis), `SectionNavigation`, `Nav`, `Hero`, `ErrorBoundary`, `Footer`                                             |
| **10 Lazy Sections**   | `src/pages/*` + `DeferredSection`  | Viewport-deferred Rolldown chunks for `About`, `News`, `Experience`, `Education`, `Skill`, `Projects`, `Achievement`, `Services`, `Stats`, `Contact`         |
| **Domain JSON Store**  | `data/*.json` + `src/data/`        | 13 structured JSON datasets validated by `scripts/validate-data.js` before every build                                                                       |
| **External Live APIs** | Client HTTPS + Scheduled Bot PRs   | `api.emailjs.com` contact form, `github-contributions-api.jogruber.de` heatmap, `sync-live-data.yml`, `sync-credly.yml`                                      |
| **GitHub Actions CI**  | `.github/workflows/ci-cd.yml`      | Runs Prettier check, ESLint (0 warnings), `tsc --noEmit`, `validate-data`, 47 Vitest tests, `pnpm audit`, and `fetch:resume`                                 |
| **Vite 8 & Plugins**   | `vite.config.js`                   | Bundles assets via Rolldown, copies safe JSON via `publishData()`, and generates `llms.txt`, `index.md`, `anandram-mohan.vcf`, `rss.xml` via `machineView()` |

## 2. Primary Flows

1. **Initial Visit & Viewport Deferral**: `anandram.me` serves preloaded fonts + strict CSP -> React shell hydrates Hero -> IntersectionObserver loads each of the 10 section chunks on scroll -> `Stats` fetches live GitHub contributions.
2. **Cmd+K & Project Modal**: `Ctrl+K` or `?project=<slug>` queries `projects.json` and opens interactive case studies with SVG project artwork.
3. **Contact Form (EmailJS)**: Validates user message and posts via `@emailjs/browser` while `contact.json` stays omitted from public `/data/*.json` copies.
4. **CI/CD & Machine Views**: `ci-cd.yml` gates merges/deploys on 7 checks, refreshes resume assets from release dispatches, and publishes both human UI and agent-friendly `llms.txt` / JSON / vCard / RSS endpoints.
