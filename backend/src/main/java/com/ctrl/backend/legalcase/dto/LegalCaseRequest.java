package com.ctrl.backend.legalcase.dto;

import com.ctrl.backend.legalcase.CaseStatus;

import jakarta.validation.constraints.NotNull;

public record LegalCaseRequest(
        @NotNull Long caseTypeId,
        String externalCode,
        @NotNull CaseStatus status) {
}
