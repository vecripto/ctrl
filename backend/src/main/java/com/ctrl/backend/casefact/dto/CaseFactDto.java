package com.ctrl.backend.casefact.dto;

import java.time.Instant;

public record CaseFactDto(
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
