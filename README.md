# Andy Tran’s Career Portfolio

A professional portfolio covering Andy Tran’s experience in banking, financial risk, and analytics, alongside projects in finance, technology, and practical problem-solving.

[Visit the portfolio](https://andytran1013.github.io/resume/)

## Features

- Career overview organized by company, with an expandable timeline on smaller screens.
- A featured project and supporting case studies with keyboard-accessible controls.
- About chapters covering education, interests, and current projects.
- Responsive navigation, deep links to card details, and reduced-motion support.

The site uses React, JavaScript, CSS, React Router, Motion, and Vite. GitHub Actions builds and publishes it to GitHub Pages.

## Local development

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
npm run lint
npm test
```

## Code layout

Each section in `src/sections` stays mounted so visitors can scroll between sections. React Router tracks the active section and the optional `?detail=` selection. The navigation hooks in `src/hooks` coordinate history, focus, scrolling, and desktop gestures.

Section content lives in `src/data`. The project gallery measures the cards before React changes their order, then passes those measurements to `src/utils/projectAnimations.js` to animate them into place.

## Browser regression tests

Install the Playwright browsers once after `npm ci`, then run the tests against a fresh production build.

```sh
npx playwright install chromium firefox webkit
npm run test:e2e
```

The suite checks section navigation, detail history, keyboard focus, project transitions, reduced motion, and touch layouts. It starts and stops its own local preview.

## Production preview and deployment

```sh
npm run build
npm run preview
```

Open the preview at [localhost:4173/resume/](http://localhost:4173/resume/). Build and preview share the GitHub Pages base path. The development server still runs at the root. The build creates static entry points for Career, Projects, and About so direct visits work on GitHub Pages.

To preview on another device on the same network, run `npm run preview -- --host 0.0.0.0` and open the displayed network URL ending in `/resume/`.

The Pages workflow runs on the default branch and can also be dispatched manually. See [deployment setup](DEPLOYMENT.md) for the build and publishing details.
