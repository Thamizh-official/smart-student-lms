package com.lms.smart.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "notes")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Note {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(nullable = false, length = 100)
    private String title;

    @Column(name = "folder_name", length = 50)
    private String folderName = "General";

    @Column(name = "file_url")
    private String fileUrl;

    @Column(name = "ocr_content", columnDefinition = "TEXT")
    private String ocrContent;

    @Column(name = "is_favorite")
    private Boolean isFavorite = false;

    @Column(name = "is_approved")
    private Boolean isApproved = true;

    @Column(name = "created_at", insertable = false, updatable = false)
    private LocalDateTime createdAt;
}
