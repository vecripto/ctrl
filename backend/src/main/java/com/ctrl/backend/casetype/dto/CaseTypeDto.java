package com.ctrl.backend.casetype.dto;

import com.ctrl.backend.casetype.CaseNature;

public record CaseTypeDto(Long id, String code, String name, CaseNature nature) {
}
