package com.lms.smart.repository;

import com.lms.smart.model.AcademicMark;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AcademicMarkRepository extends JpaRepository<AcademicMark, Long> {
    List<AcademicMark> findByUserId(Long userId);
    List<AcademicMark> findByUserIdAndSemester(Long userId, Integer semester);
}
