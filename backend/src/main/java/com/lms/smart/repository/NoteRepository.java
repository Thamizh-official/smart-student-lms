package com.lms.smart.repository;

import com.lms.smart.model.Note;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NoteRepository extends JpaRepository<Note, Long> {
    List<Note> findByUserId(Long userId);
    List<Note> findByUserIdAndIsApproved(Long userId, Boolean isApproved);
    List<Note> findByIsApproved(Boolean isApproved);
    List<Note> findByUserIdAndIsFavorite(Long userId, Boolean isFavorite);
    List<Note> findByUserIdAndFolderName(Long userId, String folderName);
    List<Note> findByUserIdAndTitleContainingIgnoreCase(Long userId, String query);
}
