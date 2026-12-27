package com.ctrl.backend.casefact;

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

import com.ctrl.backend.casefact.dto.CaseFactDto;
import com.ctrl.backend.casefact.dto.CaseFactLogDto;
import com.ctrl.backend.casefact.dto.CaseFactRequest;
import com.ctrl.backend.security.RequiresResource;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/case-facts")
public class CaseFactController {

    private final CaseFactService caseFactService;

    public CaseFactController(CaseFactService caseFactService) {
        this.caseFactService = caseFactService;
    }

    @GetMapping
    @RequiresResource("menu.cases")
    public List<CaseFactDto> list(@RequestParam Long legalCaseId) {
        return caseFactService.listByCase(legalCaseId);
    }

    @GetMapping("/deleted")
    @RequiresResource("menu.cases")
    public List<CaseFactDto> listDeleted(@RequestParam Long legalCaseId) {
        return caseFactService.listDeletedByCase(legalCaseId);
    }

    @PostMapping
    @RequiresResource("cases.facts.create")
    public ResponseEntity<CaseFactDto> create(@Valid @RequestBody CaseFactRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(caseFactService.create(request));
    }

    @PutMapping("/{id}")
    @RequiresResource("cases.facts.update")
    public CaseFactDto update(@PathVariable Long id, @Valid @RequestBody CaseFactRequest request) {
        return caseFactService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @RequiresResource("cases.facts.delete")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        caseFactService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/logs")
    @RequiresResource("menu.cases")
    public List<CaseFactLogDto> listLogs(@PathVariable Long id) {
        return caseFactService.listLogs(id);
    }
}
