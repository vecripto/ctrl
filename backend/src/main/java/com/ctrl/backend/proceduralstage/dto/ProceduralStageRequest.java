package com.ctrl.backend.proceduralstage.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record ProceduralStageRequest(
        @NotBlank String name,
        @NotNull @Positive Integer sequenceOrder,
        @Positive Integer dueBusinessDays,
        @NotNull @Positive Integer estimatedHours,
        @NotNull Long caseTypeId) {
}
