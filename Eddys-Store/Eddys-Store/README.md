# Kalikali Fits

The production store runs on Vercel. Deploy the full project, including `api/` and `worker/`. The static development server previews the design and assistant only.

## Setup

Use Node 22 or later. Run `npm ci`, `npm run check` and `npm run build`. Use `vercel dev` with separate test credentials and private test storage for checkout testing. Keep `KALIKALI_OWNER`, `BLOB_READ_WRITE_TOKEN` and `OPENAI_API_KEY` on the server. OpenAI powers free-form shopping advice. Budget shortcuts use catalogue arithmetic.

## Orders

The owner signs in at /owner.html. Orders appear newest update first. Refresh to check for new ones. A WhatsApp order is recorded before the shopper opens WhatsApp. It does not prove that a message was delivered. Contact the customer to confirm the items and timing. Customers pay at free Kariakoo pickup or on delivery in Dar es Salaam for TSh 5,000. Record payment only after receiving money. The dashboard records refunds manually and never transfers funds.

Each order uses one private Vercel Blob under orders/. The stored snapshot includes contact and delivery details, item prices and status. ETag checks protect edits. Receipt links are confidential and show current payment status. Shoppers can reopen them from My receipts on the same browser, then print or save as PDF. Keep these links and order data private.

## Catalogue

Manage products, prices, sizes, colours and photos in the owner dashboard. The initial catalogue is in public/catalog.js. Owner edits save the catalogue to catalog-v2.json in private Blob storage. The checkout server checks the live catalogue before accepting an order.
