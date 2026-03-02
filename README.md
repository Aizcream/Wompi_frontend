# Wompi E-commerce Frontend

This is the frontend application for the Wompi technical test e-commerce application, built with **React**, **TypeScript**, **Vite**, and **Redux Toolkit**.

## Key Features & Considerations

- **Responsive & Modern UI:** Uses custom CSS with mobile-first media queries avoiding basic libraries like Bootstrap to showcase CSS skills. Includes animations and modern aesthetics (glassmorphism/blur effects, hover states).
- **State Management:** Fully integrated with Redux Toolkit (`wompiSlice`, `checkoutSlice`, `productSlice`) to manage shopping cart, user session context, and UI states.
- **Testing**: Configured with vitest, prioritizing testing of the core logic (services, reducers, and state management) over isolated component tests, to ensure coverage of the most relevant functionalities.
- **Checkout Flow:** Interactive credit card checkout process conforming to technical requirements, simulating a full purchase lifecycle.

## Setup and Running

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure environment (`.env` file):

   ```env
   VITE_API_URL= https://contractors-changelog-subtle-consumer.trycloudflare.com/
   **NOTE** : The rest of the required Wompi environment variables (VITE_WOMPI_PUBLIC_KEY, VITE_WOMPI_INTEGRITY_SECRET.) are provided in the PDF document included with the technical test.
   ```

3. Run development server:
   ```bash
   npm run dev
   ```

## Payment Gateway Test Data

To test the payment checkout flow, use the following test credit card numbers provided by Wompi:

- **Approved Transaction**: `4242424242424242` (Use any future expiration date like `12/30` and any 3-digit CVC like `123`)
- **Declined Transaction**: `4111111111111111` (Use any future expiration date and any 3-digit CVC)

## Testing Requirements

<img width="773" height="557" alt="Captura de pantalla 2026-03-02 095915" src="https://github.com/user-attachments/assets/db8d5b25-34fc-44c7-aa2f-4d0345d5d28d" />

Test coverage focuses on Redux logic and API Services.

```bash
# Run unit tests
npm run test

# Run tests with coverage report
npm run test:coverage
```

## Deployment

This frontend is ready to be built and deployed via any static hosting provider like Cloudflare Pages, Vercel, or AWS S3. Run `npm run build` to generate the `dist` folder.
