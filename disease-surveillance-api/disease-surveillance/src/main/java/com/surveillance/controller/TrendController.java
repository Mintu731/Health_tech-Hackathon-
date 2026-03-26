package com.surveillance.controller;

import com.surveillance.model.ApiResponse;
import com.surveillance.model.TrendResult;
import com.surveillance.service.TrendAnalysisService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.logging.Logger;

/**
 * REST Controller for Disease Trend Analysis.
 *
 * Endpoints:
 *   GET /trend/diseases               — Full trend analysis grouped by disease, location, date
 *   GET /trend/diseases?minGrowth=N   — Filter trends above a growth threshold
 */
@RestController
@RequestMapping("/trend")
@CrossOrigin(origins = "*")
public class TrendController {

    private static final Logger logger = Logger.getLogger(TrendController.class.getName());

    private final TrendAnalysisService trendAnalysisService;

    @Autowired
    public TrendController(TrendAnalysisService trendAnalysisService) {
        this.trendAnalysisService = trendAnalysisService;
    }

    /**
     * GET /trend/diseases
     *
     * Returns disease trend analysis grouped by:
     *   - disease
     *   - location
     *   - date
     *
     * Computes growth rate vs. the previous date's count using:
     *   growthRate = (current - previous) / previous * 100
     *
     * Optional query parameter:
     *   ?minGrowth=30   — return only trends with growth > 30%
     *
     * @param minGrowth optional minimum growth rate filter (default: return all)
     * @return List of TrendResult with growth calculations
     */
    @GetMapping("/diseases")
    public ResponseEntity<ApiResponse<List<TrendResult>>> getDiseaseTrends(
            @RequestParam(value = "minGrowth", required = false) Double minGrowth) {

        logger.info("Trend analysis requested. minGrowth filter: " + minGrowth);

        List<TrendResult> trends;

        if (minGrowth != null) {
            trends = trendAnalysisService.getTrendsAboveThreshold(minGrowth);
            if (trends.isEmpty()) {
                return ResponseEntity.ok(ApiResponse.success(
                        "No trends found with growth rate above " + minGrowth + "%.", trends));
            }
            return ResponseEntity.ok(ApiResponse.success(
                    "Trends with growth > " + minGrowth + "% retrieved. Count: " + trends.size(),
                    trends));
        }

        trends = trendAnalysisService.computeDiseaseTrends();

        if (trends.isEmpty()) {
            return ResponseEntity.ok(ApiResponse.success(
                    "No disease trend data available. Please upload patient CSV data first.", trends));
        }

        return ResponseEntity.ok(ApiResponse.success(
                "Disease trend analysis complete. Total records: " + trends.size(), trends));
    }
}
