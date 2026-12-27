package com.ctrl.backend.casedata.dto;

import java.time.Instant;

import com.ctrl.backend.audit.EditAction;

public record CaseDataLogDto(
        Long id,
        String content,
        EditAction action,
        Instant editedAt,
        Long editedByUserId,
        String editedByUsername) {
}
