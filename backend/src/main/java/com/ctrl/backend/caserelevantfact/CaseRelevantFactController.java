package com.ctrl.backend.caserelevantfact;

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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.ctrl.backend.caserelevantfact.dto.CaseRelevantFactDto;
import com.ctrl.backend.caserelevantfact.dto.CaseRelevantFactLogDto;
import com.ctrl.backend.caserelevantfact.dto.CaseRelevantFactRequest;
import com.ctrl.backend.security.RequiresResource;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/case-relevant-facts")
public class CaseRelevantFactController {

    private final CaseRelevantFactService caseRelevantFactService;

    public CaseRelevantFactController(CaseRelevantFactService caseRelevantFactService) {
        this.caseRelevantFactService = caseRelevantFactService;
    }

    @GetMapping
    @RequiresResource("menu.cases")
    public List<CaseRelevantFactDto> list(@RequestParam Long legalCaseId) {
        return caseRelevantFactService.listByCase(legalCaseId);
    }

    @GetMapping("/deleted")
    @RequiresResource("menu.cases")
    public List<CaseRelevantFactDto> listDeleted(@RequestParam Long legalCaseId) {
        return caseRelevantFactService.listDeletedByCase(legalCaseId);
    }

    @PostMapping
    @RequiresResource("cases.relevant-facts.create")
    public ResponseEntity<CaseRelevantFactDto> create(@Valid @RequestBody CaseRelevantFactRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(caseRelevantFactService.create(request));
    }

    @PutMapping("/{id}")
    @RequiresResource("cases.relevant-facts.update")
    public CaseRelevantFactDto update(@PathVariable Long id, @Valid @RequestBody CaseRelevantFactRequest request) {
        return caseRelevantFactService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @RequiresResource("cases.relevant-facts.delete")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        caseRelevantFactService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/logs")
    @RequiresResource("menu.cases")
    public List<CaseRelevantFactLogDto> listLogs(@PathVariable Long id) {
        return caseRelevantFactService.listLogs(id);
    }
}
