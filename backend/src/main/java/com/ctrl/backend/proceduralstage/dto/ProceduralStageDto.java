package com.ctrl.backend.proceduralstage.dto;

public record ProceduralStageDto(
        Long id,
        String name,
        Integer sequenceOrder,
        Integer dueBusinessDays,
        Integer estimatedHours,
        Long caseTypeId,
        String caseTypeCode,
        String caseTypeName) {
}
