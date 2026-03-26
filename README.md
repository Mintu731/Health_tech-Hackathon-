# Health_tech-Hackathon-

Welcome to the comprehensive Disease Surveillance tracking project. This platform allows administrators and healthcare officials to monitor epidemiological data over time, observe case growth across various locations and diseases, track dynamic outbreak severities, and record new patient encounters.

## 🛠️ Technology Stack

The project is structured into two main applications: a backend RESTful API service built with Java/Spring Boot and a sleek, dynamic frontend dashboard built with React and Vite.

### **Frontend** (`disease-dashboard`)
* **Framework:** React + Vite
* **Routing:** standard `react-router-dom`
* **Styling:** Custom CSS with robust CSS variables for thematic UI rendering (Dark glassmorphism/Windows 11 inspired aesthetics)
* **Data Visualization:** `recharts` for Line, Bar, and Pie Charts.
* **Icons:** `lucide-react`

### **Backend** (`disease-surveillance`)
* **Framework:** Spring Boot (Java)
* **Database Management:** Spring Data JPA / Hibernate
* **Database:** MySQL Server (Database name: `healthtech`)
* **Build Tool:** Maven

---

## 🏗️ Architecture & Features

### 1. Alert Center
The most critical feature of the dashboard is the dynamic alert generation based on real mathematical growth. 
The system algorithm groups and plots total disease cases comparing consecutive dates. Alert severities are mapped as:
* **HIGH (Red)**: Growth > 30% 
* **MEDIUM (Yellow)**: Growth > 10%
* **LOW (Green)**: Growth > 0%
* **STABLE (Grey)**: Zero or Negative Growth

### 2. Trends Dashboard
Calculates deep aggregate analytics across state-wide data. You can filter data instantly by `Disease` or `Location`. Shows:
* **Line Charts** tracking case history daily.
* **Bar Charts** detailing top epidemic growth areas dynamically remapping between Growth percentage or Total Case counts if growth is absent.
* **Aggregate Tables** showing total cases computed globally by disease.

### 3. CSV Dataset Upload Engine
In-built capability to bulk upload mass epidemiological patient data. The endpoint automatically deduplicates IDs and scales datasets directly into the core patient repository.

### 4. Patient Registration 
A rigid frontend intake form heavily utilizing required health vitals fields (Age, BP, Heart Rate, Height, Weight) minimizing skipping by entry staff, maintaining structural integrity across records.

---

## 🔒 Security & Admin Authentication

The entire graphical interface is guarded by an initial Windows-inspired authentication gateway to prevent standard users from modifying critical alerts/trends or breaching patient intake systems.

* **Default Username:** `admin`
* **Default Password:** `4525`

**Auto-Logout Engine:**
The frontend natively features an inactivity auto-dropout listener. If a keyboard, mouse, or touch event is not registered within **2 minutes (120 seconds)**, the token expires natively logging the admin out securely to prevent unattended data leaks.

---

## 🚀 How to Run Locally

### Setting up the Backend (Spring Boot / MySQL)
1. Ensure your local MySQL instance is running and has a database named `healthtech`.
2. Configure credentials `spring.datasource.password=4525` inside `application.properties`.
3. Open a terminal inside `disease-surveillance-api/disease-surveillance` and run:
   ```bash
   mvn spring-boot:run
   ```
4. Application boots at `http://localhost:8080`.

### Setting up the Frontend (Vite/React)
1. Open a new terminal instance in `disease-surveillance-dashboard/disease-dashboard`.
2. Install dependencies (First-time setup only):
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Access the web dashboard natively hosted locally at `http://localhost:5175`. (Enter admin password as detailed above).
