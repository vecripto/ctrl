package com.ctrl.backend.legalcase.dto;

import java.time.Instant;

import com.ctrl.backend.legalcase.CaseStatus;

public record LegalCaseDto(
        Long id,
        String code,
        String externalCode,
        CaseStatus status,
        Long caseTypeId,
        String caseTypeCode,
        String caseTypeName,
        Instant createdAt,
        Long createdByUserId,
        String createdByUsername,
        int accionanteCount) {
}
