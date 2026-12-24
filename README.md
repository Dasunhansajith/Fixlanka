<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="fe/src/assets/fixlanka-logo-white.png" />
    <source media="(prefers-color-scheme: light)" srcset="fe/src/assets/fixlanka-logo-navy.png" />
    <img alt="FixLanka Logo" src="fe/src/assets/fixlanka-logo-navy.png" width="140" />
  </picture>
</p>

<h1 align="center">FixLanka</h1>

<p align="center">
  <strong>Sri Lanka's Verified Technician Marketplace &amp; On-Demand Service Platform</strong>
</p>

<p align="center">
  Built with <strong>React + Vite</strong>, <strong>Spring Boot</strong>, <strong>PostgreSQL</strong>, and <strong>Leaflet + OSRM Routing</strong>
</p>

---

## Overview

**FixLanka** connects customers across Sri Lanka with verified technicians in real time. Customers can explore services on the home dashboard, locate nearby approved technicians on a live map with driving routes and ETA, inspect completed work portfolios, send instant ringing job alerts, track work progress, and communicate directly via **Call**, **WhatsApp**, or real-time **Messages** (with text, photos, live camera capture, and file attachments).

## Key Features

### Customer Experience
- **Authentication:** Local email/password sign-up &amp; login with Sri Lankan `+94` mobile validation, Google Sign-In, JWT security, and per-tab session isolation (`sessionStorage`).
- **Home Dashboard &amp; Dynamic Service Categories:** 12 seeded Sri Lankan service categories (Plumbing, Electrical Services, AC &amp; Air Conditioning, Carpentry, Painting, Masonry &amp; Tiling, Appliance Repair, Construction &amp; Renovation, Cleaning Services, Gardening &amp; Landscaping, Vehicle Services, and CCTV &amp; Security Systems) managed dynamically from PostgreSQL — alongside auto-animating promo banners and an interactive **About Us** overview.
- **PickMe-Style Live Technician Finder:**
  - High-accuracy live browser GPS detection &amp; reverse geocoding.
  - Real driving route &amp; ETA calculation between the technician and customer using OSRM + Leaflet maps.
  - **View Profile** modal displaying each technician's experience, skills, service categories, live average rating, and completed work photos (keeping private PII hidden).
  - Direct **Pick &amp; Request** action inside each technician banner, automatic re-scan if declined, and automatic transition to **Activity** when accepted.
- **Live Activity, Ratings &amp; Messaging:** 3-step job progress (`Requested` → `Ongoing Work` → `Done`), completion proof photos, post-completion **Rate &amp; Review** modal (1–5 stars + feedback synced to PostgreSQL), instant **Call** (`tel:`) and **WhatsApp** (`wa.me`) actions, plus unified **Messages** with online status dot, unread badges, **Photo Upload**, live **Take Photo** camera capture, and **File Attachments**.
- **Notifications, Complaints, Account &amp; FAQ:** Newest-first role-aware **Notifications** (including Admin **Platform Broadcasts** and **Complaint/Dispute** status updates), streamlined **Account** settings (**Security &amp; Login**, **Help &amp; Support** with direct `Mail`, `View FAQs`, and **Complaints &amp; Disputes** submission modal with searchable customer/technician selection &amp; category filter, and **Logout**), plus a searchable **20-item FAQ** organized across 6 filter tabs.

### Verified Technician Experience
- **4-Step Onboarding:** Personal Details, Professional Details, Services &amp; Location across all 9 Sri Lankan provinces &amp; districts, and NIC / Certificate / Work Photo Verification.
- **Live Operations, Dual-Role Booking &amp; Job Limits:** Real-time ringing notification bar for incoming customer requests (**Accept Job**, **Decline**, **Mute**), up to **3 concurrent ongoing jobs**, mandatory proof photo capture/upload before marking any job complete, and the ability for verified technicians to also hire other technicians (with backend self-booking protection).
- **Portfolio, Live Rating, Coverage Map &amp; Chat:** Header **average rating &amp; review count** micro-pill under the technician's name computed from published PostgreSQL reviews, live GPS tracking with 3D vehicle map indicator, red circle markers for worked towns/districts, synced mobile profile updates, direct customer Call/WhatsApp links, and real-time **Messages** with photo/camera/file sharing.

### Admin Portal
- **01. Dashboard:** Live PostgreSQL KPIs, **Registered Technicians by Service Category** cards with counts, and live **Customer Technician Picks &amp; Purchases** records.
- **02. People Management:** Review NIC documents &amp; approve/reject technician applications, filter verified technicians by service category, and manage user roles.
- **03. Service Management:** Add, hide/unhide, and delete **Service Categories** (with custom uploaded square icons) in a compact 6-column grid, plus **Service Locations** with per-province and per-district two-button **Active / Deactive** toggles persisted in PostgreSQL.
- **04. Marketplace Operations:** Live **Service Requests &amp; Customer Picks** and **Booking Management** tables with search and `Asia/Colombo` date filters (**Quotes Management** removed).
- **05. Trust &amp; Communication:** Real PostgreSQL **Reviews &amp; Ratings** moderation table, live **Complaints &amp; Disputes** resolution workflow (triggers user/technician notifications on submit, under review, and resolve), and **Send Platform Broadcast** announcements targeted to All Users, Verified Technicians, Pending Technicians, or Customers Only.
- **06–07. Reports &amp; Activity Logs:** Reports/analytics with CSV export and real-time PostgreSQL **Admin Activity Logs** showing the latest **10** records by default with search and `Asia/Colombo` date filtering to reveal older logs.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 19, Vite 8, Leaflet (`leaflet`), `oxlint` |
| **Backend** | Java 17, Spring Boot 4.2.0, Spring Security, Spring Data JPA, JJWT `0.12.6` |
| **Database** | PostgreSQL |
| **Mapping &amp; Routing** | Leaflet, OSRM Driving Route API, OpenStreetMap Nominatim |

---

## Project Structure

```text
FIXLANKA/
├── be/                         # Spring Boot backend API (port 8082)
│   ├── src/main/java/com/fixlanka/
│   │   ├── config/             # SecurityConfig & data initializers
│   │   ├── controller/         # REST APIs (Auth, Technicians, Jobs, Categories, Locations, Disputes, Broadcasts, Admin)
│   │   ├── dto/                # Request/response DTOs
│   │   ├── entity/             # JPA entities (including ServiceCategory, ServiceLocation, JobReview, DisputeReport, BroadcastNotification)
│   │   ├── repository/         # Spring Data JPA repositories
│   │   └── service/            # Business logic services
│   ├── src/main/resources/application.properties
│   └── pom.xml
├── fe/                         # React + Vite frontend
│   ├── src/assets/             # Logos, category icons, banners, About Us & onboarding visuals
│   ├── src/components/         # Auth, Dashboard, Finder, Messages, Notifications, Complaints, FAQ, Admin
│   ├── src/constants/          # Shared service categories & Sri Lankan provinces/districts
│   ├── src/utils/              # Auth storage, GPS/location, notifications, image/camera & phone helpers
│   └── package.json
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites
- **Java 17+**
- **Node.js 18+** &amp; **npm**
- **PostgreSQL** running locally on port `5432` with database `fixlanka`

### 1. Database Setup
```sql
CREATE DATABASE fixlanka;
```

Update PostgreSQL credentials if needed in [`be/src/main/resources/application.properties`](be/src/main/resources/application.properties).

### 2. Run Backend (`be/`, port `8082`)
```powershell
cd be
./mvnw spring-boot:run
```

Run backend tests:
```powershell
cd be
./mvnw test
```

### 3. Run Frontend (`fe/`)
Copy [`fe/.env.example`](fe/.env.example) to `fe/.env` and set your Google OAuth Client ID if using Google Sign-In:
```env
VITE_API_BASE_URL=http://localhost:8082
VITE_GOOGLE_CLIENT_ID=your-google-oauth-client-id.apps.googleusercontent.com
```

Install dependencies and start Vite dev server:
```powershell
cd fe
npm install
npm run dev
```

Lint and build frontend:
```powershell
cd fe
npm run lint
npm run build
```
