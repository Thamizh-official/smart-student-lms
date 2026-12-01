package com.lms.smart.repository;

import com.lms.smart.model.TimetableEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TimetableRepository extends JpaRepository<TimetableEvent, Long> {
    List<TimetableEvent> findByUserId(Long userId);
    List<TimetableEvent> findByUserIdAndDayOfWeek(Long userId, String dayOfWeek);
}
