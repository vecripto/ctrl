package com.ctrl.backend.resource.dto;

import com.ctrl.backend.resource.ResourceType;

public record ResourceDto(Long id, String key, String label, ResourceType type, String container) {
}
