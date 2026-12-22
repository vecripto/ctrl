package com.ctrl.backend.accionante.dto;

import java.time.LocalDate;

import com.ctrl.backend.accionante.PersonType;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;

public record AccionanteRequest(
        @NotBlank String name,
        @NotNull PersonType personType,
        @NotNull Long documentTypeId,
        @NotBlank String documentNumber,
        @NotBlank String primaryPhone,
        @NotBlank @Email String primaryEmail,
        @NotNull @Past LocalDate birthDate,
        @NotNull @Past LocalDate documentIssueDate,
        @NotBlank String birthPlace) {
}
