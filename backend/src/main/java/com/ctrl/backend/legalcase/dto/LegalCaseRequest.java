package com.ctrl.backend.legalcase.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record LegalCaseRequest(
        @NotBlank String code,
        @NotNull Long caseTypeId) {
}
