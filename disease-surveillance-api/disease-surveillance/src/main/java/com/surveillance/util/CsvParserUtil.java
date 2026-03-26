package com.surveillance.util;

import com.opencsv.CSVReader;
import com.opencsv.exceptions.CsvValidationException;
import com.surveillance.model.Patient;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.Reader;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.List;
import java.util.logging.Logger;

@Component
public class CsvParserUtil {

    private static final Logger logger = Logger.getLogger(CsvParserUtil.class.getName());

    // Supported date formats
    private static final List<DateTimeFormatter> DATE_FORMATTERS = List.of(
            DateTimeFormatter.ofPattern("yyyy-MM-dd"),
            DateTimeFormatter.ofPattern("dd/MM/yyyy"),
            DateTimeFormatter.ofPattern("MM/dd/yyyy"),
            DateTimeFormatter.ofPattern("dd-MM-yyyy"),
            DateTimeFormatter.ofPattern("yyyy/MM/dd")
    );

    /**
     * Parse CSV file and return list of Patient objects.
     * Expected headers (case-insensitive):
     * patient_id, name, age, gender, height, weight, location,
     * bp, heart_rate, symptom_1, symptom_2, symptom_3, disease, date, severity
     */
    public List<Patient> parseCsv(MultipartFile file) throws IOException, CsvValidationException {

        List<Patient> patients = new ArrayList<>();
        List<String> errors = new ArrayList<>();

        try (Reader reader = new BufferedReader(new InputStreamReader(file.getInputStream()));
             CSVReader csvReader = new CSVReader(reader)) {

            String[] headers = csvReader.readNext();

            if (headers == null || headers.length == 0) {
                throw new IOException("CSV file is empty or has no headers.");
            }

            // Normalize headers
            for (int i = 0; i < headers.length; i++) {
                headers[i] = headers[i].trim().toLowerCase().replace(" ", "_");
            }

            // Validate required headers
            validateHeaders(headers);

            String[] row;
            int rowNumber = 1;

            while ((row = csvReader.readNext()) != null) {
                rowNumber++;

                // Skip completely empty rows
                if (isRowEmpty(row)) {
                    continue;
                }

                try {
                    Patient patient = mapRowToPatient(headers, row, rowNumber);
                    patients.add(patient);
                } catch (Exception e) {
                    String errorMsg = "Row " + rowNumber + ": " + e.getMessage();
                    errors.add(errorMsg);
                    logger.warning("CSV parse error - " + errorMsg);
                }
            }
        }

        if (!errors.isEmpty()) {
            logger.warning("CSV parsing completed with " + errors.size() + " errors: " + errors);
        }

        logger.info("Successfully parsed " + patients.size() + " patients from CSV.");
        return patients;
    }

    // -------------------------------------------------------
    // Private helpers
    // -------------------------------------------------------

    private void validateHeaders(String[] headers) throws IOException {
        List<String> required = List.of(
                "patient_id", "name", "age", "gender", "disease", "date", "location"
        );
        List<String> headerList = List.of(headers);
        for (String req : required) {
            if (!headerList.contains(req)) {
                throw new IOException("Missing required CSV header: '" + req + "'");
            }
        }
    }

    private boolean isRowEmpty(String[] row) {
        for (String cell : row) {
            if (cell != null && !cell.trim().isEmpty()) {
                return false;
            }
        }
        return true;
    }

    private Patient mapRowToPatient(String[] headers, String[] row, int rowNumber) {
        Patient patient = new Patient();

        for (int i = 0; i < headers.length; i++) {
            String value = (i < row.length) ? row[i].trim() : "";
            String header = headers[i];

            switch (header) {
                case "patient_id":
                    if (value.isEmpty()) {
                        throw new IllegalArgumentException("patient_id is required at row " + rowNumber);
                    }
                    patient.setPatientId(value);
                    break;

                case "name":
                    patient.setName(value.isEmpty() ? "Unknown" : value);
                    break;

                case "age":
                    patient.setAge(parseIntSafe(value, "age", rowNumber));
                    break;

                case "gender":
                    patient.setGender(value.isEmpty() ? "Unknown" : value);
                    break;

                case "height":
                    patient.setHeight(parseDoubleSafe(value, "height", rowNumber));
                    break;

                case "weight":
                    patient.setWeight(parseDoubleSafe(value, "weight", rowNumber));
                    break;

                case "location":
                    patient.setLocation(value.isEmpty() ? "Unknown" : value);
                    break;

                case "bp":
                    patient.setBp(value.isEmpty() ? "N/A" : value);
                    break;

                case "heart_rate":
                    patient.setHeartRate(parseIntSafe(value, "heart_rate", rowNumber));
                    break;

                case "symptom_1":
                    patient.setSymptom1(value.isEmpty() ? null : value);
                    break;

                case "symptom_2":
                    patient.setSymptom2(value.isEmpty() ? null : value);
                    break;

                case "symptom_3":
                    patient.setSymptom3(value.isEmpty() ? null : value);
                    break;

                case "disease":
                    patient.setDisease(value.isEmpty() ? "Unknown" : value);
                    break;

                case "date":
                    patient.setDate(parseDateSafe(value, "date", rowNumber));
                    break;

                case "severity":
                    patient.setSeverity(value.isEmpty() ? "LOW" : value.toUpperCase());
                    break;

                default:
                    // Unknown column — silently ignore
                    break;
            }
        }

        return patient;
    }

    private Integer parseIntSafe(String value, String fieldName, int rowNumber) {
        if (value == null || value.isEmpty()) return null;
        try {
            return Integer.parseInt(value);
        } catch (NumberFormatException e) {
            logger.warning("Row " + rowNumber + ": Cannot parse '" + fieldName + "' value '" + value + "' as integer. Defaulting to null.");
            return null;
        }
    }

    private Double parseDoubleSafe(String value, String fieldName, int rowNumber) {
        if (value == null || value.isEmpty()) return null;
        try {
            return Double.parseDouble(value);
        } catch (NumberFormatException e) {
            logger.warning("Row " + rowNumber + ": Cannot parse '" + fieldName + "' value '" + value + "' as double. Defaulting to null.");
            return null;
        }
    }

    private LocalDate parseDateSafe(String value, String fieldName, int rowNumber) {
        if (value == null || value.isEmpty()) return LocalDate.now();
        for (DateTimeFormatter formatter : DATE_FORMATTERS) {
            try {
                return LocalDate.parse(value, formatter);
            } catch (DateTimeParseException ignored) {
                // Try next format
            }
        }
        logger.warning("Row " + rowNumber + ": Cannot parse '" + fieldName + "' value '" + value + "'. Defaulting to today.");
        return LocalDate.now();
    }
}
