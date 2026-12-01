package com.lms.smart.controller;

import com.lms.smart.model.AcademicMark;
import com.lms.smart.model.Profile;
import com.lms.smart.repository.AcademicMarkRepository;
import com.lms.smart.repository.ProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/academic")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AcademicController {

    private final AcademicMarkRepository academicMarkRepository;
    private final ProfileRepository profileRepository;

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<AcademicMark>> getAcademicMarks(@PathVariable Long userId) {
        return ResponseEntity.ok(academicMarkRepository.findByUserId(userId));
    }

    @PostMapping
    public ResponseEntity<?> addMark(@RequestBody AcademicMark mark) {
        // Calculate dynamic GPA for the subject based on marks percentage
        double pct = (mark.getMarks() / mark.getMaxMarks()) * 100.0;
        double gpa;
        if (pct >= 90) gpa = 4.0;
        else if (pct >= 80) gpa = 3.5;
        else if (pct >= 70) gpa = 3.0;
        else if (pct >= 60) gpa = 2.5;
        else if (pct >= 50) gpa = 2.0;
        else gpa = 1.0;

        mark.setGpa(gpa);
        AcademicMark saved = academicMarkRepository.save(mark);

        // Recalculate CGPA in Profile
        List<AcademicMark> allMarks = academicMarkRepository.findByUserId(mark.getUserId());
        double totalWeightedGpa = allMarks.stream().mapToDouble(m -> m.getGpa() * m.getCredits()).sum();
        int totalCredits = allMarks.stream().mapToInt(AcademicMark::getCredits).sum();
        double cgpa = totalCredits > 0 ? totalWeightedGpa / totalCredits : 4.0;

        Optional<Profile> profileOpt = profileRepository.findById(mark.getUserId());
        if (profileOpt.isPresent()) {
            Profile profile = profileOpt.get();
            profile.setCurrentGpa(cgpa);
            profileRepository.save(profile);
        }

        return ResponseEntity.ok(Map.of(
            "mark", saved,
            "calculatedCgpa", cgpa
        ));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteMark(@PathVariable Long id) {
        academicMarkRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Academic mark entry deleted."));
    }

    // Smart Grade Prediction
    @GetMapping("/predict/{userId}")
    public ResponseEntity<?> predictGrades(@PathVariable Long userId) {
        List<AcademicMark> marks = academicMarkRepository.findByUserId(userId);
        if (marks.isEmpty()) {
            return ResponseEntity.ok(Map.of(
                "prediction", "Insufficient academic data to predict grades. Add some semester marks first.",
                "status", "NO_DATA"
            ));
        }

        double averagePct = marks.stream().mapToDouble(m -> (m.getMarks() / m.getMaxMarks()) * 100.0).average().orElse(80.0);
        
        String prediction;
        String riskLevel;
        if (averagePct >= 85.0) {
            prediction = "Outstanding. You are on track to secure a High First Class / Honors degree (CGPA > 3.75). Keep maintaining your focus streak.";
            riskLevel = "LOW";
        } else if (averagePct >= 70.0) {
            prediction = "Good standing. Expected graduation grade is Upper Second Class (CGPA 3.2 - 3.6). Targeted study reviews in weaker subjects will lift you to Honors.";
            riskLevel = "MEDIUM";
        } else {
            prediction = "At Risk. Academic grade trends suggest a CGPA below 3.0. We recommend scheduling daily Pomodoro slots and using the AI Timetable generator to focus on weaker chapters.";
            riskLevel = "HIGH";
        }

        return ResponseEntity.ok(Map.of(
            "averagePercentage", averagePct,
            "prediction", prediction,
            "academicRiskLevel", riskLevel
        ));
    }
}
