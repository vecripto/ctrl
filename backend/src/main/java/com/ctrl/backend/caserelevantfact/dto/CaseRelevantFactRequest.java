package com.ctrl.backend.caserelevantfact.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CaseRelevantFactRequest(
        @NotNull Long legalCaseId,
        @NotBlank String content) {
}
