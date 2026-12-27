package com.ctrl.backend.casetype.dto;

import com.ctrl.backend.casetype.CaseNature;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CaseTypeRequest(
        @NotBlank String code,
        @NotBlank String name,
        @NotNull CaseNature nature) {
}
