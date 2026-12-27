package com.ctrl.backend.claimant.dto;

import java.time.LocalDate;

import com.ctrl.backend.claimant.PersonType;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Past;

public record ClaimantRequest(
        String firstName,
        String lastName,
        PersonType personType,
        Long documentTypeId,
        String documentNumber,
        String documentIssuePlace,
        String primaryPhone,
        @Email String primaryEmail,
        String secondaryPhone,
        @Email String secondaryEmail,
        @Past LocalDate birthDate,
        @Past LocalDate documentIssueDate,
        String birthPlace,
        String address,
        String city,
        String department,
        String country) {
}
