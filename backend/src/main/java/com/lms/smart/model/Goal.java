package com.lms.smart.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "goals")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Goal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(nullable = false, length = 100)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false, length = 20)
    private String type; // DAILY, WEEKLY, MONTHLY

    @Column(name = "target_value", nullable = false)
    private Integer targetValue;

    @Column(name = "current_value")
    private Integer currentValue = 0;

    @Column(name = "is_completed")
    private Boolean isCompleted = false;

    @Column(nullable = false)
    private LocalDate date;
}
