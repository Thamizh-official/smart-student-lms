package com.lms.smart.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Service
@RequiredArgsConstructor
public class GeminiService {

    private final RestTemplate restTemplate;

    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.api.url}")
    private String apiUrl;

    public String generateContent(String prompt) {
        if ("mock-key-for-development".equals(apiKey) || apiKey == null || apiKey.isEmpty()) {
            return generateMockResponse(prompt);
        }

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            // Construct Gemini request payload
            Map<String, Object> part = new HashMap<>();
            part.put("text", prompt);

            Map<String, Object> content = new HashMap<>();
            content.put("parts", Collections.singletonList(part));

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("contents", Collections.singletonList(content));

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

            String finalUrl = apiUrl + "?key=" + apiKey;
            ResponseEntity<Map> response = restTemplate.postForEntity(finalUrl, entity, Map.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                List candidates = (List) response.getBody().get("candidates");
                if (candidates != null && !candidates.isEmpty()) {
                    Map candidate = (Map) candidates.get(0);
                    Map responseContent = (Map) candidate.get("content");
                    if (responseContent != null) {
                        List parts = (List) responseContent.get("parts");
                        if (parts != null && !parts.isEmpty()) {
                            Map partObj = (Map) parts.get(0);
                            return (String) partObj.get("text");
                        }
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("Gemini API call failed, falling back to mock: " + e.getMessage());
        }

        return generateMockResponse(prompt);
    }

    private String generateMockResponse(String prompt) {
        String lower = prompt.toLowerCase();
        
        if (lower.contains("quiz") || lower.contains("mcq")) {
            return """
            [
              {
                "question": "What is the primary benefit of Object-Oriented Programming?",
                "options": ["Inheritance & code reuse", "Linear execution speed", "Lower memory consumption", "Direct hardware access"],
                "answer": "Inheritance & code reuse",
                "explanation": "OOP concepts like inheritance enable modularity and code reuse, making development more scalable."
              },
              {
                "question": "Which data structure operates on a Last In, First Out (LIFO) basis?",
                "options": ["Queue", "Stack", "Binary Tree", "Linked List"],
                "answer": "Stack",
                "explanation": "Stacks store and retrieve elements using the LIFO ordering mechanism."
              },
              {
                "question": "What is the time complexity of searching in a balanced Binary Search Tree?",
                "options": ["O(1)", "O(n)", "O(log n)", "O(n log n)"],
                "answer": "O(log n)",
                "explanation": "A balanced BST splits the search space in half with each division, leading to logarithmic search time."
              }
            ]
            """;
        }
        
        if (lower.contains("flashcard")) {
            return """
            [
              {
                "front": "What is Polymorphism?",
                "back": "The ability of different objects to respond to the same message or method call in their own unique way."
              },
              {
                "front": "What is Encapsulation?",
                "back": "Wrapping data (variables) and code (methods) together as a single unit, hiding implementation details from users."
              },
              {
                "front": "What is an Abstract Class?",
                "back": "A class that cannot be instantiated and is used as a blueprint for other subclasses, often containing abstract methods."
              }
            ]
            """;
        }
        if (lower.contains("timetable") || lower.contains("schedule")) {
            return """
            [
              {"day": "Monday", "events": [{"title": "Mathematics I", "start": "09:00:00", "end": "10:30:00", "type": "CLASS", "color": "#3B82F6"}]},
              {"day": "Tuesday", "events": [{"title": "Data Structures Study", "start": "13:00:00", "end": "15:00:00", "type": "STUDY", "color": "#10B981"}]},
              {"day": "Wednesday", "events": [{"title": "CS Lab Practice", "start": "11:00:00", "end": "13:00:00", "type": "CLASS", "color": "#F59E0B"}]},
              {"day": "Thursday", "events": [{"title": "AI Revision", "start": "14:00:00", "end": "16:00:00", "type": "STUDY", "color": "#8B5CF6"}]},
              {"day": "Friday", "events": [{"title": "Chemistry Midterm Exam", "start": "09:00:00", "end": "11:00:00", "type": "EXAM", "color": "#EF4444"}]}
            ]
            """;
        }

        if (lower.contains("resume") || lower.contains("ats")) {
            return """
            {
              "score": 82,
              "suggestions": "1. Add more quantifiable metrics in your experience section (e.g. 'improved performance by 20%').\\n2. List technical skills near the top.\\n3. Include keywords matching key fields: Java, Spring Boot, React, database schemas."
            }
            """;
        }

        if (lower.contains("ocr") || lower.contains("handwritten")) {
            return "OCR Extracted Text:\nStudy notes on Algorithms. Big O notation measures the worst-case complexity of a program. Quick Sort average time complexity is O(n log n). Merge Sort is O(n log n) stable search algorithm. Linear Search is O(n).";
        }

        return "AI Assistant: Based on your query about '" + prompt.substring(0, Math.min(prompt.length(), 40)) + "...', here is a conceptual breakdown. Feel free to ask more specific questions or upload notes for summaries.";
    }
}
