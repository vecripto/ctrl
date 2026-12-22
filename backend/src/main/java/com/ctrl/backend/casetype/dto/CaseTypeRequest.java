package com.ctrl.backend.casetype.dto;

import jakarta.validation.constraints.NotBlank;

public record CaseTypeRequest(
        @NotBlank String code,
        @NotBlank String name) {
}
