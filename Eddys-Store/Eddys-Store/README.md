# Eddy’s Store

The complete sample store for Eddy’s Store, Kariakoo, Dar es Salaam. It includes 12 unisex products in Clothing, Footwear and Accessories, Eddy’s photo, a green theme, product search and filters, saved finds, a shopping bag, demo checkout, and Eddy’s shopping assistant.

All products, prices, sizes, delivery choices and orders are samples. The store does not collect payments or send real orders. The bag and saved finds stay in the shopper’s browser.

## Run the downloaded project

1. Extract the ZIP into a folder.
2. Install Node.js 22 or newer if it is not already installed.
3. Open a terminal in the extracted project folder and run:

```sh
npm run dev
```

Open `http://localhost:5173` in your browser. No dependency installation is needed. Use the development server instead of opening the HTML file directly so the asset paths and assistant route work correctly.

To validate or build:

```sh
npm run check
npm run build
```

The build creates a dependency-free Cloudflare Worker at `dist/server/index.js`, with the storefront assets embedded. Vercel uses the original `public/` assets and the included server API adapter.

## Connect Eddy to your OpenAI account

Eddy works immediately in clearly labelled sample mode. For live AI replies, copy `.env.example` to a local `.env` file and add your own key:

```text
OPENAI_API_KEY=your-own-api-key
OPENAI_MODEL=gpt-4.1-mini
```

Restart `npm run dev` after changing the local file. For hosting, set the same variables in the project’s server environment settings, mark the API key as a secret, and redeploy. Live replies require an API account with model access and available quota. You can change `OPENAI_MODEL` to a model available to your account.

The key is read only on the server by `/api/eddy`, which calls the OpenAI Responses API. Never put a key in `public/`, frontend code, chat messages, or a Git commit. The included ignore rules exclude local environment files. `GET /api/eddy` reports whether live AI is configured without exposing the key.

## Deploy on Vercel

Deploy the complete extracted project folder, including `api/`, `worker/`, `scripts/`, `public/`, `package.json` and `vercel.json`. You can import a Git repository containing these files or deploy from the folder with the Vercel CLI.

The supplied `vercel.json` selects no frontend framework, runs `npm run build`, and serves `public/`. `api/eddy.mjs` is the included server adapter for the assistant. Add `OPENAI_API_KEY` in Vercel’s project environment settings and redeploy when you want live AI. Deploying only `public/` gives you the sample storefront but does not include the server API needed for live AI.

## Product photos and metadata

- `public/index.html` is the storefront page.
- `public/style.css` controls the design and responsive layout.
- `public/app.js` controls the shopping interactions.
- `public/catalog.js` holds product names, categories, sample prices, sizes, colours and linked image metadata.
- `public/assets/sources.json` records the online photo URLs and source provenance.
- `public/assets/eddy.jpeg` is Eddy’s supplied photo.

The product photos use direct online image URLs matched to each product’s item and colour metadata. They require an internet connection. The included sample product illustrations appear if an external image source is unavailable. External photos illustrate the sample catalog and do not establish stock, brand affiliation or a supplier relationship.

To replace a product image, update the product’s image URL and metadata in `public/catalog.js`, then update its provenance entry in `public/assets/sources.json`. Replace sample prices, shipping fees, address details and store policies with confirmed business information before accepting real orders.

OpenAI implementation reference: https://developers.openai.com/api/reference/resources/responses/methods/create
