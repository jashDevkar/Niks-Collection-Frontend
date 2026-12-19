# Niks Collection

Storefront for Niks Collection: handmade rakhis, bracelets, brooches and hand-painted baby shower pieces.
Built with React, Vite, React Router, Redux Toolkit and Tailwind CSS v4.

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build in dist/
npm run preview   # serve the production build
npm run lint      # oxlint
```

## Where things live

| Path | What it is |
| --- | --- |
| `src/data/home.js` | The home page: an ordered list of sections and their copy and images. Reorder or remove entries to change the page. |
| `src/data/catalog.js` | Categories and products (placeholder data until the server serves products). |
| `src/data/site.js` | Contact details, announcement messages, nav links. Placeholder values are marked `TODO`. |
| `src/components/home/` | One component per home section type; `index.js` maps `type` → component. |
| `src/components/common/` | Shared pieces: `Section`, `SectionHeading`, `ButtonLink`, `Reveal` (scroll animation), `Spinner`. |
| `src/components/layout/` | Announcement bar, navbar, cart drawer, footer, page layout. |
| `src/components/product/`, `src/components/shop/` | Product card, gallery, purchase controls; shop listing with filters. |
| `src/pages/` | One file per route (see `src/App.jsx`). |
| `src/store/` | Redux slices: `auth` (login session) and `shop` (cart and saved pieces, kept in localStorage). |
| `src/index.css` | Design tokens (colours, fonts) and all animation styles. |
| `public/images/` | Product and hero photos, cropped from real Niks Collection photos. |

## Adding a home section

1. Build the component in `src/components/home/`. It receives its entry from `home.js` as props.
2. Register it in `src/components/home/index.js` under a new `type`.
3. Add an entry with that `type` to `homeSections` in `src/data/home.js`.

## Deploying

This is a single-page app, so the host must serve `index.html` for every route.
`vercel.json` does this on Vercel. On Netlify, add a `public/_redirects` file containing `/* /index.html 200`.

The API base URL is in `src/constants.js`.
