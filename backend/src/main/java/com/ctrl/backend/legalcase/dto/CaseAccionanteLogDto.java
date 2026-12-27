package com.ctrl.backend.legalcase.dto;

import java.time.Instant;

import com.ctrl.backend.audit.EditAction;

public record CaseAccionanteLogDto(
        Long id,
        String content,
        EditAction action,
        Instant editedAt,
        Long editedByUserId,
        String editedByUsername) {
}
