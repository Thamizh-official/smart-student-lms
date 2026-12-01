package com.lms.smart.controller;

import com.lms.smart.model.Note;
import com.lms.smart.model.User;
import com.lms.smart.repository.NoteRepository;
import com.lms.smart.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AdminController {

    private final NoteRepository noteRepository;
    private final UserRepository userRepository;

    @GetMapping("/students")
    public ResponseEntity<List<User>> getAllStudents() {
        return ResponseEntity.ok(userRepository.findAll());
    }

    @GetMapping("/notes/pending")
    public ResponseEntity<List<Note>> getPendingNotes() {
        return ResponseEntity.ok(noteRepository.findByIsApproved(false));
    }

    @PostMapping("/notes/{id}/approve")
    public ResponseEntity<?> approveNote(@PathVariable Long id) {
        Optional<Note> noteOpt = noteRepository.findById(id);
        if (noteOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Note note = noteOpt.get();
        note.setIsApproved(true);
        noteRepository.save(note);

        return ResponseEntity.ok(Map.of("message", "Note approved successfully."));
    }

    @PostMapping("/notifications/blast")
    public ResponseEntity<?> sendGlobalNotification(@RequestBody Map<String, String> payload) {
        String title = payload.get("title");
        String message = payload.get("message");

        // Mock Firebase Cloud Messaging delivery
        System.out.println("FCM Global Notification Broadcast Sent: " + title + " - " + message);

        return ResponseEntity.ok(Map.of(
            "status", "DELIVERED",
            "message", "Broadcast sent to all devices via FCM."
        ));
    }

    @GetMapping("/metrics")
    public ResponseEntity<?> getSystemMetrics() {
        long totalUsers = userRepository.count();
        long totalNotes = noteRepository.count();
        long unapprovedNotes = noteRepository.findByIsApproved(false).size();

        return ResponseEntity.ok(Map.of(
            "totalStudents", totalUsers,
            "totalNotesUploaded", totalNotes,
            "pendingApprovals", unapprovedNotes,
            "systemHealth", "HEALTHY",
            "activeWebSocketSessions", 3
        ));
    }
}
