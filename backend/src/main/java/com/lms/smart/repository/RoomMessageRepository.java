package com.lms.smart.repository;

import com.lms.smart.model.RoomMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RoomMessageRepository extends JpaRepository<RoomMessage, Long> {
    List<RoomMessage> findByRoomIdOrderByCreatedAtAsc(Long roomId);
}
