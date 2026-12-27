package com.ctrl.backend.accionante;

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

import com.ctrl.backend.accionante.dto.AccionanteDto;
import com.ctrl.backend.accionante.dto.AccionanteRequest;
import com.ctrl.backend.legalcase.LegalCaseService;
import com.ctrl.backend.legalcase.dto.LegalCaseDto;
import com.ctrl.backend.security.RequiresResource;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/accionantes")
public class AccionanteController {

    private final AccionanteService accionanteService;
    private final LegalCaseService legalCaseService;

    public AccionanteController(AccionanteService accionanteService, LegalCaseService legalCaseService) {
        this.accionanteService = accionanteService;
        this.legalCaseService = legalCaseService;
    }

    @GetMapping
    @RequiresResource("menu.accionantes")
    public List<AccionanteDto> listAccionantes() {
        return accionanteService.listAccionantes();
    }

    @GetMapping("/{id}")
    @RequiresResource("menu.accionantes")
    public AccionanteDto getAccionante(@PathVariable Long id) {
        return accionanteService.getAccionante(id);
    }

    @PostMapping
    @RequiresResource("accionantes.create")
    public ResponseEntity<AccionanteDto> createAccionante(@Valid @RequestBody AccionanteRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(accionanteService.createAccionante(request));
    }

    @PutMapping("/{id}")
    @RequiresResource("accionantes.update")
    public AccionanteDto updateAccionante(@PathVariable Long id, @Valid @RequestBody AccionanteRequest request) {
        return accionanteService.updateAccionante(id, request);
    }

    @DeleteMapping("/{id}")
    @RequiresResource("accionantes.delete")
    public ResponseEntity<Void> deleteAccionante(@PathVariable Long id) {
        accionanteService.deleteAccionante(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/cases")
    @RequiresResource("menu.accionantes")
    public List<LegalCaseDto> getCasesForAccionante(@PathVariable Long id) {
        return legalCaseService.listCasesForAccionante(id);
    }
}
