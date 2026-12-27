package com.ctrl.backend.caserelevantfact.dto;

import java.time.Instant;

import com.ctrl.backend.audit.EditAction;

public record CaseRelevantFactLogDto(
        Long id,
        String content,
        EditAction action,
        Instant editedAt,
        Long editedByUserId,
        String editedByUsername) {
}
