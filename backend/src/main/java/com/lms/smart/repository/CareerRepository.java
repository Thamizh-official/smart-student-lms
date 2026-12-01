package com.lms.smart.repository;

import com.lms.smart.model.Career;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CareerRepository extends JpaRepository<Career, Long> {
    Optional<Career> findByUserId(Long userId);
}
