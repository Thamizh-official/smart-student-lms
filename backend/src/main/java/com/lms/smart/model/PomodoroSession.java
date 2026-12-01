package com.lms.smart.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "pomodoro_sessions")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PomodoroSession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "focus_duration", nullable = false)
    private Integer focusDuration; // minutes

    @Column(name = "break_duration", nullable = false)
    private Integer breakDuration; // minutes

    @Column(name = "completed_at", insertable = false, updatable = false)
    private LocalDateTime completedAt;
}
