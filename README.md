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

**FixLanka** connects customers across Sri Lanka with verified technicians in real time. Customers can select a service category, view nearby approved technicians on a live map with driving routes and ETA, inspect completed work portfolios, send instant ringing job alerts, and connect directly via **Call** or **WhatsApp**.

## Key Features

### Customer Experience
- **Authentication:** Local email/password sign-up &amp; login with Sri Lankan `+94` mobile validation, Google Sign-In, JWT security, and per-tab session isolation (`sessionStorage`).
- **12 Service Categories:** Plumbing, Electrical Services, AC &amp; Air Conditioning, Carpentry, Painting, Masonry &amp; Tiling, Appliance Repair, Construction &amp; Renovation, Cleaning Services, Gardening &amp; Landscaping, Vehicle Services, and CCTV &amp; Security Systems.
- **PickMe-Style Live Technician Finder:**
  - High-accuracy live browser GPS detection &amp; reverse geocoding.
  - Real driving route &amp; ETA calculation between the technician and customer using OSRM + Leaflet maps.
  - **View Profile** modal displaying each technician's experience, skills, service categories, and completed work photos (keeping private PII hidden).
  - Direct **Pick &amp; Request** action inside each technician banner, automatic re-scan if declined, and automatic transition to **Activity** when accepted.
- **Direct Contact:** Instant **Call** (`tel:`) and **WhatsApp** (`wa.me`) buttons once a technician accepts a request.

### Verified Technician Experience
- **4-Step Onboarding:** Personal Details, Professional Details, Services &amp; Location across all 9 Sri Lankan provinces &amp; districts, and NIC / Certificate / Work Photo Verification.
- **Live Operations:** Real-time ringing notification bar for incoming customer requests with **Accept Job**, **Decline**, and **Mute** controls.
- **Portfolio &amp; Coverage Map:** Live GPS tracking with 3D vehicle map indicator, red circle markers for worked towns/districts, work history management, and customer Call/WhatsApp buttons.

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
│   ├── src/assets/             # Logos, category icons, illustrations
│   ├── src/components/         # Auth, Dashboard, Finder, Admin components
│   ├── src/constants/          # Shared service categories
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
