package com.ctrl.backend.accionante.dto;

import java.time.LocalDate;

import com.ctrl.backend.accionante.PersonType;

public record AccionanteDto(
        Long id,
        String name,
        PersonType personType,
        Long documentTypeId,
        String documentTypeCode,
        String documentTypeName,
        String documentNumber,
        String primaryPhone,
        String primaryEmail,
        LocalDate birthDate,
        LocalDate documentIssueDate,
        String birthPlace) {
}
