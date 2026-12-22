package com.ctrl.backend.casetype;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ctrl.backend.casetype.dto.CaseTypeDto;
import com.ctrl.backend.casetype.dto.CaseTypeRequest;
import com.ctrl.backend.security.RequiresResource;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/case-types")
public class CaseTypeController {

    private final CaseTypeService caseTypeService;

    public CaseTypeController(CaseTypeService caseTypeService) {
        this.caseTypeService = caseTypeService;
    }

    @GetMapping
    public List<CaseTypeDto> listCaseTypes() {
        return caseTypeService.listCaseTypes();
    }

    @GetMapping("/{id}")
    @RequiresResource("menu.case-types")
    public CaseTypeDto getCaseType(@PathVariable Long id) {
        return caseTypeService.getCaseType(id);
    }

    @PostMapping
    @RequiresResource("case-types.create")
    public ResponseEntity<CaseTypeDto> createCaseType(@Valid @RequestBody CaseTypeRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(caseTypeService.createCaseType(request));
    }

    @PutMapping("/{id}")
    @RequiresResource("case-types.update")
    public CaseTypeDto updateCaseType(@PathVariable Long id, @Valid @RequestBody CaseTypeRequest request) {
        return caseTypeService.updateCaseType(id, request);
    }

    @DeleteMapping("/{id}")
    @RequiresResource("case-types.delete")
    public ResponseEntity<Void> deleteCaseType(@PathVariable Long id) {
        caseTypeService.deleteCaseType(id);
        return ResponseEntity.noContent().build();
    }
}
