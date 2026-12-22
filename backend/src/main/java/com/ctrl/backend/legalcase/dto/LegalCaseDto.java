package com.ctrl.backend.legalcase.dto;

public record LegalCaseDto(
        Long id,
        String code,
        Long caseTypeId,
        String caseTypeCode,
        String caseTypeName,
        int accionanteCount) {
}
