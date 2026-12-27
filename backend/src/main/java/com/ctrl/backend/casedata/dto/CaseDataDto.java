package com.ctrl.backend.casedata.dto;

import java.time.Instant;

public record CaseDataDto(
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
