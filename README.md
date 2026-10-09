# EduTrack

A learning platform built with Next.js and TypeScript as a frontend training project.

Users can explore courses, watch lessons, track progress, write notes, view assignments, and manage their learning schedule.

## Features

- Demo account registration, sign-in, and sign-out.
- Dashboard with learning progress and upcoming activities.
- Course search, filtering, sorting, and enrollment.
- Course details, lesson navigation, and video playback.
- Lesson completion tracking.
- Playback speed preferences and browser-based video resume.
- Lesson notes with create, update, and delete actions.
- Assignment details and submission history.
- Calendar with month navigation and day selection.
- Profile editing and playback settings.
- Responsive navigation and layouts.
- Loading, empty, and error states.
- Page entrance animations that respect reduced-motion preferences.

## Tech Stack

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- TanStack Query
- React Hook Form
- Zod
- JSON Server API
- Vercel

## Run Locally

Clone the repository:

```bash
git clone https://github.com/yara5jaber-debug/edutrack.git
cd edutrack
```

Install dependencies:

```bash
npm ci
```

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_API_URL=https://edutrack-api-s3gp.onrender.com
```

Start the development server:

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

The application requires an available API with compatible data.

## Available Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run typecheck` | Generate route types and check TypeScript |
| `npm run lint` | Run ESLint |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |

To run the production version locally:

```bash
npm run build
npm run start
```

## Project Structure

| Directory | Purpose |
| --- | --- |
| `src/app` | Routes, layouts, and page boundaries |
| `src/components` | UI components organized by feature |
| `src/hooks` | Data queries, mutations, and browser preferences |
| `src/services` | API operations |
| `src/lib` | API utilities, session helpers, and validation |
| `src/types` | Shared TypeScript types |

The `(auth)` route group contains authentication pages.

The `(app)` route group contains the learning platform pages.

## API Handling

The shared API helper handles HTTP errors, request timeouts, and invalid JSON responses.

TanStack Query manages client-side server data and cache updates.

Queries use a limited retry policy. Mutations do not retry automatically.

## Demo Limitations

This project demonstrates frontend workflows using a mock API.

- Authentication uses password comparison and a demo user-ID cookie.
- Passwords are stored as plain text in the mock API.
- The demo session does not provide secure authentication or authorization.
- Use test credentials only.
- Lesson completion is stored on shared lesson records, rather than separately for each user.
- Assignment submissions store file metadata; file contents are not uploaded.
- Playback speed and resume positions are stored in the current browser.
- Duplicate-email checks are client-side and cannot prevent concurrent registrations.
- Data persistence depends on the API hosting configuration.

A production application would require secure backend authentication,
server-side authorization, per-user progress, and file storage.

## Deployment

The frontend is deployed on Vercel from the GitHub repository.

Configure `NEXT_PUBLIC_API_URL` in the deployment environment before building.

## Project Background

EduTrack started as a mentor-guided recreation of a reference learning platform.
The interface and interactions were later adjusted as part of the learning process.