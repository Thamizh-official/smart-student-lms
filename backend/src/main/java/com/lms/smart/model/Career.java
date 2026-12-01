package com.lms.smart.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "careers")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Career {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "resume_text", columnDefinition = "TEXT")
    private String resumeText;

    @Column(name = "ats_score")
    private Integer atsScore = 0;

    @Column(name = "career_path_suggestions", columnDefinition = "TEXT")
    private String careerPathSuggestions;
}
