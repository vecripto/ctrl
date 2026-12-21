package com.ctrl.backend.auth.dto;

import java.util.Set;

public record MeResponse(String username, Set<String> resourceKeys) {
}
