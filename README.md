# Faizify

Faizify is a starter e-commerce dashboard and storefront preview for independent sellers.

## Run the app

Open `index.html` in a modern browser, or serve this folder with any static web server. No build step or API keys are needed.

## Working in this MVP

- Add, edit, and delete products with price, category, inventory, and description.
- Customize store name, description, and display currency.
- Preview the customer-facing storefront, add items to a cart, and submit a demo order.
- Track demo orders, local inventory, product counts, and demo order totals.
- Data persists in the browser's `localStorage` on the same device/browser.
- Responsive dashboard and storefront for mobile and desktop.

## Important limitations

This is a functional **local MVP**, not a hosted multi-user commerce service. Store and order data stay in the current browser and are not backed up or shared between devices. The checkout creates a demo order only: it does not collect payment details, charge customers, arrange shipping, or send confirmations. The storefront preview is not publicly hosted or shareable. Meta, AI, plugins, and payment-provider integrations are not connected.

To launch for real customers, Faizify still needs a backend/database, user authentication and store tenancy, hosted storefront URLs, payment-provider onboarding and secure server-side checkout, email/order workflows, and security testing. Never store payment credentials or secret API keys in this browser-only app.
