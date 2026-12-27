package com.ctrl.backend.user.dto;

public record UserSummaryDto(Long id, String username, String firstName, String lastName, String email, int rolesCount) {
}
