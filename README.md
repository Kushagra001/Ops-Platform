# Ops Platform

Manage bookings, inventory, forms, and automation for your service business with a unified, intelligent operating system.

![Ops Platform Preview](./public/project-preview.png)

## Features

- **Unified Dashboard**: At-a-glance view of your business metrics.
- **Secure Authentication**: Powered by Supabase Auth with GitHub integration.
- **Inventory Management**: Track stock levels and manage products.
- **Form Builder**: Create and share public forms to collect customer data.
- **Premium Dark Theme**: Modern, glassmorphic UI with dynamic WebGL background.

## Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) + [Shadcn UI](https://ui.shadcn.com/)
- **Database & Auth**: [Supabase](https://supabase.com/)
- **Graphics**: [OGL](https://github.com/oframe/ogl) (WebGL)
- **Icons**: [Lucide React](https://lucide.dev/)

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- A Supabase project

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/your-username/operations-platform.git
    cd operations-platform
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Configure Environment Variables:**
    Copy the example environment file and update it with your Supabase credentials.
    ```bash
    cp .env.example .env
    ```
    Populate `.env` with:
    ```env
    NEXT_PUBLIC_SUPABASE_URL=your-project-url
    NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
    ```

4.  **Run the Development Server:**
    ```bash
    npm run dev
    ```

    Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

- `src/app`: App Router pages and layouts.
- `src/components`: Reusable UI components.
- `src/lib`: Utilities and Supabase client.
- `src/actions`: Server actions for data mutation.

## Architecture

### System Overview
The Ops Platform is built as a monolithic Next.js application leveraging Server Actions for backend logic and Supabase for data persistence.

-   **Frontend**: Next.js 14 (App Router), React, Tailwind CSS, Shadcn UI.
-   **Backend**: Next.js Server Actions, Prisma ORM.
-   **Database**: PostgreSQL (via Supabase).
-   **Authentication**: Supabase Auth (GitHub OAuth, Email/Password).
-   **State Management**: React Server Components (RSC) & URL state.

### Key Components
-   **`src/app`**: Route handlers and page layouts.
-   **`src/components`**: Reusable UI components (Atomic design).
-   **`src/lib/db.ts`**: Prisma client singleton.
-   **`src/actions`**: Server-side logic for Bookings, Inventory, and Forms.

## Deployment

The application is deployed on [Vercel](https://vercel.com/) for optimal performance with Next.js.

### Steps to Deploy

1.  **Push to GitHub**: Ensure your code is in a generic GitHub repository.
2.  **Import to Vercel**: Connect your repository in the Vercel Dashboard.
3.  **Configure Environment**: Add the following environment variables in Vercel:
    -   `NEXT_PUBLIC_SUPABASE_URL`
    -   `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4.  **Deploy**: Click "Deploy". Vercel will build and serve the app.
5.  **Post-Deployment**: Update your Supabase **Auth Redirect URLs** to include your production URL (e.g., `https://your-app.vercel.app/**`).

**Detailed Guide**: See [DEPLOYMENT.md](./DEPLOYMENT.md) for a step-by-step walkthrough.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FKushagra001%2FOps-Platform)
