package com.lms.smart.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "quizzes")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Quiz {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "note_id")
    private Long noteId;

    @Column(nullable = false, length = 100)
    private String title;

    @Column(length = 15)
    private String difficulty = "MEDIUM"; // EASY, MEDIUM, HARD

    @Column(name = "questions_json", columnDefinition = "TEXT", nullable = false)
    private String questionsJson; // JSON representation of quiz questions
}
