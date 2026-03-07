# LiveChat

A modern, real-time chat application built with Next.js, Convex, and Clerk.

## Features

- **Real-time Messaging**: Instant message delivery and syncing across devices using [Convex](https://convex.dev/).
- **Authentication**: Secure user sign-up, login, and session management powered by [Clerk](https://clerk.com/).
- **Live Presence**: Real-time green dot indicators show when other users are currently online and have the app open.
- **Smart Typing Indicators**: iMessage-style animated bouncing dots appear instantly when someone is typing.
- **Unread Badges & Read Receipts**: Sidebar badges show unread message counts that automatically clear when a conversation is opened.
- **Smart Auto-scroll**: Automatically scrolls to the newest messages if you're at the bottom of the chat. If you're reading older messages, a floating "↓ New messages" button appears instead of interrupting your reading.
- **Responsive Layout**: A fluid, app-like layout that works beautifully on both desktop and mobile devices. Built entirely with [Tailwind CSS v4](https://tailwindcss.com/).

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Database & Real-time Sync**: Convex
- **Authentication**: Clerk
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React
- **React**: React 19

## Getting Started

1. **Clone the repository and install dependencies:**

   ```bash
   npm install
   ```

2. **Set up Environment Variables:**
   Create a `.env.local` file in the root directory and add your Clerk and Convex keys:

   ```env
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_pub_key
   CLERK_SECRET_KEY=your_clerk_secret_key

   CONVEX_DEPLOYMENT=your_convex_deployment
   NEXT_PUBLIC_CONVEX_URL=your_convex_url
   ```

3. **Start the Development Servers:**
   You will need two terminal windows.

   Terminal 1 (Start the Next.js frontend):

   ```bash
   npm run dev
   ```

   Terminal 2 (Start the Convex backend sync):

   ```bash
   npx convex dev
   ```

4. **Open the App:**
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment

This app is ready to be deployed on Vercel. Don't forget to push your Convex functions to production using `npx convex deploy` and set your environment variables in your Vercel project settings.
