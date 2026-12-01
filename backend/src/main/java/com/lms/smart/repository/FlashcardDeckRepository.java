package com.lms.smart.repository;

import com.lms.smart.model.FlashcardDeck;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FlashcardDeckRepository extends JpaRepository<FlashcardDeck, Long> {
    List<FlashcardDeck> findByUserId(Long userId);
    List<FlashcardDeck> findByNoteId(Long noteId);
}
