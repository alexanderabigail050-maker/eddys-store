# Kalikali Fits

The complete sample store for Kalikali Fits, Kariakoo, Dar es Salaam. It includes 32 styles including five colours of Loro Piana Body T-shirts, a lookbook photo, a black, white and red theme, product search and filters, saved finds, a shopping bag, demo checkout, and the Kali shopping assistant.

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

## Connect Kali to your OpenAI account

Kali works immediately in clearly labelled sample mode. For live AI replies, copy `.env.example` to a local `.env` file and add your own key:

```text
OPENAI_API_KEY=your-own-api-key
OPENAI_MODEL=gpt-4.1-mini
```

Restart `npm run dev` after changing the local file. For hosting, set the same variables in the project’s server environment settings, mark the API key as a secret, and redeploy. Live replies require an API account with model access and available quota. You can change `OPENAI_MODEL` to a model available to your account.

The key is read only on the server by `/api/eddy`, which calls the OpenAI Responses API. Never put a key in `public/`, frontend code, chat messages, or a Git commit. The included ignore rules exclude local environment files. `GET /api/eddy` reports whether live AI is configured without exposing the key.

## Deploy on Vercel

Deploy the complete extracted project folder, including `api/`, `worker/`, `scripts/`, `public/`, `package.json` and `vercel.json`. You can import a Git repository containing these files or deploy from the folder with the Vercel CLI.

The supplied `vercel.json` selects no frontend framework, runs `npm run build`, and serves `public/`. `api/eddy.mjs` is the included server adapter for the assistant. Add `OPENAI_API_KEY` in Vercel’s project environment settings and redeploy when you want live AI. Deploying only `public/` gives you the sample storefront but does not include the server API needed for live AI.

## Owner dashboard

Open /owner.html on Vercel. Set KALIKALI_OWNER as a sensitive production variable and connect private Blob storage with BLOB_READ_WRITE_TOKEN. The owner page adds, edits and removes products across categories. Each has a unit, price, sizes, colour and either an uploaded photo or an HTTPS image link. Web-optimised photos have online sources in public/catalog.js. The initial catalogue is replaced by the saved catalogue in catalog-v2.json after the first owner edit. Anonymous activity counts cover visits per tab session, product views, adds to bag and demo checkouts. No payments are processed.
