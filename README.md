# Ganesh Chilkuri: developer portfolio

A static portfolio site with a home page and one page per case study.

**Stack:** Next.js 16 (App Router), TypeScript, Tailwind CSS 4, shadcn/ui, Three.js through React Three Fiber and drei. It deploys to Vercel's free tier.

## Run it

You need Node.js 22 or later.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serves the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm test` | Browser tests. Run `npm run build` first. |

The tests use Microsoft Edge, which Windows already has. To use another browser, set `PLAYWRIGHT_CHANNEL=chrome`.

## Update the content

### Personal details

Everything personal is in [`src/site.config.ts`](src/site.config.ts): name, title, links, the hero and about text, skills, experience, education and certifications.

`accent` in the same file sets the accent color for the whole site, including the 3D globe and the share images. Use a six-digit hex value. The icons are the one exception: change the color in `src/app/icon.svg`, and replace `favicon.ico` and `apple-icon.png` in the same folder.

### Resume

Replace `public/resume.pdf` and deploy again. If the file is missing, the download buttons disappear and the resume section offers to send a copy by email.

### Photo (optional)

Add `photo.webp`, `photo.jpg` or `photo.png` to `public/`. It appears next to the greeting. Use a square image, at least 128 × 128 pixels.

### GitHub

The username is `githubUsername` in `src/site.config.ts`. It turns on the GitHub section and every GitHub link. Leave it empty to hide them all.

The section shows the six most recently updated public repositories, without forks or archived ones. They load in the visitor's browser from GitHub's public API. There is no token to manage.

### Contact form

1. Get a free access key at [web3forms.com](https://web3forms.com) for the address that should receive messages.
2. Set it as `NEXT_PUBLIC_WEB3FORMS_KEY`.
3. Deploy again, then send yourself a test message.

The key is meant to be public, so it's safe in the browser. Web3Forms keeps a copy of each submission. You can change how long in its dashboard.

Without a key, the form opens the visitor's email app with the message filled in.

### Case studies

Each case study is one file in [`src/content/case-studies`](src/content/case-studies). To add one:

1. Copy an existing file, for example `data-migration.ts`, and change its contents. `types.ts` lists every field.
2. Add it to the array in `index.ts`. The array sets the order on the home page.

The card, the page, the sitemap entry and the share image are created from that file.

- **Diagrams** are data too. Each node has a `[column, row]` position for the wide layout and another for the tall one used on phones. Each edge names the side it leaves from and the side it arrives at.
- **`art`** picks the drawing on the card. Leave it out for a text-only card, or add a drawing in `src/components/case-study/art.tsx`.
- **`repoUrl`** adds a "Source on GitHub" button. JobHunt doesn't have one yet: add it when the repository is public.
- Text between backticks is shown as code.

## Environment variables

All of them are optional. For local use, copy `.env.example` to `.env.local`.

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_WEB3FORMS_KEY` | Turns on the contact form |
| `NEXT_PUBLIC_SITE_URL` | Public address for share images and the sitemap. Vercel provides this, so you only need it for a custom domain. |

These values are read at build time. After changing one, deploy again.

## Deploy to Vercel

### From GitHub

```bash
git init
git add .
git commit -m "Portfolio site"
git branch -M main
git remote add origin https://github.com/Ganeshchilkuri/portfolio.git
git push -u origin main
```

1. In Vercel, choose **Add New → Project** and import the repository.
2. Keep the detected settings.
3. Add the environment variables you want under **Environment Variables**.
4. Select **Deploy**.

Every push to `main` then deploys automatically.

### From this computer

```bash
npx vercel          # preview deployment
npx vercel --prod   # production deployment
```

## How the 3D globe behaves

- The page first shows a static SVG of the globe, drawn from the same data. The 3D version loads once the browser is idle, and fades in over it.
- The static version stays for visitors who prefer reduced motion or have data saver on, and for browsers without hardware WebGL.
- Rendering pauses when the globe is off screen or the tab is hidden.
- Three.js is pinned to 0.182.0. From 0.183 on, React Three Fiber 9 triggers a deprecation warning in the console.
