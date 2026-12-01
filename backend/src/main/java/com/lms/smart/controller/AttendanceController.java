package com.lms.smart.controller;

import com.lms.smart.model.Attendance;
import com.lms.smart.model.Profile;
import com.lms.smart.repository.AttendanceRepository;
import com.lms.smart.repository.ProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/attendance")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AttendanceController {

    private final AttendanceRepository attendanceRepository;
    private final ProfileRepository profileRepository;

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Attendance>> getAttendance(@PathVariable Long userId) {
        return ResponseEntity.ok(attendanceRepository.findByUserId(userId));
    }

    @PostMapping
    public ResponseEntity<Attendance> addSubject(@RequestBody Attendance attendance) {
        return ResponseEntity.ok(attendanceRepository.save(attendance));
    }

    @PutMapping("/{id}/update")
    public ResponseEntity<?> updateClasses(@PathVariable Long id, @RequestBody Map<String, Integer> payload) {
        Optional<Attendance> attendanceOpt = attendanceRepository.findById(id);
        if (attendanceOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Attendance att = attendanceOpt.get();
        int totalIncrement = payload.getOrDefault("totalIncrement", 1);
        int attendedIncrement = payload.getOrDefault("attendedIncrement", 1);

        att.setTotalClasses(att.getTotalClasses() + totalIncrement);
        att.setAttendedClasses(att.getAttendedClasses() + attendedIncrement);
        
        Attendance saved = attendanceRepository.save(att);

        // Update overall attendance rate in profile
        List<Attendance> allAtt = attendanceRepository.findByUserId(att.getUserId());
        double overallRate = allAtt.stream()
                .filter(a -> a.getTotalClasses() > 0)
                .mapToDouble(a -> (double) a.getAttendedClasses() / a.getTotalClasses())
                .average()
                .orElse(1.0) * 100.0;

        Optional<Profile> profileOpt = profileRepository.findById(att.getUserId());
        if (profileOpt.isPresent()) {
            Profile p = profileOpt.get();
            p.setAttendanceRate(overallRate);
            profileRepository.save(p);
        }

        boolean lowAttendanceAlert = false;
        double subjectRate = att.getTotalClasses() > 0 ? ((double) att.getAttendedClasses() / att.getTotalClasses()) * 100.0 : 100.0;
        if (subjectRate < 75.0) {
            lowAttendanceAlert = true;
        }

        return ResponseEntity.ok(Map.of(
            "attendance", saved,
            "overallRate", overallRate,
            "lowAttendanceAlert", lowAttendanceAlert,
            "alertMessage", lowAttendanceAlert ? "Warning: Attendance in " + att.getSubject() + " falls below the 75% threshold!" : ""
        ));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> removeSubject(@PathVariable Long id) {
        attendanceRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Subject attendance tracking deleted."));
    }
}
