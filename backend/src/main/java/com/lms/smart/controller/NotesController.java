package com.lms.smart.controller;

import com.lms.smart.model.Note;
import com.lms.smart.repository.NoteRepository;
import com.lms.smart.service.GeminiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/notes")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class NotesController {

    private final NoteRepository noteRepository;
    private final GeminiService geminiService;

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Note>> getNotes(@PathVariable Long userId) {
        return ResponseEntity.ok(noteRepository.findByUserIdAndIsApproved(userId, true));
    }

    @PostMapping
    public ResponseEntity<Note> createNote(@RequestBody Note note) {
        // By default, student notes are approved. Admins can moderate.
        note.setIsApproved(true);
        return ResponseEntity.ok(noteRepository.save(note));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateNote(@PathVariable Long id, @RequestBody Note noteDetails) {
        Optional<Note> noteOpt = noteRepository.findById(id);
        if (noteOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Note note = noteOpt.get();
        note.setTitle(noteDetails.getTitle());
        note.setFolderName(noteDetails.getFolderName());
        note.setFileUrl(noteDetails.getFileUrl());
        note.setOcrContent(noteDetails.getOcrContent());
        note.setIsFavorite(noteDetails.getIsFavorite());

        return ResponseEntity.ok(noteRepository.save(note));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteNote(@PathVariable Long id) {
        noteRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Note deleted successfully."));
    }

    @PostMapping("/{id}/favorite")
    public ResponseEntity<?> toggleFavorite(@PathVariable Long id) {
        Optional<Note> noteOpt = noteRepository.findById(id);
        if (noteOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Note note = noteOpt.get();
        note.setIsFavorite(!note.getIsFavorite());
        return ResponseEntity.ok(noteRepository.save(note));
    }

    @GetMapping("/search/{userId}")
    public ResponseEntity<List<Note>> searchNotes(@PathVariable Long userId, @RequestParam String q) {
        return ResponseEntity.ok(noteRepository.findByUserIdAndTitleContainingIgnoreCase(userId, q));
    }

    // AI OCR trigger for handwritten notes
    @PostMapping("/{id}/ocr")
    public ResponseEntity<?> performOcr(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        Optional<Note> noteOpt = noteRepository.findById(id);
        if (noteOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Note note = noteOpt.get();
        String imageUrl = payload.getOrDefault("imageUrl", note.getFileUrl());

        // Call Gemini multimodal model to extract handwritten details
        String ocrPrompt = "Transcribe this study note image or document link content accurately. Keep it clean and formatted in markdown: " + imageUrl;
        String ocrResult = geminiService.generateContent(ocrPrompt);

        note.setOcrContent(ocrResult);
        noteRepository.save(note);

        return ResponseEntity.ok(Map.of(
            "ocrContent", ocrResult,
            "message", "OCR transcription successful."
        ));
    }
}
