package com.lms.smart.controller;

import com.lms.smart.model.TimetableEvent;
import com.lms.smart.repository.TimetableRepository;
import com.lms.smart.service.GeminiService;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/timetable")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class TimetableController {

    private final TimetableRepository timetableRepository;
    private final GeminiService geminiService;
    private final ObjectMapper objectMapper;

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<TimetableEvent>> getTimetable(@PathVariable Long userId) {
        return ResponseEntity.ok(timetableRepository.findByUserId(userId));
    }

    @PostMapping
    public ResponseEntity<TimetableEvent> createEvent(@RequestBody TimetableEvent event) {
        return ResponseEntity.ok(timetableRepository.save(event));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateEvent(@PathVariable Long id, @RequestBody TimetableEvent eventDetails) {
        Optional<TimetableEvent> eventOpt = timetableRepository.findById(id);
        if (eventOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        TimetableEvent event = eventOpt.get();
        event.setTitle(eventDetails.getTitle());
        event.setDescription(eventDetails.getDescription());
        event.setStartTime(eventDetails.getStartTime());
        event.setEndTime(eventDetails.getEndTime());
        event.setDayOfWeek(eventDetails.getDayOfWeek());
        event.setType(eventDetails.getType());
        event.setColor(eventDetails.getColor());

        return ResponseEntity.ok(timetableRepository.save(event));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteEvent(@PathVariable Long id) {
        timetableRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Event deleted successfully."));
    }

    // AI generated study schedule based on user workload
    @PostMapping("/generate-ai/{userId}")
    public ResponseEntity<?> generateAiTimetable(@PathVariable Long userId, @RequestBody Map<String, String> payload) {
        String subjects = payload.getOrDefault("subjects", "Mathematics, Computer Science, Physics");
        String weakAreas = payload.getOrDefault("weakAreas", "Calculus limits, Binary trees, Electrostatics");
        String targetHours = payload.getOrDefault("targetHours", "3");

        String prompt = "Create a weekly study timetable for a student with " + targetHours + 
                " focus hours daily. Balance classes and self-study. Prioritize study blocks for: " + subjects + 
                ". Pay extra attention to: " + weakAreas + ". " +
                "Respond ONLY with a JSON array where each item contains: " +
                "{\"day\": \"MONDAY/TUESDAY/etc.\", \"events\": [{\"title\": \"Subject Study\", \"start\": \"HH:mm\", \"end\": \"HH:mm\", \"type\": \"STUDY\", \"color\": \"#hex\"}]}.";

        String jsonResult = geminiService.generateContent(prompt);

        try {
            // Parse response from Gemini and clear old events, then populate new ones
            // For safety in this environment, we parse and return the structured JSON directly,
            // letting the student preview and import it.
            List<Map<String, Object>> parsedSchedule = objectMapper.readValue(jsonResult, new TypeReference<List<Map<String, Object>>>() {});
            
            // Delete old self-study schedules and replace with AI ones
            List<TimetableEvent> existing = timetableRepository.findByUserId(userId);
            for (TimetableEvent ev : existing) {
                if ("STUDY".equals(ev.getType())) {
                    timetableRepository.delete(ev);
                }
            }

            for (Map<String, Object> dayObj : parsedSchedule) {
                String day = (String) dayObj.get("day");
                List<Map<String, Object>> events = (List<Map<String, Object>>) dayObj.get("events");
                if (events != null) {
                    for (Map<String, Object> evMap : events) {
                        TimetableEvent newEv = TimetableEvent.builder()
                                .userId(userId)
                                .title((String) evMap.get("title"))
                                .dayOfWeek(day.toUpperCase())
                                .startTime(parseTimeHelper((String) evMap.get("start")))
                                .endTime(parseTimeHelper((String) evMap.get("end")))
                                .type("STUDY")
                                .color((String) evMap.getOrDefault("color", "#8B5CF6"))
                                .description("AI Generated study plan")
                                .build();
                        timetableRepository.save(newEv);
                    }
                }
            }

            return ResponseEntity.ok(Map.of(
                "message", "AI Timetable generated and imported successfully.",
                "timetable", timetableRepository.findByUserId(userId)
            ));

        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of(
                "message", "Failed to parse AI response. Raw output was returned.",
                "rawResult", jsonResult,
                "error", e.getMessage()
            ));
        }
    }

    private LocalTime parseTimeHelper(String timeStr) {
        if (timeStr == null) return LocalTime.MIDNIGHT;
        timeStr = timeStr.trim();
        if (timeStr.length() == 5) {
            timeStr = timeStr + ":00";
        }
        return LocalTime.parse(timeStr);
    }
}
