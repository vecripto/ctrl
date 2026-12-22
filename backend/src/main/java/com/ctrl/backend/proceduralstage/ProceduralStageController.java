package com.ctrl.backend.proceduralstage;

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

import com.ctrl.backend.proceduralstage.dto.ProceduralStageDto;
import com.ctrl.backend.proceduralstage.dto.ProceduralStageRequest;
import com.ctrl.backend.security.RequiresResource;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/procedural-stages")
public class ProceduralStageController {

    private final ProceduralStageService proceduralStageService;

    public ProceduralStageController(ProceduralStageService proceduralStageService) {
        this.proceduralStageService = proceduralStageService;
    }

    @GetMapping
    @RequiresResource("menu.procedural-stages")
    public List<ProceduralStageDto> listStages(@RequestParam(required = false) Long caseTypeId) {
        return proceduralStageService.listStages(caseTypeId);
    }

    @GetMapping("/{id}")
    @RequiresResource("menu.procedural-stages")
    public ProceduralStageDto getStage(@PathVariable Long id) {
        return proceduralStageService.getStage(id);
    }

    @PostMapping
    @RequiresResource("procedural-stages.create")
    public ResponseEntity<ProceduralStageDto> createStage(@Valid @RequestBody ProceduralStageRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(proceduralStageService.createStage(request));
    }

    @PutMapping("/{id}")
    @RequiresResource("procedural-stages.update")
    public ProceduralStageDto updateStage(@PathVariable Long id, @Valid @RequestBody ProceduralStageRequest request) {
        return proceduralStageService.updateStage(id, request);
    }

    @DeleteMapping("/{id}")
    @RequiresResource("procedural-stages.delete")
    public ResponseEntity<Void> deleteStage(@PathVariable Long id) {
        proceduralStageService.deleteStage(id);
        return ResponseEntity.noContent().build();
    }
}
