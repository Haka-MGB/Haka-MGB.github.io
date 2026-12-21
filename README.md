# Hakahuna Mugubo — Portfolio

A static, responsive portfolio for Hakahuna Mugubo, an Information Technology student and software developer based in Lusaka, Zambia.

**Live site:** https://haka-mgb.github.io/

## Portfolio focus

- Software development
- Mobile and web applications
- AI-assisted and computer-vision projects
- Desktop utilities
- IoT and systems integration
- IT support and troubleshooting

## Featured areas

- **iXi** — AI-assisted bone-fracture analysis prototype
- **UnseenCampus** — verified-anonymous Flutter campus application
- **Pamodzi Tenant App** — cross-platform property-management application
- **OneClick** — safe Windows file-management utility
- **Dayporch / SynchroList** — collaborative planning applications
- **MU SDA PCM Website** — campus ministry website concept
- **Assertive IT Support Services** — repairs, OS installation, diagnostics, and data recovery
- **SmartX and AutoPark Zed** — ESP32, sensor, and automation concepts

## Technology

The site is intentionally framework-free so it is easy to maintain and deploy:

- `index.html` — content and page structure
- `assets/css/styles.css` — visual design and responsive layout
- `assets/js/main.js` — small progressive-enhancement interactions

## Project structure

```text
index.html
assets/
  css/
    styles.css
  js/
    main.js
  images/
  documents/
```

Assets should be placed in the appropriate subfolder instead of embedded in the HTML. Replace generic project previews with screenshots when real assets become available.

## Local development

From the repository root:

```powershell
python -m http.server 4173
```

Open `http://127.0.0.1:4173/`.

## Editing the portfolio

- Update personal text, education, and page content in `index.html`.
- Change colours, spacing, typography, and breakpoints in `assets/css/styles.css`.
- Change small navigation interactions or dynamic behaviour in `assets/js/main.js`.
- Add project screenshots to `assets/images/`.
- Add the downloadable CV to `assets/documents/`.
- Replace `assets/images/profile.svg` with a real photo named `profile.svg`, or change the `src` in `index.html` to `assets/images/profile.jpg`.

## Deployment

This repository is published through GitHub Pages. Push changes to the `main` branch and GitHub Pages will publish the site automatically.

## Contact

- GitHub: https://github.com/Haka-MGB
- LinkedIn: https://www.linkedin.com/in/hakahuna-mugubo
- Email: Hakamugubo@gmail.com
