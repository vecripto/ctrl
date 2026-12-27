package com.ctrl.backend.casefact.dto;

import java.time.Instant;

import com.ctrl.backend.audit.EditAction;

public record CaseFactLogDto(
        Long id,
        String content,
        EditAction action,
        Instant editedAt,
        Long editedByUserId,
        String editedByUsername) {
}
