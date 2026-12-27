package com.ctrl.backend.user.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UserCreateRequest(
        @NotBlank @Size(min = 3, max = 50) String username,
        @NotBlank String firstName,
        @NotBlank String lastName,
        @NotBlank @Size(min = 6) String password,
        @NotBlank @Email String email) {
}
