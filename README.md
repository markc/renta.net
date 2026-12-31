# RentaNet

[The RentaNet website](https://renta.net) covers managed Linux hosting,
business email, Linux support and AI-assisted development in Australia.
Mix builds seven static pages into `dist/`.

## Use

```
mix lint build.mix
mix build.mix
mix serve.mix
```

Preview at http://127.0.0.1:8099. Lint the entry script. Its includes share
one scope, so linting a page on its own reports undefined shared names.
Prefix page-specific names with the page name.

## Layout

| Path | Purpose |
|---|---|
| `build.mix` | Includes shared code and pages, copies assets and static files, writes the sitemap and runs the colour check. |
| `lib/data.mix` | Plan sizes, prices and pricing FAQs. |
| `lib/icons.mix` | The logo and small line icons. |
| `lib/layout.mix` | Page metadata, masthead, navigation, footer and `write_page()`. |
| `lib/parts.mix` | Contact links, phone status, code samples and resource counts. |
| `lib/redcheck.mix` | Checks the link colours and guards against small text in the brand red. |
| `pages/<name>.mix` | Page markup and its `write_page()` call. |
| `assets/` | Shared CSS, theme and navigation scripts and local fonts. Published under `/rn/`. |
| `assets/pages/` | Stylesheets named after each page. Only Pricing and Linux have extra scripts. |
| `static/` | Copied to the web root, including the icons and `ai.txt`. `favicon.ico` (16, 32 and 48 px) is drawn from `favicon.svg`, a heavier cut of the logo. |
| `serve.mix` | Local preview server for `dist/`. |
| `webd/home.mix` | Serves `/` with security headers. |
| `deploy.mix` | Publishing runs a build, syncs the files, refreshes the home handler and purges the CDN. |
| `deploy.conf.example.mix` | Template for the untracked `deploy.conf.mix`. |

## Pages

| URL | Source | Content |
|---|---|---|
| `/` | `home.mix` | Hosting and phone hours, plan comparison, management, services, migration, DNS records, three answers and footer contact. |
| `/pricing/` | `pricing.mix` | Plan specs, capacity calculator, examples, rates and FAQs. |
| `/services/` | `services.mix` | Hosting stack, mail move, development, Linux help and managed servers. |
| `/email/` | `email.mix` | Address parts, migration, authentication and example message headers. |
| `/development/` | `development.mix` | Project types, responsibilities, source excerpt and terms. |
| `/linux/` | `linux.mix` | Supported systems, software index, desktop tour, printable install checklist and rates. |
| `/about/` | `about.mix` | History, how the work is supervised, business details and contacts. |

## Conventions

- **The design is settled (31 December 2026).** Update facts and wording as
  needed, but ask the owner before changing the look, layout or motion. The
  approved version is tag `approved-2026-12-31`; the one before it is
  `before-calmer-site`.

- `static/ai.txt` is the authority for facts. Both plan comparisons use
  `lib/data.mix`. The calculator uses the same annual price in AUD, a $19
  base plus $20 per resource unit.
- Use the type, spacing, tables, lists and lightly bordered panels in
  `assets/site.css`. Keep the homepage comparison just below the introduction.
  On small screens each row includes its own units.
- Use `--link` for red text. The build checks at least 4.5:1 contrast against
  `--page`, `--page2` and `--card` in each theme. Keep the brand red
  `#e11d2e` for fills with white text, the logo mark and the large bold
  wordmark. Use shared colour properties for other text.
- All sections render on load. No scroll triggers. The one animation is the
  masthead logo: every 20 seconds a signal runs round the triangle for about
  two seconds. It is off under `prefers-reduced-motion`.
  The compact menu, current phone status, calculator controls and print
  button enhance the HTML. Without scripts, navigation, hours, the Standard
  estimate and the install checklist remain available.
- The colour mode toggle stores `rentanet-theme` in `localStorage`. The
  default follows the system. Keep the dark CSS fallback in sync with the
  stored dark theme.
- Use external scripts and stylesheets for the strict Content-Security-Policy
  (`script-src 'self'` and `style-src 'self'`). The homepage also contains
  non-executable `Organization` metadata in JSON-LD.
- Site assets live under `/rn/`. The web server reserves `/assets/` for
  its own shared files.

The pre-2026-11 hand-written site is in the Git history.
