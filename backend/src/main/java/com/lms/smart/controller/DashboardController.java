package com.lms.smart.controller;

import com.lms.smart.model.*;
import com.lms.smart.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class DashboardController {

    private final ProfileRepository profileRepository;
    private final TimetableRepository timetableRepository;
    private final AssignmentRepository assignmentRepository;
    private final ExamRepository examRepository;
    private final PomodoroRepository pomodoroRepository;
    private final UserRepository userRepository;

    @GetMapping("/{userId}")
    public ResponseEntity<?> getDashboardData(@PathVariable Long userId) {
        Optional<Profile> profileOpt = profileRepository.findById(userId);
        if (profileOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "User profile not found."));
        }

        Profile profile = profileOpt.get();
        
        // Today's schedule
        String dayOfWeek = LocalDate.now().getDayOfWeek().name();
        List<TimetableEvent> todaySchedule = timetableRepository.findByUserIdAndDayOfWeek(userId, dayOfWeek);

        // Pending assignments
        List<Assignment> pendingAssignments = assignmentRepository.findByUserIdAndStatus(userId, "PENDING");

        // Upcoming exams
        List<Exam> upcomingExams = examRepository.findByUserIdAndExamDateAfter(userId, LocalDateTime.now());

        // Recent pomodoro sessions
        List<PomodoroSession> focusSessions = pomodoroRepository.findByUserId(userId);
        int totalFocusMinutes = focusSessions.stream().mapToInt(PomodoroSession::getFocusDuration).sum();

        Map<String, Object> dashboard = new HashMap<>();
        dashboard.put("profile", profile);
        dashboard.put("todaySchedule", todaySchedule);
        dashboard.put("pendingAssignments", pendingAssignments);
        dashboard.put("upcomingExams", upcomingExams);
        dashboard.put("totalFocusMinutes", totalFocusMinutes);
        dashboard.put("studyStreak", profile.getStudyStreak());
        dashboard.put("xp", profile.getXp());
        dashboard.put("level", profile.getLevel());
        
        // Simple recent activity log mock
        List<String> activities = new ArrayList<>();
        if (!focusSessions.isEmpty()) {
            activities.add("Completed Pomodoro session focus: " + focusSessions.get(focusSessions.size() - 1).getFocusDuration() + "m");
        }
        if (!pendingAssignments.isEmpty()) {
            activities.add("Pending assignment due: " + pendingAssignments.get(0).getTitle());
        } else {
            activities.add("All caught up on assignments!");
        }
        activities.add("Logged in and updated dashboard.");
        
        dashboard.put("recentActivities", activities);

        return ResponseEntity.ok(dashboard);
    }
}
