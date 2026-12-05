# Benos website

The public landing page for Benos, built with the published Benos packages.

## Run locally

Use Node.js `^22.18.0 || ^24.11.0 || >=26.0.0`.

```sh
npm install
npm run dev
```

## Verify and build

```sh
npm run typecheck
npm run build
npm run preview
```

The site source is in `src/`. It uses the public `@benosjs/core` and
`@benosjs/dom` APIs and links to the framework documentation in the main
repository.

## Pages

The site uses `@benosjs/router` and has these addresses:

- `/` is the landing page (`src/landing.tsx`).
- `/pixel` lists every component in the pixel set, with search and a group filter.
- `/pixel/<name>` is one component's page, for example `/pixel/pixel-button`.

Because the addresses are real paths, the host must serve `index.html` for any
path it does not have a file for. Without that, opening `/pixel` directly or
reloading it gives the host's own not-found page.

## The pixel set

The pixel components are not in a published Benos release yet, so the site
keeps a copy of them under `src/pixel/vendor`. To refresh that copy from a
framework checkout that has them:

```sh
npm run pixel:sync
```

It expects the framework at `../Benos-Framework`; set `BENOS_FRAMEWORK` to use
another path. Do not edit `src/pixel/vendor` by hand. Once the pixel set is
released, the copy can be replaced by running `benos add` for each component.

