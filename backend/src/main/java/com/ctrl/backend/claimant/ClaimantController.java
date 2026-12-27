package com.ctrl.backend.claimant;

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
import com.ctrl.backend.claimant.dto.ClaimantRequest;
import com.ctrl.backend.legalcase.LegalCaseService;
import com.ctrl.backend.legalcase.dto.LegalCaseDto;
import com.ctrl.backend.security.RequiresResource;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/claimants")
public class ClaimantController {

    private final ClaimantService claimantService;
    private final LegalCaseService legalCaseService;

    public ClaimantController(ClaimantService claimantService, LegalCaseService legalCaseService) {
        this.claimantService = claimantService;
        this.legalCaseService = legalCaseService;
    }

    @GetMapping
    @RequiresResource("menu.claimants")
    public List<ClaimantDto> listClaimants() {
        return claimantService.listClaimants();
    }

    @GetMapping("/{id}")
    @RequiresResource("menu.claimants")
    public ClaimantDto getClaimant(@PathVariable Long id) {
        return claimantService.getClaimant(id);
    }

    @PostMapping
    @RequiresResource("claimants.create")
    public ResponseEntity<ClaimantDto> createClaimant(@Valid @RequestBody ClaimantRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(claimantService.createClaimant(request));
    }

    @PutMapping("/{id}")
    @RequiresResource("claimants.update")
    public ClaimantDto updateClaimant(@PathVariable Long id, @Valid @RequestBody ClaimantRequest request) {
        return claimantService.updateClaimant(id, request);
    }

    @DeleteMapping("/{id}")
    @RequiresResource("claimants.delete")
    public ResponseEntity<Void> deleteClaimant(@PathVariable Long id) {
        claimantService.deleteClaimant(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/cases")
    @RequiresResource("menu.claimants")
    public List<LegalCaseDto> getCasesForClaimant(@PathVariable Long id) {
        return legalCaseService.listCasesForClaimant(id);
    }
}
