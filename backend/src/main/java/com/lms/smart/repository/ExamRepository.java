package com.lms.smart.repository;

import com.lms.smart.model.Exam;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;

public interface ExamRepository extends JpaRepository<Exam, Long> {
    List<Exam> findByUserId(Long userId);
    List<Exam> findByUserIdAndExamDateAfter(Long userId, LocalDateTime now);
}
