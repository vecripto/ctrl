package com.ctrl.backend.caserelevantfact.dto;

import java.time.Instant;

public record CaseRelevantFactDto(
        Long id,
        Long legalCaseId,
        String content,
        Instant createdAt,
        Long createdByUserId,
        String createdByUsername,
        Instant updatedAt,
        Long updatedByUserId,
        String updatedByUsername,
        Instant deletedAt,
        Long deletedByUserId,
        String deletedByUsername) {
}
