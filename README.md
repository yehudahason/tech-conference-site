# DevHorizon — Tech Conference Site

![DevHorizon website screenshot](./site.png)

A responsive tech conference website built for a [Frontend Mentor](https://www.frontendmentor.io/) challenge using the supplied Figma design.

My solution here- [Live site ](https://yehudahason.github.io/tech-conference-site/)

**Frontend Mentor challenge :** [Tech Conference Site](https://www.frontendmentor.io/challenges/tech-conference-site)

## Features

- Home, Schedule and Speakers pages.
- Day and track filters with expandable talk details, including an All Days view.
- Personal schedule saved in localStorage, spanning all days unless a specific day is selected.
- Accessible speaker dialogs and keyboard navigation.
- Responsive layouts with locally hosted fonts and images.

## Tech stack

React, TypeScript, Vite, React Router and CSS.

## Getting started

```bash
npm ci
npm run dev
```

## Build and deployment

- `npm run build` — type-check and build for production.
- `npm test` — run schedule, navigation, bookmark and conference-data unit tests (Node.js 24+).
- `npm run preview` — preview the build locally.
- `npm run deploy` — publish to GitHub Pages using the `gh-pages` branch.

## Project structure

- `src/components/` — reusable UI and shared application state.
- `src/pages/` — page components and route-specific functionality.
- `src/data.json` and `public/assets/` — conference data, fonts and images.

## Author

Coded by [Yehuda Hason](https://github.com/yehudahason).
