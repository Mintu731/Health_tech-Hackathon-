package com.surveillance.controller;

import com.surveillance.model.ApiResponse;
import com.surveillance.model.Patient;
import com.surveillance.service.PatientService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.logging.Logger;

/**
 * REST Controller for Patient management.
 *
 * Endpoints:
 *   POST /patients              — Save a single patient
 *   GET  /patients              — Get all patients (with optional filters)
 *   GET  /patients/{id}         — Get patient by DB id
 *   GET  /patients/pid/{pid}    — Get patient by patient_id field
 *   GET  /patients/diseases     — List distinct diseases in DB
 *   GET  /patients/locations    — List distinct locations in DB
 *   GET  /patients/stats        — Quick stats summary
 */
@RestController
@RequestMapping("/patients")
@CrossOrigin(origins = "*")
public class PatientController {

    private static final Logger logger = Logger.getLogger(PatientController.class.getName());

    private final PatientService patientService;

    @Autowired
    public PatientController(PatientService patientService) {
        this.patientService = patientService;
    }

    /**
     * POST /patients
     * Save a single patient record.
     */
    @PostMapping
    public ResponseEntity<ApiResponse<Patient>> savePatient(@RequestBody Patient patient) {
        logger.info("Save patient request: " + (patient != null ? patient.getPatientId() : "null"));

        if (patient == null) {
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Request body is missing."));
        }

        try {
            Patient saved = patientService.savePatient(patient);
            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Patient saved successfully.", saved));

        } catch (IllegalArgumentException e) {
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));

        } catch (IllegalStateException e) {
            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body(ApiResponse.error(e.getMessage()));

        } catch (Exception e) {
            logger.severe("Error saving patient: " + e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Could not save patient: " + e.getMessage()));
        }
    }

    /**
     * GET /patients
     * Retrieve all patients, with optional ?disease= or ?location= filter.
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<Patient>>> getAllPatients(
            @RequestParam(value = "disease", required = false) String disease,
            @RequestParam(value = "location", required = false) String location) {

        List<Patient> patients;

        if (disease != null && !disease.isEmpty() && location != null && !location.isEmpty()) {
            // Both filters — use dedicated repository query to avoid retainAll reference-equality bug
            patients = patientService.getPatientsByDiseaseAndLocation(disease, location);
            return ResponseEntity.ok(ApiResponse.success(
                    "Patients filtered by disease '" + disease + "' and location '" + location + "'.", patients));
        }

        if (disease != null && !disease.isEmpty()) {
            patients = patientService.getPatientsByDisease(disease);
            return ResponseEntity.ok(ApiResponse.success(
                    "Patients filtered by disease: " + disease, patients));
        }

        if (location != null && !location.isEmpty()) {
            patients = patientService.getPatientsByLocation(location);
            return ResponseEntity.ok(ApiResponse.success(
                    "Patients filtered by location: " + location, patients));
        }

        patients = patientService.getAllPatients();
        return ResponseEntity.ok(ApiResponse.success(
                "All patients retrieved. Total: " + patients.size(), patients));
    }

    /**
     * GET /patients/{id}
     * Get patient by internal database ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Patient>> getPatientById(@PathVariable Long id) {
        Optional<Patient> patient = patientService.getPatientById(id);

        if (patient.isPresent()) {
            return ResponseEntity.ok(ApiResponse.success("Patient found.", patient.get()));
        } else {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Patient with ID " + id + " not found."));
        }
    }

    /**
     * GET /patients/pid/{patientId}
     * Get patient by business patient_id field.
     */
    @GetMapping("/pid/{patientId}")
    public ResponseEntity<ApiResponse<Patient>> getPatientByPatientId(@PathVariable String patientId) {
        Optional<Patient> patient = patientService.getPatientByPatientId(patientId);

        if (patient.isPresent()) {
            return ResponseEntity.ok(ApiResponse.success("Patient found.", patient.get()));
        } else {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Patient with patient_id '" + patientId + "' not found."));
        }
    }

    /**
     * GET /patients/diseases
     * List all distinct diseases recorded in the database.
     */
    @GetMapping("/diseases")
    public ResponseEntity<ApiResponse<List<String>>> getDistinctDiseases() {
        List<String> diseases = patientService.getDistinctDiseases();
        return ResponseEntity.ok(ApiResponse.success(
                "Distinct diseases found: " + diseases.size(), diseases));
    }

    /**
     * GET /patients/locations
     * List all distinct locations recorded in the database.
     */
    @GetMapping("/locations")
    public ResponseEntity<ApiResponse<List<String>>> getDistinctLocations() {
        List<String> locations = patientService.getDistinctLocations();
        return ResponseEntity.ok(ApiResponse.success(
                "Distinct locations found: " + locations.size(), locations));
    }

    /**
     * GET /patients/stats
     * Quick summary statistics of patient data.
     */
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getStats() {
        // Fetch once and reuse — avoids 4 redundant DB round-trips
        List<String> diseases = patientService.getDistinctDiseases();
        List<String> locations = patientService.getDistinctLocations();

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalPatients", patientService.getTotalCount());
        stats.put("distinctDiseases", diseases.size());
        stats.put("distinctLocations", locations.size());
        stats.put("diseases", diseases);
        stats.put("locations", locations);

        return ResponseEntity.ok(ApiResponse.success("Patient statistics retrieved.", stats));
    }
}
