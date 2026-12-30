# Oyenpemi Samuel Olamide Portfolio Website

My personal portfolio, built with plain HTML, CSS and JavaScript. No frameworks and no build step are required to run it. Live at **[samuelolamide.vercel.app](https://samuelolamide.vercel.app)**.

## Pages

- `index.html` — Homepage: hero, about with quick facts and polaroid photos, skills marquee, selected projects marquee, services preview, vision, and contact form.
- `projects.html` — All projects with technology filter buttons, project highlights and links to live sites, GitHub repos and case studies.
- `services.html` — Services offered (custom frontend, Shopify ecommerce, WordPress & Squarespace), process steps, FAQ accordions and direct contact CTAs.
- `case-study-sknmuse.html` — Case study for the SknMuse Shopify storefront.
- `case-study-orente.html` — Case study for the Orente Grills Next.js restaurant website.
- `case-study-farsamhay.html` — Case study for the 21-page Farsam'hay Studios architecture site.
- `404.html` — Custom not-found page (served automatically by Vercel for unknown URLs, marked `noindex`).

## Features

- **Light and dark themes:** a sun/moon toggle in the navigation switches themes, saves the choice in `localStorage` and syncs open tabs. Without a saved choice, it follows the device's `prefers-color-scheme` (and updates live if the OS setting changes). An inline script in `<head>` applies the theme before first paint so there is no flash of the wrong theme.
- **Pure CSS marquees:** the skills and selected-projects marquees are pure CSS keyframe animations (two identical halves, item `margin-right` spacing, `translateX(-50%)`), pausing on hover/focus. Cloned items carry `aria-hidden="true"`.
- **Project filtering:** filter buttons on `projects.html` show/hide cards by `data-category`, update `aria-pressed` and announce counts in an `aria-live` region. With JavaScript disabled, all projects remain visible.
- **Copy email button:** copies the email address using the Clipboard API (with a fallback) and gives visual and screen-reader confirmation.
- **Back to top:** a bottom-left button appears after scrolling and returns to the top (respecting `prefers-reduced-motion`).
- **Contact form (EmailJS):** connected to EmailJS (`sendForm`) with client-side validation, disabled state while sending, `try/catch/finally` handling and a direct `mailto:` fallback if sending fails or the CDN is blocked.
- **SEO & accessibility:** unique titles/descriptions and canonical URLs per page, Open Graph and Twitter cards, JSON-LD `Person` data on the homepage, `sitemap.xml`, `robots.txt`, skip-to-content links, `<main>` landmarks and visible `:focus-visible` outlines.
- **Optimized images:** pages load small `.webp` derivatives with explicit `width`/`height` attributes; the original photos remain in the repository untouched.

## Tech Stack

- HTML5, CSS3 (custom properties, Flexbox, Grid, keyframes) and vanilla JavaScript
- EmailJS browser SDK for contact form delivery
- Devicon (via jsDelivr) and inline SVGs for skill icons
- Google Fonts: Space Grotesk, Inter, JetBrains Mono
- Deployed on Vercel from the `main` branch of GitHub (`samuelolamide/Portfolio`)

## Project Structure

```text
Portfolio/
├── index.html                  Homepage
├── projects.html               All projects + filters
├── services.html               Services, process and FAQ
├── case-study-sknmuse.html     SknMuse case study
├── case-study-orente.html      Orente Grills case study
├── case-study-farsamhay.html   Farsam'hay Studios case study
├── 404.html                    Custom not-found page
├── styles.css                  Shared styles and light/dark design tokens
├── script.js                   Theme, filters, copy email, back-to-top, EmailJS form
├── sitemap.xml                 XML sitemap
├── robots.txt                  Crawler rules + sitemap link
├── favicon.svg / favicon.ico   Favicons
├── apple-touch-icon.png       Apple touch icon
├── *.webp                      Optimized images used by pages
└── Oyenpemi_Samuel_Olamide_Resume.pdf   CV linked from hero and footer
```

## Running Locally

No build step is needed. Serve the folder over a local HTTP server (recommended so clipboard and localStorage behave like production):

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`. Opening `index.html` directly in a browser also works.

## EmailJS Configuration

The contact form uses the EmailJS public client credentials in `script.js`:

- Public Key: `9wXWStrMjdBQ0iXi7`
- Service ID: `service_bcqsi92`
- Template ID: `template_cilv5g2`

These are public client identifiers (EmailJS browser keys are designed to be visible in client code). Keep input `name` attributes as `name`, `email` and `message` so they match the template variables `{{name}}`, `{{email}}` and `{{message}}`.

## Deployment

Vercel is connected to the GitHub repository `samuelolamide/Portfolio`. Pushing to `main` triggers a production deployment automatically (static site, no build command, root output directory).

## Author

Oyenpemi Samuel Olamide — Computer Science student at Obafemi Awolowo University (OAU)
Email: oyenpemisamuelolamide@gmail.com · GitHub: [@samuelolamide](https://github.com/samuelolamide) · X: [@samuel__olamide](https://x.com/samuel__olamide)
