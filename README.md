<div align="center">

# Adrian Eyre — Portfolio

**The source for [adrianeyre.co.uk](https://adrianeyre.co.uk): a single-page React portfolio of projects, skills and experience.**

[![CI](https://github.com/adrianeyre/portfolio/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/adrianeyre/portfolio/actions/workflows/ci.yml?query=branch%3Amain)
[![Coverage](https://codecov.io/gh/adrianeyre/portfolio/graph/badge.svg?branch=main)](https://codecov.io/gh/adrianeyre/portfolio)
[![Release](https://github.com/adrianeyre/portfolio/actions/workflows/release.yml/badge.svg)](https://github.com/adrianeyre/portfolio/actions/workflows/release.yml)
[![Pages](https://github.com/adrianeyre/portfolio/actions/workflows/pages.yml/badge.svg)](https://github.com/adrianeyre/portfolio/actions/workflows/pages.yml)
[![Latest release](https://img.shields.io/github/v/release/adrianeyre/portfolio?sort=semver)](https://github.com/adrianeyre/portfolio/releases/latest)
[![Node](https://img.shields.io/badge/node-%3E%3D26-339933?logo=node.js&logoColor=white)](package.json)
[![npm](https://img.shields.io/badge/npm-lockfile-CB3837?logo=npm&logoColor=white)](package-lock.json)
[![Conventional Commits](https://img.shields.io/badge/Conventional%20Commits-1.0.0-FE5196?logo=conventionalcommits&logoColor=white)](https://www.conventionalcommits.org)
[![semantic-release](https://img.shields.io/badge/semantic--release-conventionalcommits-e10079?logo=semantic-release)](https://github.com/semantic-release/semantic-release)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

React 19 · TypeScript · Vite · Vitest · Stageshow · GitHub Pages

</div>

![The hero in the light theme: Adrian Eyre, Lead Software Developer, beside an illustration of a pull request being merged by an AI coding agent](docs/screenshots/hero-light.png)

## Screenshots

The design is built with the [Stageshow](https://github.com/benjitaylor/skills) skill: a quiet page with a single accent colour (plus one colour for each project category), and product illustrations made with its React kit rather than decorative cards.

| Dark theme | Phone |
| --- | --- |
| ![The hero in the dark theme](docs/screenshots/hero-dark.png) | ![The hero at phone width, in the dark theme](docs/screenshots/mobile.png) |

| Skills | Projects |
| --- | --- |
| ![The Skills bento: a release pipeline, 15+ years, languages and frameworks](docs/screenshots/skills.png) | ![The Projects section: tabs for the four categories, and the open category in its own coloured panel](docs/screenshots/projects.png) |

![The Experience timeline](docs/screenshots/experience.png)

To retake them, start the dev server and run `npm run screenshots` (it uses the Chrome already installed on your machine; set `CHROME_PATH` if it is somewhere unusual, or `SITE_URL` for another address). They are taken with reduced motion on, so each illustration shows its finished frame.

---

## Quick start

**Prerequisites:** [Node.js](https://nodejs.org/) 26 or newer (see `.nvmrc`) and npm.

```shell
git clone https://github.com/adrianeyre/portfolio.git
cd portfolio
nvm use        # optional: switches to the Node version in .nvmrc
npm install
npm run dev
```

The site will be at **http://localhost:5173**, and changes reload as you save.

## Scripts

| Command              | What it does                                          |
| -------------------- | ----------------------------------------------------- |
| `npm run dev`        | Starts the Vite dev server with hot reload            |
| `npm run build`      | Type-checks, then builds the production site to `dist/` |
| `npm run preview`    | Serves the production build locally                   |
| `npm test`           | Runs the test suite once with Vitest                  |
| `npm test -- --coverage` | Runs the tests and writes a coverage report to `coverage/` |
| `npm run test:watch` | Runs the tests in watch mode                          |
| `npm run typecheck`  | Type-checks the code without emitting files           |
| `npm run screenshots` | Retakes the README screenshots from a running dev server |

## Project structure

```
src/
├── data/        # JSON content: projects, experience, skills, education…
├── sections/    # Page sections (About, Skills, Projects, Experience, Contact…)
├── layout/      # Header, hero and footer
├── demos/       # The Stageshow illustrations: hero, release pipeline, project shots
├── stageshow/   # The Stageshow React kit, copied from benjitaylor/skills (MIT)
├── components/  # Shared UI: modals, photo grid, theme toggle, cookie consent
├── hooks/       # Scroll spy and reduced-motion helpers
├── theme/       # Light/dark theme provider
└── test/        # Smoke, accessibility (axe-core) and deployment tests
public/          # Static assets, images, fonts and the CNAME for the custom domain
docs/screenshots # The README screenshots (see `npm run screenshots`)
```

## Illustrations

The animated hero, the release pipeline in Skills and the framed project screenshots are built with the [Stageshow](https://github.com/benjitaylor/skills) kit in `src/stageshow`. [`src/stageshow/README.md`](src/stageshow/README.md) explains where it came from and how to preview and film a scene on its own. Each illustration plays once as it scrolls into view and shows its finished frame to visitors who prefer reduced motion.

## Editing content

All site content lives in **`src/data/*.json`**, so you can update most of it without touching a component. For example, to add a project, add an entry to `src/data/projects.json` and put its screenshot in `public/images/projects/`:

```json
{
  "title": "My Project",
  "category": "projects",
  "body": "A short description of what it does.",
  "image": {
    "filename": "/images/projects/my-project.png",
    "link": "https://github.com/adrianeyre/my-project"
  },
  "tags": [{ "label": "TypeScript" }, { "label": "React" }]
}
```

`category` decides which group it appears in: `projects`, `utils` (Utils & Skills), `educational` or `games`. The groups themselves are defined in `src/data/projectCategories.ts`. The first entry in each category is shown large.

A project can also list the status badges from its README under `badges`, each with a `label` (read out in place of the image), a shields.io `image` and a `link`. They show under the project's title, and each one only once shields.io reports it healthy, so a failing build or coverage that hasn't been uploaded yet never shows:

```json
"badges": [
  {
    "label": "CI status",
    "image": "https://img.shields.io/github/actions/workflow/status/adrianeyre/my-project/ci.yml?branch=main&label=CI",
    "link": "https://github.com/adrianeyre/my-project/actions/workflows/ci.yml?query=branch%3Amain"
  }
]
```

## Releases & deployment

Checks, releases and deployment are automated with GitHub Actions, in three workflows that run one after another:

| Workflow | Runs | What it does |
| --- | --- | --- |
| [CI](.github/workflows/ci.yml) | Every pull request and every push to `main` | Typecheck, three test shards with coverage (sent to [Codecov](https://codecov.io/gh/adrianeyre/portfolio)) and the production build, all side by side; **CI passed** needs them all |
| [Release](.github/workflows/release.yml) | When CI passes on `main` | [semantic-release](https://github.com/semantic-release/semantic-release) reads the [Conventional Commit](https://www.conventionalcommits.org/) messages to bump the version, update the [CHANGELOG](CHANGELOG.md) and tag a GitHub release |
| [Pages](.github/workflows/pages.yml) | When Release finishes | Builds the released commit, so the footer shows the new version, and publishes it to **GitHub Pages** |

A merge to `main` is live in about three minutes. Coverage uploads need a `CODECOV_TOKEN` repository secret; without one the upload is skipped and CI still passes.

Write commit messages as `feat: …`, `fix: …`, `docs: …` and so on, so that each release gets the right version bump.

## License

[MIT](LICENSE) © Adrian Eyre
