package com.ctrl.backend.casedata.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CaseDataRequest(
        @NotNull Long legalCaseId,
        @NotBlank String content) {
}
