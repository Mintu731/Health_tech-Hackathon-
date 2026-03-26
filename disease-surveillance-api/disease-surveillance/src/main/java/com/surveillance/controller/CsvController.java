package com.surveillance.controller;

import com.surveillance.model.ApiResponse;
import com.surveillance.service.PatientService;
import com.opencsv.exceptions.CsvValidationException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;
import java.util.logging.Logger;

/**
 * REST Controller for CSV file upload and processing.
 *
 * Endpoints:
 *   POST /csv/upload  — Upload and parse a CSV file of patient records
 */
@RestController
@RequestMapping("/csv")
@CrossOrigin(origins = "*")
public class CsvController {

    private static final Logger logger = Logger.getLogger(CsvController.class.getName());

    private final PatientService patientService;

    @Autowired
    public CsvController(PatientService patientService) {
        this.patientService = patientService;
    }

    /**
     * POST /csv/upload
     *
     * Upload a CSV file containing patient data.
     * The file is parsed and patients are stored in the database.
     * Duplicate patient IDs are skipped automatically.
     *
     * @param file the multipart CSV file
     * @return upload summary (total parsed, saved, skipped)
     */
    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Map<String, Object>>> uploadCsv(
            @RequestParam("file") MultipartFile file) {

        logger.info("Received CSV upload request. File: " +
                (file != null ? file.getOriginalFilename() : "null"));

        if (file == null || file.isEmpty()) {
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("No file provided or file is empty. Please upload a valid CSV file."));
        }

        try {
            Map<String, Object> summary = patientService.uploadAndSaveFromCsv(file);

            String message = String.format(
                    "CSV uploaded successfully. Parsed: %s, Saved: %s, Skipped: %s",
                    summary.get("totalParsed"),
                    summary.get("savedCount"),
                    summary.get("skippedCount")
            );

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(ApiResponse.success(message, summary));

        } catch (IllegalArgumentException e) {
            logger.warning("CSV upload validation error: " + e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Validation error: " + e.getMessage()));

        } catch (IOException e) {
            logger.severe("CSV upload IO error: " + e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.UNPROCESSABLE_ENTITY)
                    .body(ApiResponse.error("Failed to read CSV file: " + e.getMessage()));

        } catch (CsvValidationException e) {
            logger.severe("CSV parse error: " + e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.UNPROCESSABLE_ENTITY)
                    .body(ApiResponse.error("CSV format error: " + e.getMessage()));

        } catch (Exception e) {
            logger.severe("Unexpected error during CSV upload: " + e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("An unexpected error occurred: " + e.getMessage()));
        }
    }
}
