package com.surveillance.model;

public class AlertResult {

    private String disease;
    private String location;
    private String date;
    private Double growthRate;
    private String alertLevel;
    private String message;
    private String equipmentRecommendation;

    // ===== Constructors =====

    public AlertResult() {
    }

    public AlertResult(String disease, String location, String date,
                       Double growthRate, String alertLevel,
                       String message, String equipmentRecommendation) {
        this.disease = disease;
        this.location = location;
        this.date = date;
        this.growthRate = growthRate;
        this.alertLevel = alertLevel;
        this.message = message;
        this.equipmentRecommendation = equipmentRecommendation;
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

    public Double getGrowthRate() {
        return growthRate;
    }

    public String getAlertLevel() {
        return alertLevel;
    }

    public String getMessage() {
        return message;
    }

    public String getEquipmentRecommendation() {
        return equipmentRecommendation;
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

    public void setGrowthRate(Double growthRate) {
        this.growthRate = growthRate;
    }

    public void setAlertLevel(String alertLevel) {
        this.alertLevel = alertLevel;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public void setEquipmentRecommendation(String equipmentRecommendation) {
        this.equipmentRecommendation = equipmentRecommendation;
    }

    @Override
    public String toString() {
        return "AlertResult{" +
                "disease='" + disease + '\'' +
                ", location='" + location + '\'' +
                ", alertLevel='" + alertLevel + '\'' +
                ", growthRate=" + growthRate +
                '}';
    }
}
