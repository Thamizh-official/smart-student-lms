package com.lms.smart.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "profiles")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Profile {

    @Id
    @Column(name = "user_id")
    private Long userId;

    @Column(name = "first_name", length = 50)
    private String firstName;

    @Column(name = "last_name", length = 50)
    private String lastName;

    @Column(name = "attendance_rate")
    private Double attendanceRate = 100.0;

    @Column(name = "current_gpa")
    private Double currentGpa = 4.0;

    @Column(name = "target_gpa")
    private Double targetGpa = 4.0;

    @Column(name = "study_streak")
    private Integer studyStreak = 0;

    private Integer xp = 0;

    private Integer level = 1;

    @Column(columnDefinition = "TEXT")
    private String badges; // JSON array of string names
}
