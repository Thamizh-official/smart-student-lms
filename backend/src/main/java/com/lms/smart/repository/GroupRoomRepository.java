package com.lms.smart.repository;

import com.lms.smart.model.GroupRoom;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface GroupRoomRepository extends JpaRepository<GroupRoom, Long> {
    Optional<GroupRoom> findByRoomName(String roomName);
}
