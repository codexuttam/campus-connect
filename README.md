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
- **Home Dashboard (`/(tabs)/index`)**: Responsive 3-column desktop layout (12-item Left Sidebar, maroon diamond welcome banner, inline post composer, 6 feed tabs, Right Sidebar widgets) and 5-tab mobile navigation.
- **Explore & Discovery (`/(tabs)/explore`)**: 2×2 campus bento grid, trending projects, verified scholars, official societies (`CommunityDetailsModal`), and NIU Book Exchange.
- **Create (`/(tabs)/create`)**: 3-way switcher for **Post**, **Launch Project**, and **Book / Sell**.
- **Direct Messages (`/(tabs)/chats`)**: Responsive two-panel desktop messaging interface with Book Exchange listing preview banners, quick campus replies, and a `+ New` verified peer picker.
- **NIU Book Exchange (`/marketplace`)**: 2-column responsive grid, ₹ pricing, multi-step listing form with camera/gallery picker & safe campus meetup spots, saved listings, drafts, seller blocking, and spam prevention.
- **Campus Modules Hub (`/campus/[module]`)**: Hackathons (Listings, Details, Team Management, Find Teammates), Events & Session Schedules, Webinars & Speaker Cards, Communities & Create Community, Career Opportunities, Academic Resources, Lost & Found reporter, My College, and Help Center.
- **Profile, Activity & Bookmarks (`/(tabs)/profile`, `/notifications`, `/saved-bookmarks`)**: Live counters, bio/safety settings modal, blocked sellers manager, and persisted activity center.

### 3. Admin Portal (`/admin`)
- 14 interactive administrative sections: **Dashboard** (KPIs, activity chart, engagement donut), **User Management** (ERP search, live role switcher & status toggle), **Student ERP Verification**, **Post Moderation** & **Book Exchange Moderation** (`Pending / Approved / Rejected` queues), **Communities**, **Hackathons**, **Webinars**, **Events & Sessions**, **Registrations** (`Open / Closed` toggle & CSV export), **Announcements** (live broadcast publisher), **Reports**, **Roles & Permissions**, and **Settings** — all persisted locally via `AsyncStorage`.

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
npx tsc --noEmit

# Start Expo dev server (Web, iOS, Android)
npx expo start
```

Open `http://localhost:8081` in your browser for the responsive desktop/mobile web preview, or scan the QR code in Expo Go.
