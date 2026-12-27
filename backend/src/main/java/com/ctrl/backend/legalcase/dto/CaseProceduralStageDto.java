package com.ctrl.backend.legalcase.dto;

public record CaseProceduralStageDto(
        Long id,
        String name,
        Integer sequenceOrder,
        Integer dueBusinessDays,
        Integer estimatedHours,
        Long legalCaseId,
        Long sourceStageId) {
}
