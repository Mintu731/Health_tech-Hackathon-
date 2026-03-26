package com.surveillance.repository;

import com.surveillance.model.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface PatientRepository extends JpaRepository<Patient, Long> {

    /**
     * Find patient by patientId string field
     */
    Optional<Patient> findByPatientId(String patientId);

    /**
     * Check existence by patientId
     */
    boolean existsByPatientId(String patientId);

    /**
     * Find all patients by disease
     */
    List<Patient> findByDisease(String disease);

    /**
     * Find all patients by location
     */
    List<Patient> findByLocation(String location);

    /**
     * Find patients by disease and location
     */
    List<Patient> findByDiseaseAndLocation(String disease, String location);

    /**
     * Find patients between dates
     */
    List<Patient> findByDateBetween(LocalDate startDate, LocalDate endDate);

    /**
     * Count patients grouped by disease, location, date
     */
    @Query("SELECT p.disease, p.location, p.date, COUNT(p) " +
           "FROM Patient p " +
           "GROUP BY p.disease, p.location, p.date " +
           "ORDER BY p.disease, p.location, p.date")
    List<Object[]> countGroupedByDiseaseLocationDate();

    /**
     * Count patients by disease and location for a specific date
     */
    @Query("SELECT COUNT(p) FROM Patient p " +
           "WHERE p.disease = :disease " +
           "AND p.location = :location " +
           "AND p.date = :date")
    Long countByDiseaseLocationDate(
            @Param("disease") String disease,
            @Param("location") String location,
            @Param("date") LocalDate date);

    /**
     * Count patients by disease and location for date range
     */
    @Query("SELECT COUNT(p) FROM Patient p " +
           "WHERE p.disease = :disease " +
           "AND p.location = :location " +
           "AND p.date BETWEEN :startDate AND :endDate")
    Long countByDiseaseLocationDateRange(
            @Param("disease") String disease,
            @Param("location") String location,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    /**
     * Get distinct diseases
     */
    @Query("SELECT DISTINCT p.disease FROM Patient p WHERE p.disease IS NOT NULL")
    List<String> findDistinctDiseases();

    /**
     * Get distinct locations
     */
    @Query("SELECT DISTINCT p.location FROM Patient p WHERE p.location IS NOT NULL")
    List<String> findDistinctLocations();

    /**
     * Get distinct dates for trend analysis
     */
    @Query("SELECT DISTINCT p.date FROM Patient p ORDER BY p.date ASC")
    List<LocalDate> findDistinctDatesOrderedAsc();

    /**
     * Fetch all unique disease-location-date combos with counts ordered by date
     */
    @Query("SELECT p.disease, p.location, p.date, COUNT(p) AS cnt " +
           "FROM Patient p " +
           "GROUP BY p.disease, p.location, p.date " +
           "ORDER BY p.disease, p.location, p.date ASC")
    List<Object[]> findDiseaseLocationDateCounts();
}
