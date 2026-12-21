package com.ctrl.backend.client.dto;

import java.time.LocalDate;

import com.ctrl.backend.client.PersonType;

public record ClientDto(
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
