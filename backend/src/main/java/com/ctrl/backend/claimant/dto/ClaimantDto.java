package com.ctrl.backend.claimant.dto;

import java.time.LocalDate;

import com.ctrl.backend.claimant.PersonType;

public record ClaimantDto(
        Long id,
        String firstName,
        String lastName,
        PersonType personType,
        Long documentTypeId,
        String documentTypeCode,
        String documentTypeName,
        String documentNumber,
        String documentIssuePlace,
        String primaryPhone,
        String primaryEmail,
        String secondaryPhone,
        String secondaryEmail,
        LocalDate birthDate,
        LocalDate documentIssueDate,
        String birthPlace,
        String address,
        String city,
        String department,
        String country) {
}
