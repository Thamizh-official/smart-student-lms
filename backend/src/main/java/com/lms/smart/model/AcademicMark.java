package com.lms.smart.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "academic_marks")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AcademicMark {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(nullable = false)
    private Integer semester;

    @Column(nullable = false, length = 100)
    private String subject;

    private Double marks = 0.0;

    @Column(name = "max_marks")
    private Double maxMarks = 100.0;

    private Double gpa = 4.0;

    private Integer credits = 3;
}
