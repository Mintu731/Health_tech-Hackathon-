package com.surveillance.service;

import com.surveillance.model.AlertResult;
import com.surveillance.model.TrendResult;
import com.surveillance.util.EquipmentRecommendationUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.logging.Logger;

@Service
public class AlertService {

    private static final Logger logger = Logger.getLogger(AlertService.class.getName());

    // Alert thresholds
    private static final double HIGH_ALERT_THRESHOLD = 30.0;
    private static final double MEDIUM_ALERT_THRESHOLD = 10.0;

    // Alert level constants
    private static final String ALERT_HIGH = "HIGH";
    private static final String ALERT_MEDIUM = "MEDIUM";
    private static final String ALERT_LOW = "LOW";
    private static final String ALERT_STABLE = "STABLE";

    private final TrendAnalysisService trendAnalysisService;
    private final EquipmentRecommendationUtil equipmentUtil;

    @Autowired
    public AlertService(TrendAnalysisService trendAnalysisService,
                        EquipmentRecommendationUtil equipmentUtil) {
        this.trendAnalysisService = trendAnalysisService;
        this.equipmentUtil = equipmentUtil;
    }

    /**
     * Generate alerts for all diseases with HIGH alert level (growth > 30%).
     *
     * @return List of AlertResult for HIGH growth trends
     */
    public List<AlertResult> generateHighAlerts() {
        return generateAlerts(HIGH_ALERT_THRESHOLD, ALERT_HIGH);
    }

    /**
     * Generate all alerts across all severity levels.
     * HIGH  → growth > 30%
     * MEDIUM → growth > 10%
     * LOW → growth > 0%
     * STABLE → growth <= 0% or no previous data
     *
     * @return List of all AlertResult with appropriate levels
     */
    public List<AlertResult> generateAllAlerts() {
        List<TrendResult> allTrends = trendAnalysisService.computeDiseaseTrends();
        List<AlertResult> alerts = new ArrayList<>();

        for (TrendResult trend : allTrends) {
            String alertLevel = determineAlertLevel(trend.getGrowthRate());
            String message = buildAlertMessage(trend.getDisease(), trend.getLocation(), alertLevel, trend.getGrowthRate());
            String equipment = equipmentUtil.getRecommendation(trend.getDisease());

            AlertResult alert = new AlertResult(
                    trend.getDisease(),
                    trend.getLocation(),
                    trend.getDate(),
                    trend.getGrowthRate(),
                    alertLevel,
                    message,
                    equipment
            );
            alerts.add(alert);
        }

        logger.info("Generated " + alerts.size() + " total alerts.");
        return alerts;
    }

    /**
     * Generate alerts only for entries where growth exceeds a given threshold.
     *
     * @param threshold  minimum growth rate to include
     * @param alertLevel the label to assign
     * @return filtered list of AlertResult
     */
    public List<AlertResult> generateAlerts(double threshold, String alertLevel) {
        List<TrendResult> highTrends = trendAnalysisService.getTrendsAboveThreshold(threshold);
        List<AlertResult> alerts = new ArrayList<>();

        for (TrendResult trend : highTrends) {
            String message = buildAlertMessage(trend.getDisease(), trend.getLocation(), alertLevel, trend.getGrowthRate());
            String equipment = equipmentUtil.getRecommendation(trend.getDisease());

            AlertResult alert = new AlertResult(
                    trend.getDisease(),
                    trend.getLocation(),
                    trend.getDate(),
                    trend.getGrowthRate(),
                    alertLevel,
                    message,
                    equipment
            );
            alerts.add(alert);
        }

        logger.info("Generated " + alerts.size() + " " + alertLevel + " alerts (threshold=" + threshold + "%).");
        return alerts;
    }

    // -------------------------------------------------------
    // Private helpers
    // -------------------------------------------------------

    private String determineAlertLevel(Double growthRate) {
        if (growthRate == null) {
            return ALERT_STABLE;
        }
        if (growthRate > HIGH_ALERT_THRESHOLD) {
            return ALERT_HIGH;
        }
        if (growthRate > MEDIUM_ALERT_THRESHOLD) {
            return ALERT_MEDIUM;
        }
        if (growthRate > 0) {
            return ALERT_LOW;
        }
        return ALERT_STABLE;
    }

    private String buildAlertMessage(String disease, String location, String alertLevel, Double growthRate) {
        String growth = (growthRate != null) ? String.format("%.2f%%", growthRate) : "N/A";

        switch (alertLevel) {
            case ALERT_HIGH:
                return String.format(
                        "⚠ HIGH ALERT: %s cases in %s have surged by %s. Immediate action required!",
                        disease, location, growth);
            case ALERT_MEDIUM:
                return String.format(
                        "⚡ MEDIUM ALERT: %s cases in %s have grown by %s. Monitor closely.",
                        disease, location, growth);
            case ALERT_LOW:
                return String.format(
                        "ℹ LOW ALERT: %s cases in %s show a %s increase. Watch for escalation.",
                        disease, location, growth);
            default:
                return String.format(
                        "✔ STABLE: %s cases in %s show no significant growth (%s).",
                        disease, location, growth);
        }
    }
}
