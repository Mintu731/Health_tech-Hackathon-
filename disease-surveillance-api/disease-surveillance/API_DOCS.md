# Disease Surveillance System — API Documentation

## Tech Stack
- **Spring Boot 3.2.0**
- **MySQL 8.x**
- **OpenCSV 5.9**
- **Apache Commons CSV 1.10**
- **Java 17**
- **No Lombok** (all getters/setters written manually)

---

## Setup Instructions

### 1. Create MySQL Database
```sql
CREATE DATABASE disease_surveillance_db;
```

### 2. Configure `application.properties`
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/healthtech
spring.datasource.username=root
spring.datasource.password=4525
```

### 3. Build & Run
```bash
mvn clean install
mvn spring-boot:run
```

The app runs on: `http://localhost:8080`

---

## Project Structure
```
src/main/java/com/surveillance/
├── DiseaseSurveillanceApplication.java   ← Main entry point
├── controller/
│   ├── CsvController.java                ← POST /csv/upload
│   ├── PatientController.java            ← GET /patients
│   ├── TrendController.java              ← GET /trend/diseases
│   └── AlertController.java             ← GET /alerts
├── service/
│   ├── PatientService.java
│   ├── TrendAnalysisService.java
│   └── AlertService.java
├── repository/
│   └── PatientRepository.java
├── model/
│   ├── Patient.java                      ← JPA Entity (no Lombok)
│   ├── TrendResult.java
│   ├── AlertResult.java
│   └── ApiResponse.java                  ← Generic wrapper
└── util/
    ├── CsvParserUtil.java
    ├── EquipmentRecommendationUtil.java
    └── GlobalExceptionHandler.java
```

---

## API Reference

### Base URL: `http://localhost:8080`

---

## 1. CSV Upload

### `POST /csv/upload`
Upload a CSV file of patient records. Duplicate `patient_id` entries are skipped.

**Request:**
```
Content-Type: multipart/form-data
Parameter: file (CSV file)
```

**CSV Headers Required:**
```
patient_id, name, age, gender, height, weight, location, bp, heart_rate,
symptom_1, symptom_2, symptom_3, disease, date, severity
```

**Supported date formats:** `yyyy-MM-dd`, `dd/MM/yyyy`, `MM/dd/yyyy`, `dd-MM-yyyy`

**Example with curl:**
```bash
curl -X POST http://localhost:8080/csv/upload \
  -F "file=@sample_patients.csv"
```

**Success Response (201 Created):**
```json
{
  "success": true,
  "message": "CSV uploaded successfully. Parsed: 25, Saved: 25, Skipped: 0",
  "data": {
    "filename": "sample_patients.csv",
    "totalParsed": 25,
    "savedCount": 25,
    "skippedCount": 0,
    "skippedPatientIds": []
  },
  "timestamp": "2024-01-15T10:30:00"
}
```

---

## 2. Patient API

### `POST /patients`
Save a single patient.

**Request Body:**
```json
{
  "patientId": "P100",
  "name": "Arjun Reddy",
  "age": 35,
  "gender": "Male",
  "height": 175.0,
  "weight": 78.0,
  "location": "Hyderabad",
  "bp": "120/80",
  "heartRate": 76,
  "symptom1": "Fever",
  "symptom2": "Headache",
  "symptom3": "Rash",
  "disease": "Dengue",
  "date": "2024-01-15",
  "severity": "HIGH"
}
```

**Success Response (201 Created):**
```json
{
  "success": true,
  "message": "Patient saved successfully.",
  "data": { ...patient object... },
  "timestamp": "2024-01-15T10:31:00"
}
```

---

### `GET /patients`
Get all patients. Supports optional filters.

**Query Parameters:**
| Parameter  | Type   | Description                    |
|------------|--------|--------------------------------|
| `disease`  | String | Filter by disease name         |
| `location` | String | Filter by location             |

**Examples:**
```bash
# All patients
curl http://localhost:8080/patients

# Filter by disease
curl http://localhost:8080/patients?disease=Dengue

# Filter by location
curl http://localhost:8080/patients?location=Hyderabad
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "All patients retrieved. Total: 25",
  "data": [ ...array of patients... ],
  "timestamp": "2024-01-15T10:32:00"
}
```

---

### `GET /patients/{id}`
Get patient by database ID.

```bash
curl http://localhost:8080/patients/1
```

---

### `GET /patients/pid/{patientId}`
Get patient by business `patient_id`.

```bash
curl http://localhost:8080/patients/pid/P001
```

---

### `GET /patients/stats`
Get quick summary statistics.

```bash
curl http://localhost:8080/patients/stats
```

**Response:**
```json
{
  "success": true,
  "message": "Patient statistics retrieved.",
  "data": {
    "totalPatients": 25,
    "distinctDiseases": 4,
    "distinctLocations": 5,
    "diseases": ["Dengue", "Malaria", "Respiratory", "Chikungunya"],
    "locations": ["Hyderabad", "Chennai", "Mumbai", "Bangalore"]
  }
}
```

---

### `GET /patients/diseases`
List all distinct diseases in the database.

```bash
curl http://localhost:8080/patients/diseases
```

---

### `GET /patients/locations`
List all distinct locations in the database.

```bash
curl http://localhost:8080/patients/locations
```

---

## 3. Trend Analysis

### `GET /trend/diseases`
Returns disease trend analysis grouped by disease, location, and date.

**Growth Rate Formula:**
```
growthRate = (current - previous) / previous * 100
```

**Query Parameters:**
| Parameter   | Type   | Description                              |
|-------------|--------|------------------------------------------|
| `minGrowth` | Double | Return only trends above this growth %   |

**Examples:**
```bash
# All trends
curl http://localhost:8080/trend/diseases

# Only trends with growth > 30%
curl http://localhost:8080/trend/diseases?minGrowth=30
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Disease trend analysis complete. Total records: 20",
  "data": [
    {
      "disease": "Dengue",
      "location": "Hyderabad",
      "date": "2024-01-10",
      "currentCount": 3,
      "previousCount": null,
      "growthRate": null
    },
    {
      "disease": "Dengue",
      "location": "Hyderabad",
      "date": "2024-01-11",
      "currentCount": 2,
      "previousCount": 3,
      "growthRate": -33.33
    },
    {
      "disease": "Dengue",
      "location": "Hyderabad",
      "date": "2024-01-12",
      "currentCount": 5,
      "previousCount": 2,
      "growthRate": 150.0
    }
  ]
}
```

> **Note:** First record per group has `growthRate: null` (no previous period to compare).

---

## 4. Alert System

### `GET /alerts`
Returns **HIGH** alerts where disease growth rate exceeds **30%**.

Includes equipment recommendations per disease:

| Disease       | Recommended Equipment                                 |
|---------------|-------------------------------------------------------|
| Dengue        | Platelet Transfusion Units, CBC Kits, IV Drip Sets    |
| Malaria        | Rapid Diagnostic Test Kits (RDT), Microscopy Slides  |
| Respiratory   | Oxygen Concentrators, Pulse Oximeters, Nebulizers    |
| COVID         | Oxygen Concentrators, PPE Kits, RT-PCR Test Kits     |
| Cholera       | ORS, IV Fluids, Water Purification Tablets           |
| Others        | General Diagnostic Equipment, First Aid Kits         |

```bash
curl http://localhost:8080/alerts
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "⚠ 3 HIGH alert(s) detected! Immediate attention required.",
  "data": [
    {
      "disease": "Dengue",
      "location": "Hyderabad",
      "date": "2024-01-12",
      "growthRate": 150.0,
      "alertLevel": "HIGH",
      "message": "⚠ HIGH ALERT: Dengue cases in Hyderabad have surged by 150.00%. Immediate action required!",
      "equipmentRecommendation": "Platelet Transfusion Units, Complete Blood Count Kits, IV Drip Sets"
    }
  ]
}
```

---

### `GET /alerts/all`
Returns alerts for ALL trends (HIGH, MEDIUM, LOW, STABLE).

```bash
curl http://localhost:8080/alerts/all
```

**Alert Levels:**
| Level  | Condition         |
|--------|-------------------|
| HIGH   | growth > 30%      |
| MEDIUM | growth > 10%      |
| LOW    | growth > 0%       |
| STABLE | growth ≤ 0% or no previous data |

---

### `GET /alerts/high`
Alias for `GET /alerts` — explicit HIGH alert endpoint.

```bash
curl http://localhost:8080/alerts/high
```

---

## Error Responses

All errors follow the same `ApiResponse` structure:

```json
{
  "success": false,
  "message": "Error description here",
  "data": null,
  "timestamp": "2024-01-15T10:35:00"
}
```

| HTTP Code | Meaning                             |
|-----------|-------------------------------------|
| 400       | Bad request / validation error      |
| 404       | Resource not found                  |
| 409       | Conflict (duplicate patient_id)     |
| 413       | File too large (>50MB)              |
| 422       | Unprocessable CSV                   |
| 500       | Internal server error               |

---

## Sample CSV Download

A sample CSV file `sample_patients.csv` is included in the project root.  
Use it to test the `/csv/upload` endpoint immediately after startup.

---

## Postman Collection (Quick Test)

Import the following requests into Postman:

1. **Upload CSV** — `POST http://localhost:8080/csv/upload` (form-data, key=`file`)
2. **Get All Patients** — `GET http://localhost:8080/patients`
3. **Get Trends** — `GET http://localhost:8080/trend/diseases`
4. **Get HIGH Alerts** — `GET http://localhost:8080/alerts`
5. **Get All Alerts** — `GET http://localhost:8080/alerts/all`
6. **Patient Stats** — `GET http://localhost:8080/patients/stats`
