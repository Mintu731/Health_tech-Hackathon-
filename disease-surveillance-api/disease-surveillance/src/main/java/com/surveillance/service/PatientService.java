package com.surveillance.service;

import com.surveillance.model.Patient;
import com.surveillance.repository.PatientRepository;
import com.surveillance.util.CsvParserUtil;
import com.opencsv.exceptions.CsvValidationException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.logging.Logger;

@Service
public class PatientService {

    private static final Logger logger = Logger.getLogger(PatientService.class.getName());

    private final PatientRepository patientRepository;
    private final CsvParserUtil csvParserUtil;

    @Autowired
    public PatientService(PatientRepository patientRepository, CsvParserUtil csvParserUtil) {
        this.patientRepository = patientRepository;
        this.csvParserUtil = csvParserUtil;
    }

    // -------------------------------------------------------
    // CSV Upload
    // -------------------------------------------------------

    /**
     * Parse and persist patients from uploaded CSV file.
     * Skips duplicates based on patient_id.
     *
     * @param file the uploaded multipart CSV file
     * @return summary map containing saved, skipped, and total counts
     */
    @Transactional
    public Map<String, Object> uploadAndSaveFromCsv(MultipartFile file) throws IOException, CsvValidationException {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Uploaded file is empty or null.");
        }

        String filename = file.getOriginalFilename();
        if (filename == null || (!filename.endsWith(".csv") && !filename.endsWith(".CSV"))) {
            throw new IllegalArgumentException("Invalid file type. Only .csv files are accepted.");
        }

        List<Patient> parsedPatients = csvParserUtil.parseCsv(file);

        int saved = 0;
        int skipped = 0;
        List<String> skippedIds = new ArrayList<>();

        for (Patient patient : parsedPatients) {
            if (patientRepository.existsByPatientId(patient.getPatientId())) {
                skipped++;
                skippedIds.add(patient.getPatientId());
                logger.info("Skipping duplicate patient_id: " + patient.getPatientId());
            } else {
                patientRepository.save(patient);
                saved++;
            }
        }

        Map<String, Object> summary = new HashMap<>();
        summary.put("totalParsed", parsedPatients.size());
        summary.put("savedCount", saved);
        summary.put("skippedCount", skipped);
        summary.put("skippedPatientIds", skippedIds);
        summary.put("filename", filename);

        logger.info("CSV upload complete. Saved: " + saved + ", Skipped: " + skipped);
        return summary;
    }

    // -------------------------------------------------------
    // Patient CRUD
    // -------------------------------------------------------

    /**
     * Save a single patient. Throws exception if patient_id already exists.
     */
    @Transactional
    public Patient savePatient(Patient patient) {
        if (patient.getPatientId() == null || patient.getPatientId().isEmpty()) {
            throw new IllegalArgumentException("patient_id is required.");
        }
        if (patientRepository.existsByPatientId(patient.getPatientId())) {
            throw new IllegalStateException("Patient with ID '" + patient.getPatientId() + "' already exists.");
        }
        return patientRepository.save(patient);
    }

    /**
     * Get all patients.
     */
    public List<Patient> getAllPatients() {
        return patientRepository.findAll();
    }

    /**
     * Get patient by internal DB id.
     */
    public Optional<Patient> getPatientById(Long id) {
        return patientRepository.findById(id);
    }

    /**
     * Get patient by business patient_id.
     */
    public Optional<Patient> getPatientByPatientId(String patientId) {
        return patientRepository.findByPatientId(patientId);
    }

    /**
     * Get patients filtered by disease.
     */
    public List<Patient> getPatientsByDisease(String disease) {
        return patientRepository.findByDisease(disease);
    }

    /**
     * Get patients filtered by both disease and location.
     */
    public List<Patient> getPatientsByDiseaseAndLocation(String disease, String location) {
        return patientRepository.findByDiseaseAndLocation(disease, location);
    }

    /**
     * Get patients filtered by location.
     */
    public List<Patient> getPatientsByLocation(String location) {
        return patientRepository.findByLocation(location);
    }

    /**
     * Get total patient count.
     */
    public long getTotalCount() {
        return patientRepository.count();
    }

    /**
     * Get all distinct diseases currently in the database.
     */
    public List<String> getDistinctDiseases() {
        return patientRepository.findDistinctDiseases();
    }

    /**
     * Get all distinct locations currently in the database.
     */
    public List<String> getDistinctLocations() {
        return patientRepository.findDistinctLocations();
    }
}
