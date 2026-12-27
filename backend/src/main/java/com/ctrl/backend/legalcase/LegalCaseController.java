package com.ctrl.backend.legalcase;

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

import com.ctrl.backend.claimant.dto.ClaimantDto;
import com.ctrl.backend.legalcase.dto.CaseClaimantLogDto;
import com.ctrl.backend.legalcase.dto.CaseProceduralStageDto;
import com.ctrl.backend.legalcase.dto.LegalCaseDto;
import com.ctrl.backend.legalcase.dto.LegalCaseRequest;
import com.ctrl.backend.security.RequiresResource;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/legal-cases")
public class LegalCaseController {

    private final LegalCaseService legalCaseService;

    public LegalCaseController(LegalCaseService legalCaseService) {
        this.legalCaseService = legalCaseService;
    }

    @GetMapping
    @RequiresResource("menu.cases")
    public List<LegalCaseDto> listCases() {
        return legalCaseService.listCases();
    }

    @GetMapping("/{id}")
    @RequiresResource("menu.cases")
    public LegalCaseDto getCase(@PathVariable Long id) {
        return legalCaseService.getCase(id);
    }

    @PostMapping
    @RequiresResource("cases.create")
    public ResponseEntity<LegalCaseDto> createCase() {
        return ResponseEntity.status(HttpStatus.CREATED).body(legalCaseService.createCase());
    }

    @PutMapping("/{id}")
    @RequiresResource("cases.update")
    public LegalCaseDto updateCase(@PathVariable Long id, @Valid @RequestBody LegalCaseRequest request) {
        return legalCaseService.updateCase(id, request);
    }

    @DeleteMapping("/{id}")
    @RequiresResource("cases.delete")
    public ResponseEntity<Void> deleteCase(@PathVariable Long id) {
        legalCaseService.deleteCase(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/claimants")
    @RequiresResource("menu.cases")
    public List<ClaimantDto> getClaimants(@PathVariable Long id) {
        return legalCaseService.getClaimantsForCase(id);
    }

    @PostMapping("/{id}/claimants/{claimantId}")
    @RequiresResource("cases.claimants.add")
    public ResponseEntity<Void> assignClaimant(@PathVariable Long id, @PathVariable Long claimantId) {
        legalCaseService.assignClaimant(id, claimantId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}/claimants/{claimantId}")
    @RequiresResource("cases.claimants.remove")
    public ResponseEntity<Void> removeClaimant(@PathVariable Long id, @PathVariable Long claimantId) {
        legalCaseService.removeClaimant(id, claimantId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/claimants/logs")
    @RequiresResource("menu.cases")
    public List<CaseClaimantLogDto> getClaimantLogs(@PathVariable Long id) {
        return legalCaseService.listClaimantLogs(id);
    }

    @GetMapping("/{id}/procedural-stages")
    @RequiresResource("menu.cases")
    public List<CaseProceduralStageDto> getProceduralStages(@PathVariable Long id) {
        return legalCaseService.listProceduralStagesForCase(id);
    }
}
