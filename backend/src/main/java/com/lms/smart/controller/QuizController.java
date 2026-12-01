package com.lms.smart.controller;

import com.lms.smart.model.Profile;
import com.lms.smart.model.Quiz;
import com.lms.smart.repository.ProfileRepository;
import com.lms.smart.repository.QuizRepository;
import com.lms.smart.service.GeminiService;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/quiz")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class QuizController {

    private final QuizRepository quizRepository;
    private final ProfileRepository profileRepository;
    private final GeminiService geminiService;
    private final ObjectMapper objectMapper;

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Quiz>> getUserQuizzes(@PathVariable Long userId) {
        return ResponseEntity.ok(quizRepository.findByUserId(userId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getQuizById(@PathVariable Long id) {
        Optional<Quiz> quizOpt = quizRepository.findById(id);
        if (quizOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(quizOpt.get());
    }

    @PostMapping("/generate")
    public ResponseEntity<?> generateQuiz(@RequestBody Map<String, String> payload) {
        Long userId = Long.parseLong(payload.get("userId"));
        Long noteId = payload.containsKey("noteId") ? Long.parseLong(payload.get("noteId")) : null;
        String topic = payload.getOrDefault("topic", "General Studies");
        String difficulty = payload.getOrDefault("difficulty", "MEDIUM");
        String referenceText = payload.getOrDefault("referenceText", "Provide general questions on the topic.");

        String prompt = "Create a multiple-choice quiz of 3 questions on the topic: '" + topic + 
                "' with difficulty: '" + difficulty + "'. Context/Notes material: '" + referenceText + "'. " +
                "Respond ONLY with a JSON array (no markdown code blocks, no backticks, just raw json) structured exactly as:\n" +
                "[\n" +
                "  {\n" +
                "    \"question\": \"Question content?\",\n" +
                "    \"options\": [\"Option A\", \"Option B\", \"Option C\", \"Option D\"],\n" +
                "    \"answer\": \"Option A\",\n" +
                "    \"explanation\": \"Why Option A is correct.\"\n" +
                "  }\n" +
                "]";

        String jsonResponse = geminiService.generateContent(prompt);
        
        // Sanitize raw JSON formatting if backticks are returned
        jsonResponse = jsonResponse.trim();
        if (jsonResponse.startsWith("```json")) {
            jsonResponse = jsonResponse.substring(7);
        }
        if (jsonResponse.endsWith("```")) {
            jsonResponse = jsonResponse.substring(0, jsonResponse.length() - 3);
        }
        jsonResponse = jsonResponse.trim();

        try {
            // Validate JSON parsability
            objectMapper.readTree(jsonResponse);

            Quiz quiz = Quiz.builder()
                    .userId(userId)
                    .noteId(noteId)
                    .title("Quiz: " + topic)
                    .difficulty(difficulty)
                    .questionsJson(jsonResponse)
                    .build();

            Quiz savedQuiz = quizRepository.save(quiz);
            return ResponseEntity.ok(savedQuiz);

        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of(
                "message", "AI Quiz Generation completed with formatting errors. Try again.",
                "rawOutput", jsonResponse,
                "error", e.getMessage()
            ));
        }
    }

    @PostMapping("/{id}/evaluate")
    public ResponseEntity<?> evaluateQuiz(@PathVariable Long id, @RequestBody Map<String, List<String>> payload) {
        Optional<Quiz> quizOpt = quizRepository.findById(id);
        if (quizOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Quiz quiz = quizOpt.get();
        List<String> studentAnswers = payload.get("answers");
        
        try {
            List<Map<String, Object>> questions = objectMapper.readValue(quiz.getQuestionsJson(), List.class);
            int score = 0;
            int total = questions.size();

            for (int i = 0; i < total; i++) {
                Map<String, Object> question = questions.get(i);
                String correctAnswer = (String) question.get("answer");
                if (studentAnswers != null && i < studentAnswers.size() && correctAnswer.equalsIgnoreCase(studentAnswers.get(i))) {
                    score++;
                }
            }

            // Award XP & Levels to user
            Optional<Profile> profileOpt = profileRepository.findById(quiz.getUserId());
            if (profileOpt.isPresent()) {
                Profile profile = profileOpt.get();
                int xpEarned = score * 50;
                profile.setXp(profile.getXp() + xpEarned);
                
                // Level Up system (1000 XP per level)
                int newLevel = (profile.getXp() / 1000) + 1;
                if (newLevel > profile.getLevel()) {
                    profile.setLevel(newLevel);
                }
                
                profileRepository.save(profile);
            }

            return ResponseEntity.ok(Map.of(
                "score", score,
                "totalQuestions", total,
                "xpEarned", score * 50,
                "message", "Evaluation completed."
            ));

        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("message", "Error evaluating answers", "error", e.getMessage()));
        }
    }
}
