package com.lms.smart.controller;

import com.lms.smart.model.Exam;
import com.lms.smart.repository.ExamRepository;
import com.lms.smart.service.GeminiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/exams")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ExamController {

    private final ExamRepository examRepository;
    private final GeminiService geminiService;

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Exam>> getExams(@PathVariable Long userId) {
        return ResponseEntity.ok(examRepository.findByUserId(userId));
    }

    @PostMapping
    public ResponseEntity<Exam> addExam(@RequestBody Exam exam) {
        return ResponseEntity.ok(examRepository.save(exam));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteExam(@PathVariable Long id) {
        examRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Exam removed successfully."));
    }

    // AI Revision Planner
    @PostMapping("/{id}/generate-plan")
    public ResponseEntity<?> generateRevisionPlan(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        Optional<Exam> examOpt = examRepository.findById(id);
        if (examOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Exam exam = examOpt.get();
        String availableDays = payload.getOrDefault("days", "7");

        String prompt = "Create a day-by-day smart revision schedule for the exam on '" + exam.getSubject() + 
                "' over the next " + availableDays + " days. " +
                "Divide topics, schedule mock tests, and specify recommended daily hours. Keep it highly action-oriented.";

        String plan = geminiService.generateContent(prompt);
        exam.setRevisionPlan(plan);
        examRepository.save(exam);

        return ResponseEntity.ok(Map.of(
            "revisionPlan", plan,
            "message", "Revision plan generated successfully."
        ));
    }
}
