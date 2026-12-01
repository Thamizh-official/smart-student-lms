package com.lms.smart.controller;

import com.lms.smart.model.Goal;
import com.lms.smart.model.Profile;
import com.lms.smart.repository.GoalRepository;
import com.lms.smart.repository.ProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/goals")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class GoalController {

    private final GoalRepository goalRepository;
    private final ProfileRepository profileRepository;

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Goal>> getGoals(@PathVariable Long userId) {
        return ResponseEntity.ok(goalRepository.findByUserId(userId));
    }

    @PostMapping
    public ResponseEntity<Goal> createGoal(@RequestBody Goal goal) {
        if (goal.getDate() == null) {
            goal.setDate(LocalDate.now());
        }
        return ResponseEntity.ok(goalRepository.save(goal));
    }

    @PutMapping("/{id}/progress")
    public ResponseEntity<?> updateProgress(@PathVariable Long id, @RequestBody Map<String, Integer> payload) {
        Optional<Goal> goalOpt = goalRepository.findById(id);
        if (goalOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Goal goal = goalOpt.get();
        int increment = payload.getOrDefault("value", 1);
        goal.setCurrentValue(goal.getCurrentValue() + increment);

        if (goal.getCurrentValue() >= goal.getTargetValue()) {
            goal.setCurrentValue(goal.getTargetValue());
            if (!goal.getIsCompleted()) {
                goal.setIsCompleted(true);
                // Award XP to user for goal completion
                Optional<Profile> profileOpt = profileRepository.findById(goal.getUserId());
                if (profileOpt.isPresent()) {
                    Profile profile = profileOpt.get();
                    profile.setXp(profile.getXp() + 100); // 100 XP per goal
                    // Check streak count
                    profile.setStudyStreak(profile.getStudyStreak() + 1);
                    profileRepository.save(profile);
                }
            }
        }

        return ResponseEntity.ok(goalRepository.save(goal));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteGoal(@PathVariable Long id) {
        goalRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Goal deleted successfully."));
    }
}
