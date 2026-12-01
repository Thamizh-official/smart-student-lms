package com.lms.smart.repository;

import com.lms.smart.model.Assignment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;

public interface AssignmentRepository extends JpaRepository<Assignment, Long> {
    List<Assignment> findByUserId(Long userId);
    List<Assignment> findByUserIdAndStatus(Long userId, String status);
    List<Assignment> findByUserIdAndDeadlineAfter(Long userId, LocalDateTime now);
}
