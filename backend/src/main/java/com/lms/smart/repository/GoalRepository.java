package com.lms.smart.repository;

import com.lms.smart.model.Goal;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface GoalRepository extends JpaRepository<Goal, Long> {
    List<Goal> findByUserId(Long userId);
    List<Goal> findByUserIdAndDate(Long userId, LocalDate date);
    List<Goal> findByUserIdAndType(Long userId, String type);
}
