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
- **Home Dashboard &amp; 12 Service Categories:** Plumbing, Electrical Services, AC &amp; Air Conditioning, Carpentry, Painting, Masonry &amp; Tiling, Appliance Repair, Construction &amp; Renovation, Cleaning Services, Gardening &amp; Landscaping, Vehicle Services, and CCTV &amp; Security Systems — alongside auto-animating promo banners and an interactive **About Us** overview.
- **PickMe-Style Live Technician Finder:**
  - High-accuracy live browser GPS detection &amp; reverse geocoding.
  - Real driving route &amp; ETA calculation between the technician and customer using OSRM + Leaflet maps.
  - **View Profile** modal displaying each technician's experience, skills, service categories, and completed work photos (keeping private PII hidden).
  - Direct **Pick &amp; Request** action inside each technician banner, automatic re-scan if declined, and automatic transition to **Activity** when accepted.
- **Live Activity &amp; Messaging:** 3-step job progress (`Requested` → `Ongoing Work` → `Done`), completion proof photos, instant **Call** (`tel:`) and **WhatsApp** (`wa.me`) actions, plus unified **Messages** with online status dot, unread badges, **Photo Upload**, live **Take Photo** camera capture, and **File Attachments**.
- **Notifications, Account &amp; FAQ:** Newest-first role-aware **Notifications**, streamlined **Account** settings (**Security &amp; Login**, **Help &amp; Support** with direct `Mail` &amp; `View FAQs`, and **Logout**), and a searchable **20-item FAQ** organized across 6 filter tabs.

### Verified Technician Experience
- **4-Step Onboarding:** Personal Details, Professional Details, Services &amp; Location across all 9 Sri Lankan provinces &amp; districts, and NIC / Certificate / Work Photo Verification.
- **Live Operations &amp; Job Limits:** Real-time ringing notification bar for incoming customer requests (**Accept Job**, **Decline**, **Mute**), up to **3 concurrent ongoing jobs**, and mandatory proof photo capture/upload before marking any job complete.
- **Portfolio, Coverage Map &amp; Chat:** Live GPS tracking with 3D vehicle map indicator, red circle markers for worked towns/districts, synced mobile profile updates, direct customer Call/WhatsApp links, and real-time **Messages** with photo/camera/file sharing.

### Admin Portal
- **01. Dashboard:** Live PostgreSQL KPIs, **Registered Technicians by Service Category** (12 category cards with counts), and live **Customer Technician Picks &amp; Purchases** records.
- **02. People Management:** Review NIC documents &amp; approve/reject technician applications, filter verified technicians by service category, manage user roles.
- **03–07. Operations &amp; Logs:** Live service requests &amp; bookings, reports/analytics with CSV export, and real-time admin activity logs.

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
│   ├── src/main/resources/application.properties
│   └── pom.xml
├── fe/                         # React + Vite frontend
│   ├── src/assets/             # Logos, category icons, banners, About Us & onboarding visuals
│   ├── src/components/         # Auth, Dashboard, Finder, Messages, Notifications, FAQ, Admin
│   ├── src/constants/          # Shared service categories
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
