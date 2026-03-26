package com.surveillance.util;

import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;

/**
 * Utility class for mapping diseases to recommended medical equipment.
 */
@Component
public class EquipmentRecommendationUtil {

    // Static mapping of disease keywords to equipment
    private static final Map<String, String> DISEASE_EQUIPMENT_MAP = new HashMap<>();

    static {
        // Dengue
        DISEASE_EQUIPMENT_MAP.put("dengue", "Platelet Transfusion Units, Complete Blood Count Kits, IV Drip Sets");

        // Malaria
        DISEASE_EQUIPMENT_MAP.put("malaria", "Rapid Diagnostic Test Kits (RDT), Microscopy Slides, Blood Smear Equipment, Antimalarial Drug Stock");

        // Respiratory diseases
        DISEASE_EQUIPMENT_MAP.put("respiratory", "Oxygen Concentrators, Pulse Oximeters, Nebulizers, Ventilators");
        DISEASE_EQUIPMENT_MAP.put("covid", "Oxygen Concentrators, Pulse Oximeters, PPE Kits, RT-PCR Test Kits, Ventilators");
        DISEASE_EQUIPMENT_MAP.put("pneumonia", "Oxygen Cylinders, Chest X-Ray Machines, Antibiotics, Pulse Oximeters");
        DISEASE_EQUIPMENT_MAP.put("influenza", "Antiviral Medications, Rapid Flu Test Kits, Oxygen Tanks, N95 Masks");
        DISEASE_EQUIPMENT_MAP.put("tuberculosis", "Sputum Culture Kits, Chest X-Ray Equipment, TB Test Kits, Isolation Equipment");

        // Cholera / Water-borne
        DISEASE_EQUIPMENT_MAP.put("cholera", "ORS (Oral Rehydration Salts), IV Fluids, Water Purification Tablets, Stool Culture Kits");
        DISEASE_EQUIPMENT_MAP.put("typhoid", "Blood Culture Kits, Widal Test Kits, Antibiotics, IV Fluids");

        // Vector-borne
        DISEASE_EQUIPMENT_MAP.put("chikungunya", "Anti-inflammatory Medications, Blood Test Kits, Joint Support Braces");
        DISEASE_EQUIPMENT_MAP.put("zika", "Rapid Zika Test Kits, Mosquito Nets, Insect Repellents");

        // Default
        DISEASE_EQUIPMENT_MAP.put("default", "General Diagnostic Equipment, First Aid Kits, Patient Monitoring Devices");
    }

    /**
     * Get equipment recommendation for a given disease name.
     * Performs case-insensitive keyword matching.
     *
     * @param disease the disease name
     * @return recommended equipment as a string
     */
    public String getRecommendation(String disease) {
        if (disease == null || disease.trim().isEmpty()) {
            return DISEASE_EQUIPMENT_MAP.get("default");
        }

        String diseaseLower = disease.toLowerCase().trim();

        // Exact match first
        if (DISEASE_EQUIPMENT_MAP.containsKey(diseaseLower)) {
            return DISEASE_EQUIPMENT_MAP.get(diseaseLower);
        }

        // Keyword match
        for (Map.Entry<String, String> entry : DISEASE_EQUIPMENT_MAP.entrySet()) {
            if (!entry.getKey().equals("default") && diseaseLower.contains(entry.getKey())) {
                return entry.getValue();
            }
        }

        // Fallback
        return DISEASE_EQUIPMENT_MAP.get("default");
    }

    /**
     * Get all disease-to-equipment mappings.
     */
    public Map<String, String> getAllMappings() {
        return new HashMap<>(DISEASE_EQUIPMENT_MAP);
    }
}
