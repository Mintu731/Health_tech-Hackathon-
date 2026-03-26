package com.surveillance.controller;

import com.surveillance.model.AlertResult;
import com.surveillance.model.ApiResponse;
import com.surveillance.service.AlertService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.logging.Logger;

/**
 * REST Controller for Disease Outbreak Alerts.
 *
 * Endpoints:
 *   GET /alerts          — Returns HIGH alerts (growth > 30%) with equipment recommendations
 *   GET /alerts/all      — Returns all alerts (HIGH / MEDIUM / LOW / STABLE)
 *   GET /alerts/high     — Explicit HIGH alerts only
 */
@RestController
@RequestMapping("/alerts")
@CrossOrigin(origins = "*")
public class AlertController {

    private static final Logger logger = Logger.getLogger(AlertController.class.getName());

    private final AlertService alertService;

    @Autowired
    public AlertController(AlertService alertService) {
        this.alertService = alertService;
    }

    /**
     * GET /alerts
     *
     * Returns alerts where disease growth rate exceeds 30% (HIGH alert level).
     * Each alert includes:
     *   - disease, location, date
     *   - growthRate
     *   - alertLevel = "HIGH"
     *   - message (human-readable alert description)
     *   - equipmentRecommendation (disease-specific equipment to deploy)
     *
     * Equipment mapping:
     *   Dengue      → Platelet Transfusion Units
     *   Malaria     → Rapid Diagnostic Test Kits
     *   Respiratory → Oxygen Concentrators
     *
     * @return List of HIGH AlertResult objects
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<AlertResult>>> getHighAlerts() {
        logger.info("HIGH alerts requested (growth > 30%).");

        List<AlertResult> alerts = alertService.generateHighAlerts();

        if (alerts.isEmpty()) {
            return ResponseEntity.ok(ApiResponse.success(
                    "No HIGH alerts at this time. All disease trends are within acceptable limits.",
                    alerts));
        }

        return ResponseEntity.ok(ApiResponse.success(
                "⚠ " + alerts.size() + " HIGH alert(s) detected! Immediate attention required.",
                alerts));
    }

    /**
     * GET /alerts/all
     *
     * Returns alerts for ALL disease trends across all severity levels:
     *   HIGH   → growth > 30%
     *   MEDIUM → growth > 10%
     *   LOW    → growth > 0%
     *   STABLE → no growth or no previous data
     *
     * @return List of all AlertResult objects
     */
    @GetMapping("/all")
    public ResponseEntity<ApiResponse<List<AlertResult>>> getAllAlerts() {
        logger.info("All alerts requested.");

        List<AlertResult> alerts = alertService.generateAllAlerts();

        if (alerts.isEmpty()) {
            return ResponseEntity.ok(ApiResponse.success(
                    "No alert data available. Please upload patient data first.", alerts));
        }

        return ResponseEntity.ok(ApiResponse.success(
                "All disease alerts retrieved. Total: " + alerts.size(), alerts));
    }

    /**
     * GET /alerts/high
     *
     * Explicit endpoint for HIGH alerts only (same as GET /alerts).
     * Useful for clarity and explicit routing in front-end apps.
     */
    @GetMapping("/high")
    public ResponseEntity<ApiResponse<List<AlertResult>>> getHighAlertsExplicit() {
        return getHighAlerts();
    }
}
