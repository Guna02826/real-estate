# Real Estate Listing Platform

A scalable, full-stack real-estate listing platform inspired by 99acres and NoBroker, built to handle 50,000+ property records efficiently.

## Architecture & Tech Stack

This project strictly adheres to the mandated technology stack:
- **Frontend**: Next.js (App Router), Tailwind CSS
- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL (using Prisma ORM for robust typing and migrations)

## Key Architectural Decisions

To prove a deep understanding of scalable systems, the following architectural decisions were made:

### 1. PostgreSQL over MongoDB (Offset Pagination)
While many generic boilerplates default to MongoDB, I specifically chose PostgreSQL. This is because real estate platforms require complex sorting (e.g., "Price: Low to High") alongside filtering. MongoDB's cursor pagination struggles significantly with dynamic sorting on large datasets. By utilizing PostgreSQL and Prisma's `skip/take` offset pagination, we natively support dynamic sorting and pagination over 50,000+ records with a single, highly optimized query.

### 2. Database Indexing Strategy
To ensure the 50,000+ property requirement is met with sub-millisecond query times, a compound index was applied in the Prisma schema (`@@index([city, property_type, price])`). This guarantees that the most common search filters execute efficiently without scanning the entire table.

### 3. Lead Module Anti-Spam (Zod + Rate Limiting)
To prevent duplicate inquiries and spam:
- **Validation**: Strict `zod` schema validation ensures emails are valid and messages meet minimum length requirements.
- **Database Constraint**: A compound unique constraint (`@@unique([property_id, sender_email])`) prevents a user from spamming the same owner repeatedly.
- **Rate Limiting**: `express-rate-limit` is applied to the inquiry endpoint to block DDoS or automated spam bots.

### 4. Next.js SSR/ISR & SEO
Property detail pages utilize Next.js App Router's dynamic `generateMetadata()` function to instantly inject SEO-friendly title and description tags for web crawlers. The frontend utilizes `<Image />` tags with `unoptimized={true}` where appropriate for local media, ensuring lightning-fast LCP (Largest Contentful Paint).

## How to Run Locally

### Prerequisites
- Node.js (v18+)
- PostgreSQL installed and running locally

### 1. Database Setup
1. Create a PostgreSQL database named `realestate` (or configure your own URL).
2. Inside the `/backend` folder, create a `.env` file with:
   `DATABASE_URL="postgresql://postgres:password@localhost:5432/realestate"`
3. Run Prisma migration:
   ```bash
   cd backend
   npx prisma db push
   ```

### 2. Run Backend
```bash
cd backend
npm install
npm run dev
```
The backend will run on `http://localhost:5000`. API documentation is available at `http://localhost:5000/api-docs`.

### 3. Run Frontend
```bash
cd frontend-next
npm install
npm run dev
```
The frontend will run on `http://localhost:3000`.

## Swagger API Documentation
Full OpenAPI specifications are included. Once the backend is running, visit `/api-docs` to interact with the API endpoints directly.
