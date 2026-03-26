package com.surveillance.model;

public class TrendResult {

    private String disease;
    private String location;
    private String date;
    private Long currentCount;
    private Long previousCount;
    private Double growthRate;

    // ===== Constructors =====

    public TrendResult() {
    }

    public TrendResult(String disease, String location, String date,
                       Long currentCount, Long previousCount, Double growthRate) {
        this.disease = disease;
        this.location = location;
        this.date = date;
        this.currentCount = currentCount;
        this.previousCount = previousCount;
        this.growthRate = growthRate;
    }

    // ===== Getters =====

    public String getDisease() {
        return disease;
    }

    public String getLocation() {
        return location;
    }

    public String getDate() {
        return date;
    }

    public Long getCurrentCount() {
        return currentCount;
    }

    public Long getPreviousCount() {
        return previousCount;
    }

    public Double getGrowthRate() {
        return growthRate;
    }

    // ===== Setters =====

    public void setDisease(String disease) {
        this.disease = disease;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public void setDate(String date) {
        this.date = date;
    }

    public void setCurrentCount(Long currentCount) {
        this.currentCount = currentCount;
    }

    public void setPreviousCount(Long previousCount) {
        this.previousCount = previousCount;
    }

    public void setGrowthRate(Double growthRate) {
        this.growthRate = growthRate;
    }

    @Override
    public String toString() {
        return "TrendResult{" +
                "disease='" + disease + '\'' +
                ", location='" + location + '\'' +
                ", date='" + date + '\'' +
                ", currentCount=" + currentCount +
                ", growthRate=" + growthRate +
                '}';
    }
}
