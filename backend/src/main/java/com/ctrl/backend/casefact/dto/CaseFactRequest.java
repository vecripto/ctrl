package com.ctrl.backend.casefact.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CaseFactRequest(
        @NotNull Long legalCaseId,
        @NotBlank String content) {
}
