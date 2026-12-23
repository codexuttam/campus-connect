# NIU Connect — Your Campus. Your Community.

A luxury-academic college social networking, collaboration, and book exchange platform built for **Noida International University** using **Expo**, **React Native**, **Expo Router**, **TypeScript**, **TanStack Query**, and **Zustand**.

---

## Visual Identity

- **Deep Maroon:** `#641426`
- **Burgundy:** `#861E35`
- **Wine Red:** `#9F3048`
- **Silver / Light Silver:** `#C8C9CE` / `#E8E8EC`
- **Pure White / Background:** `#FFFFFF` / `#F7F7F9`
- **Primary Text:** `#202027`
- **Typography:** DM Sans & Lora editorial headings

---

## Platform Portals & Modules

### 1. Public Website (`/landing`)
- Landing Page hero with diamond accents & NIU campus showcase
- Interactive tabs for **Features**, **Communities Preview**, **Events Preview**, **About NIU Connect**, **Log In**, **Sign Up**, and **Forgot Password**

### 2. Student Experience (`/(tabs)` & `/campus/*`)
- **Home Dashboard (`/(tabs)/index`)**: Responsive 3-column desktop layout (12-item Left Sidebar, maroon diamond welcome banner, inline post & **2–4 option Campus Poll** composer, **NIU Buddy** campus assistant, 6 feed tabs, Right Sidebar widgets) and 5-tab mobile navigation.
- **Global Command Palette (`Cmd/Ctrl + K`)**: Instant keyboard navigation across all Student, Action, and Portal views on web.
- **Explore & Discovery (`/(tabs)/explore`)**: 2×2 campus bento grid, trending projects, verified NIU scholars, official societies (`CommunityDetailsModal`), and NIU Book Exchange.
- **Peer Student Dossiers (`/student/[id]`)**: Shareable verified student profiles linked from Feed, Post Details, Explore, Hackathons, and Book Exchange seller cards.
- **Create (`/(tabs)/create`)**: 3-way switcher for **Post**, **Launch Project** (with one-tap NIU starter templates), and **Book / Sell**.
- **Direct Messages (`/(tabs)/chats`)**: Responsive two-panel desktop messaging interface with live inbox search, filter tab counts, mark-all-read, Book Exchange listing preview banners, prefilled quick-inquiry drafts, and a `+ New` verified peer picker.
- **NIU Book Exchange (`/marketplace`)**: 2-column responsive grid, `₹` pricing, `Under ₹500` quick filter, multi-step listing form with camera/gallery picker & verified NIU campus pickup zones, Seller Insights strip, saved availability summary, seller blocking, and spam prevention.
- **Campus Modules Hub (`/campus/[module]`)**: Hackathons (Listings, Details, live Team Management roster, role-filtered Teammate Finder & role request composer), Events Calendar date strip & **Digital NIU Event Pass** modal, Webinars with **Ask Speaker (Q&A)** drawer, searchable Communities, ERP Career Application tracking, filterable/bookmarkable Academic Resources (PYQs), Lost & Found claim tracking, and NIU Campus Desks directory.
- **Profile, Activity & Bookmarks (`/(tabs)/profile`, `/notifications`, `/saved-bookmarks`)**: **Verified NIU Digital Student ID Card** modal, Dossier Strength progress meter, editable Skills & Interests chips, unread-filterable Activity Center, and Saved Bookmarks with poll voting.

### 3. Admin Portal (`/admin`)
- 14 interactive administrative sections modularized under `features/admin/`: **Dashboard**, **User Management**, **Student ERP Verification** (including bulk Verify All Pending), **Post Moderation** & **Book Exchange Moderation**, **Communities**, **Hackathons**, **Webinars**, **Events & Sessions**, **Registrations**, **Announcements**, **Reports** (real `.csv` downloads + **Live Moderation & Audit Log**), **Roles & Permissions**, and **Settings** — all persisted locally via `AsyncStorage`.

---

## Backend-Ready Foundation
- [`services/apiClient.ts`](services/apiClient.ts): Typed HTTP client with automatic Bearer token injection and error normalization.
- [`supabase/schema.sql`](supabase/schema.sql): PostgreSQL / Supabase schema with campus-scoped Row-Level Security (RLS) and full-text search indexes.

---

## Getting Started

```bash
# Install dependencies
npm install

# Run TypeScript checks
npm run typecheck

# Run automated unit tests
npm test

# Start Expo dev server (Web, iOS, Android)
npx expo start
```

### CI & Release Builds
- **GitHub Actions CI (`.github/workflows/ci.yml`)**: Automatically runs `npm run typecheck` and `npm test` on every push and pull request to `main`.
- **EAS Build (`eas.json`)**: Preconfigured `development`, `preview` (Android APK), and `production` profiles via `npx eas-cli@latest build --profile preview`.

Open `http://localhost:8081` in your browser for the responsive desktop/mobile web preview, or scan the QR code in Expo Go.
