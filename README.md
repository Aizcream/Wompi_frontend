# Wompi E-commerce Frontend

This is the frontend application for the Wompi technical test e-commerce application, built with **React**, **TypeScript**, **Vite**, and **Redux Toolkit**.

## Key Features & Considerations

- **Responsive & Modern UI:** Uses custom CSS with mobile-first media queries avoiding basic libraries like Bootstrap to showcase CSS skills. Includes animations and modern aesthetics (glassmorphism/blur effects, hover states).
- **State Management:** Fully integrated with Redux Toolkit (`wompiSlice`, `checkoutSlice`, `productSlice`) to manage shopping cart, user session context, and UI states.
- **Testing:** Configured with `vitest` to achieve $>80\%$ coverage for the most critical logic (services and reducers).
- **Checkout Flow:** Interactive credit card checkout process conforming to technical requirements, simulating a full purchase lifecycle.

## Setup and Running

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure environment (`.env` file):

   ```env
   VITE_API_URL=http://localhost:3000
   ```

3. Run development server:
   ```bash
   npm run dev
   ```

## Testing Requirements

Test coverage focuses on Redux logic and API Services.

```bash
# Run unit tests
npm run test

# Run tests with coverage report
npm run test:coverage
```

## Deployment

This frontend is ready to be built and deployed via any static hosting provider like Cloudflare Pages, Vercel, or AWS S3. Run `npm run build` to generate the `dist` folder.
