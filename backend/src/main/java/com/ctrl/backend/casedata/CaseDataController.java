package com.ctrl.backend.casedata;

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

import com.ctrl.backend.casedata.dto.CaseDataDto;
import com.ctrl.backend.casedata.dto.CaseDataLogDto;
import com.ctrl.backend.casedata.dto.CaseDataRequest;
import com.ctrl.backend.security.RequiresResource;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/case-data")
public class CaseDataController {

    private final CaseDataService caseDataService;

    public CaseDataController(CaseDataService caseDataService) {
        this.caseDataService = caseDataService;
    }

    @GetMapping
    @RequiresResource("menu.cases")
    public List<CaseDataDto> list(@RequestParam Long legalCaseId) {
        return caseDataService.listByCase(legalCaseId);
    }

    @GetMapping("/deleted")
    @RequiresResource("menu.cases")
    public List<CaseDataDto> listDeleted(@RequestParam Long legalCaseId) {
        return caseDataService.listDeletedByCase(legalCaseId);
    }

    @PostMapping
    @RequiresResource("cases.data.create")
    public ResponseEntity<CaseDataDto> create(@Valid @RequestBody CaseDataRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(caseDataService.create(request));
    }

    @PutMapping("/{id}")
    @RequiresResource("cases.data.update")
    public CaseDataDto update(@PathVariable Long id, @Valid @RequestBody CaseDataRequest request) {
        return caseDataService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @RequiresResource("cases.data.delete")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        caseDataService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/logs")
    @RequiresResource("menu.cases")
    public List<CaseDataLogDto> listLogs(@PathVariable Long id) {
        return caseDataService.listLogs(id);
    }
}
