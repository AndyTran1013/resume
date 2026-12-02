# Andy Tran’s Career Portfolio

A professional portfolio covering Andy Tran’s experience in banking, financial risk, and analytics, alongside projects in finance, technology, and practical problem-solving.

[Visit the portfolio](https://andytran1013.github.io/ResumeSite/)

## Features

- Career overview organized by company, with an expandable timeline on smaller screens.
- A featured project and supporting case studies with keyboard-accessible controls.
- About chapters covering education, interests, and current projects.
- Responsive navigation, deep links, and reduced-motion support.

The site uses React, JavaScript, CSS, React Router, Motion, and Vite. GitHub Actions builds and publishes it to GitHub Pages.

## Local development

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
npm run lint
npm test
```

## Production preview and deployment

```sh
npm run build -- --base /ResumeSite/
npm run preview -- --base /ResumeSite/
```

Open the preview at [localhost:4173/ResumeSite/](http://localhost:4173/ResumeSite/). The build creates static entry points for Career, Projects, and About so direct visits work on GitHub Pages.

The Pages workflow runs on the default branch and can also be dispatched manually. See [deployment setup](DEPLOYMENT.md) for the build and publishing details.
