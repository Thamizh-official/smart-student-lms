package com.lms.smart.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "flashcard_decks")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FlashcardDeck {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "note_id")
    private Long noteId;

    @Column(nullable = false, length = 100)
    private String title;
}
