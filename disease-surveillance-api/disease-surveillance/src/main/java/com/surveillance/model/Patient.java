package com.surveillance.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "patients")
public class Patient {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "patient_id", unique = true)
    private String patientId;

    @Column(name = "name")
    private String name;

    @Column(name = "age")
    private Integer age;

    @Column(name = "gender")
    private String gender;

    @Column(name = "height")
    private Double height;

    @Column(name = "weight")
    private Double weight;

    @Column(name = "location")
    private String location;

    @Column(name = "bp")
    private String bp;

    @Column(name = "heart_rate")
    private Integer heartRate;

    @Column(name = "symptom_1")
    private String symptom1;

    @Column(name = "symptom_2")
    private String symptom2;

    @Column(name = "symptom_3")
    private String symptom3;

    @Column(name = "disease")
    private String disease;

    @Column(name = "date")
    private LocalDate date;

    @Column(name = "severity")
    private String severity;

    // ===== Constructors =====

    public Patient() {
    }

    public Patient(String patientId, String name, Integer age, String gender,
                   Double height, Double weight, String location, String bp,
                   Integer heartRate, String symptom1, String symptom2, String symptom3,
                   String disease, LocalDate date, String severity) {
        this.patientId = patientId;
        this.name = name;
        this.age = age;
        this.gender = gender;
        this.height = height;
        this.weight = weight;
        this.location = location;
        this.bp = bp;
        this.heartRate = heartRate;
        this.symptom1 = symptom1;
        this.symptom2 = symptom2;
        this.symptom3 = symptom3;
        this.disease = disease;
        this.date = date;
        this.severity = severity;
    }

    // ===== Getters =====

    public Long getId() {
        return id;
    }

    public String getPatientId() {
        return patientId;
    }

    public String getName() {
        return name;
    }

    public Integer getAge() {
        return age;
    }

    public String getGender() {
        return gender;
    }

    public Double getHeight() {
        return height;
    }

    public Double getWeight() {
        return weight;
    }

    public String getLocation() {
        return location;
    }

    public String getBp() {
        return bp;
    }

    public Integer getHeartRate() {
        return heartRate;
    }

    public String getSymptom1() {
        return symptom1;
    }

    public String getSymptom2() {
        return symptom2;
    }

    public String getSymptom3() {
        return symptom3;
    }

    public String getDisease() {
        return disease;
    }

    public LocalDate getDate() {
        return date;
    }

    public String getSeverity() {
        return severity;
    }

    // ===== Setters =====

    public void setId(Long id) {
        this.id = id;
    }

    public void setPatientId(String patientId) {
        this.patientId = patientId;
    }

    public void setName(String name) {
        this.name = name;
    }

    public void setAge(Integer age) {
        this.age = age;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public void setHeight(Double height) {
        this.height = height;
    }

    public void setWeight(Double weight) {
        this.weight = weight;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public void setBp(String bp) {
        this.bp = bp;
    }

    public void setHeartRate(Integer heartRate) {
        this.heartRate = heartRate;
    }

    public void setSymptom1(String symptom1) {
        this.symptom1 = symptom1;
    }

    public void setSymptom2(String symptom2) {
        this.symptom2 = symptom2;
    }

    public void setSymptom3(String symptom3) {
        this.symptom3 = symptom3;
    }

    public void setDisease(String disease) {
        this.disease = disease;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public void setSeverity(String severity) {
        this.severity = severity;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        Patient patient = (Patient) o;
        return java.util.Objects.equals(id, patient.id);
    }

    @Override
    public int hashCode() {
        return java.util.Objects.hash(id);
    }

    @Override
    public String toString() {
        return "Patient{" +
                "id=" + id +
                ", patientId='" + patientId + '\'' +
                ", name='" + name + '\'' +
                ", disease='" + disease + '\'' +
                ", location='" + location + '\'' +
                ", date=" + date +
                '}';
    }
}
