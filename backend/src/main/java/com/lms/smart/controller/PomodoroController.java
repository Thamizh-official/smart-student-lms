package com.lms.smart.controller;

import com.lms.smart.model.PomodoroSession;
import com.lms.smart.model.Profile;
import com.lms.smart.repository.PomodoroRepository;
import com.lms.smart.repository.ProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/pomodoro")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PomodoroController {

    private final PomodoroRepository pomodoroRepository;
    private final ProfileRepository profileRepository;

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<PomodoroSession>> getSessionsByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(pomodoroRepository.findByUserId(userId));
    }

    @PostMapping
    public ResponseEntity<?> logSession(@RequestBody PomodoroSession session) {
        PomodoroSession saved = pomodoroRepository.save(session);

        // Award streak and XP points
        Optional<Profile> profileOpt = profileRepository.findById(session.getUserId());
        if (profileOpt.isPresent()) {
            Profile profile = profileOpt.get();
            profile.setXp(profile.getXp() + 20); // 20 XP per Pomodoro focus session
            profileRepository.save(profile);
        }

        return ResponseEntity.ok(saved);
    }
}
