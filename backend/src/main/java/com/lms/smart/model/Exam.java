package com.lms.smart.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "exams")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Exam {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(nullable = false, length = 100)
    private String subject;

    @Column(name = "exam_date", nullable = false)
    private LocalDateTime examDate;

    @Column(length = 10)
    private String priority = "MEDIUM"; // HIGH, MEDIUM, LOW

    @Column(name = "revision_plan", columnDefinition = "TEXT")
    private String revisionPlan; // AI generated structured revision path
}
