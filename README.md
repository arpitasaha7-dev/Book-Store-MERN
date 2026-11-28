# Book Store with Admin

Full-stack book-store application with a React/Vite frontend and an Express/MongoDB API.

## Run locally

1. Copy `backend/.env.example` to `backend/.env` and provide a MongoDB connection string.
2. Copy `frontend/.env.example` to `frontend/.env` if the API is not running at `http://localhost:1000`.
3. Install and start each app:

   ```bash
   npm --prefix backend install
   npm --prefix frontend install
   npm --prefix backend start
   npm --prefix frontend run dev
   ```

## Production deployment

Deploy the API as a Node web service (for example, Render) using `backend` as the root directory:

- Build command: `npm ci`
- Start command: `npm start`
- Environment variables: `URI`, `PORT` (provided by the host when applicable), and `CORS_ORIGIN` set to the frontend URL.
- Health check path: `/health`

Deploy the frontend as a Vite static site (for example, Vercel) using `frontend` as the root directory:

- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_URL` set to the deployed API URL, without a trailing slash.
- `vercel.json` provides the SPA rewrite required for direct visits to frontend routes such as `/login`.

The root `.gitignore` excludes all `.env` files, dependency folders, build output, and a duplicate local project copy so credentials and generated files are not uploaded.

## Orders

Customers can place Cash on Delivery orders or pay online through Razorpay from their cart. Orders are available in the user's profile and the admin order-management page.

## Razorpay setup

1. In the Razorpay Dashboard, create **Test Mode** API keys and set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `backend/.env`. The key secret must never be added to the frontend.
2. For reliable payment confirmation, create a webhook at `https://your-api.example.com/api/v1/razorpay/webhook`, subscribe to `payment.captured` and `payment.failed`, and set its secret as `RAZORPAY_WEBHOOK_SECRET` in the backend.
3. Start with a Razorpay test payment. The API creates the Razorpay order from prices stored in MongoDB, verifies Checkout's HMAC signature on the server, checks the captured amount, then creates the book orders.
4. Once testing is complete and the account is activated, replace the test credentials with Live Mode credentials and update the webhook URL/secret.
