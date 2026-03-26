package com.surveillance.service;

import com.surveillance.model.TrendResult;
import com.surveillance.repository.PatientRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.logging.Logger;

@Service
public class TrendAnalysisService {

    private static final Logger logger = Logger.getLogger(TrendAnalysisService.class.getName());

    private final PatientRepository patientRepository;

    @Autowired
    public TrendAnalysisService(PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }

    /**
     * Compute disease trend analysis grouped by disease, location, and date.
     * Growth rate formula: (current - previous) / previous * 100
     *
     * @return List of TrendResult with growth rates
     */
    public List<TrendResult> computeDiseaseTrends() {

        // Fetch raw data: [disease, location, date, count]
        List<Object[]> rawData = patientRepository.findDiseaseLocationDateCounts();

        if (rawData == null || rawData.isEmpty()) {
            logger.info("No data available for trend analysis.");
            return new ArrayList<>();
        }

        // Group data by (disease + location) key → ordered map of date → count
        // Using LinkedHashMap to preserve insertion order (already ordered by date ASC)
        Map<String, Map<String, Long>> groupedData = new LinkedHashMap<>();

        for (Object[] row : rawData) {
            String disease = (String) row[0];
            String location = (String) row[1];
            LocalDate date = (LocalDate) row[2];
            Long count = (Long) row[3];

            String groupKey = disease + "|" + location;
            String dateKey = date.toString();

            groupedData
                    .computeIfAbsent(groupKey, k -> new LinkedHashMap<>())
                    .put(dateKey, count);
        }

        // Now compute trend/growth for each group
        List<TrendResult> trends = new ArrayList<>();

        for (Map.Entry<String, Map<String, Long>> entry : groupedData.entrySet()) {
            String[] keyParts = entry.getKey().split("\\|", 2);
            String disease = keyParts[0];
            String location = keyParts.length > 1 ? keyParts[1] : "Unknown";

            Map<String, Long> dateCounts = entry.getValue();

            // Convert to list for indexed access
            List<Map.Entry<String, Long>> dateList = new ArrayList<>(dateCounts.entrySet());

            for (int i = 0; i < dateList.size(); i++) {
                String currentDate = dateList.get(i).getKey();
                Long currentCount = dateList.get(i).getValue();

                Long previousCount = null;
                Double growthRate = null;

                if (i > 0) {
                    previousCount = dateList.get(i - 1).getValue();
                    growthRate = calculateGrowthRate(currentCount, previousCount);
                }

                TrendResult trend = new TrendResult(
                        disease,
                        location,
                        currentDate,
                        currentCount,
                        previousCount,
                        growthRate != null ? Math.round(growthRate * 100.0) / 100.0 : null
                );
                trends.add(trend);
            }
        }

        logger.info("Trend analysis computed. Total trend records: " + trends.size());
        return trends;
    }

    /**
     * Growth Rate = (current - previous) / previous * 100
     * Returns null if previous is zero to avoid division by zero.
     */
    private Double calculateGrowthRate(Long current, Long previous) {
        if (previous == null || previous == 0L) {
            return null; // Cannot compute — base is zero
        }
        return ((double)(current - previous) / (double) previous) * 100.0;
    }

    /**
     * Compute trends and return only entries with growth > threshold.
     *
     * @param threshold growth rate percent (e.g., 30.0 for 30%)
     * @return filtered list of TrendResult
     */
    public List<TrendResult> getTrendsAboveThreshold(double threshold) {
        List<TrendResult> allTrends = computeDiseaseTrends();
        List<TrendResult> filtered = new ArrayList<>();

        for (TrendResult trend : allTrends) {
            if (trend.getGrowthRate() != null && trend.getGrowthRate() > threshold) {
                filtered.add(trend);
            }
        }
        return filtered;
    }
}
