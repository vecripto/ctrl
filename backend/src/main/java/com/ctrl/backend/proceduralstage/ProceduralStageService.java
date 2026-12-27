package com.ctrl.backend.proceduralstage;

import java.util.Comparator;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ctrl.backend.casetype.CaseType;
import com.ctrl.backend.casetype.CaseTypeRepository;
import com.ctrl.backend.legalcase.CaseProceduralStageRepository;
import com.ctrl.backend.proceduralstage.dto.ProceduralStageDto;
import com.ctrl.backend.proceduralstage.dto.ProceduralStageRequest;

@Service
public class ProceduralStageService {

    private final ProceduralStageRepository proceduralStageRepository;
    private final CaseTypeRepository caseTypeRepository;
    private final CaseProceduralStageRepository caseProceduralStageRepository;

    public ProceduralStageService(
            ProceduralStageRepository proceduralStageRepository,
            CaseTypeRepository caseTypeRepository,
            CaseProceduralStageRepository caseProceduralStageRepository) {
        this.proceduralStageRepository = proceduralStageRepository;
        this.caseTypeRepository = caseTypeRepository;
        this.caseProceduralStageRepository = caseProceduralStageRepository;
    }

    @Transactional(readOnly = true)
    public List<ProceduralStageDto> listStages(Long caseTypeId) {
        List<ProceduralStage> stages = caseTypeId == null
                ? proceduralStageRepository.findAll()
                : proceduralStageRepository.findByCaseType_Id(caseTypeId);
        return stages.stream()
                .sorted(Comparator.comparing(ProceduralStage::getSequenceOrder))
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProceduralStageDto getStage(Long stageId) {
        return toDto(findStage(stageId));
    }

    @Transactional
    public ProceduralStageDto createStage(ProceduralStageRequest request) {
        if (proceduralStageRepository.existsByCaseType_IdAndSequenceOrder(request.caseTypeId(), request.sequenceOrder())) {
            throw new IllegalArgumentException("Ya existe una etapa con ese orden para este tipo de caso");
        }

        ProceduralStage stage = new ProceduralStage();
        applyRequest(stage, request);
        proceduralStageRepository.save(stage);
        return toDto(stage);
    }

    @Transactional
    public ProceduralStageDto updateStage(Long stageId, ProceduralStageRequest request) {
        ProceduralStage stage = findStage(stageId);

        boolean orderChanged = !request.sequenceOrder().equals(stage.getSequenceOrder());
        boolean caseTypeChanged = !request.caseTypeId().equals(stage.getCaseType().getId());
        if ((orderChanged || caseTypeChanged)
                && proceduralStageRepository.existsByCaseType_IdAndSequenceOrder(request.caseTypeId(), request.sequenceOrder())) {
            throw new IllegalArgumentException("Ya existe una etapa con ese orden para este tipo de caso");
        }

        applyRequest(stage, request);
        proceduralStageRepository.save(stage);
        return toDto(stage);
    }

    @Transactional
    public void deleteStage(Long stageId) {
        ProceduralStage stage = findStage(stageId);

        if (caseProceduralStageRepository.existsBySourceStage_Id(stageId)) {
            throw new IllegalArgumentException("No se puede eliminar la etapa procesal porque ya fue copiada a uno o más casos");
        }

        proceduralStageRepository.delete(stage);
    }

    private void applyRequest(ProceduralStage stage, ProceduralStageRequest request) {
        CaseType caseType = caseTypeRepository.findById(request.caseTypeId())
                .orElseThrow(() -> new IllegalArgumentException("El tipo de caso no existe"));

        stage.setName(request.name());
        stage.setSequenceOrder(request.sequenceOrder());
        stage.setDueBusinessDays(request.dueBusinessDays());
        stage.setEstimatedHours(request.estimatedHours());
        stage.setCaseType(caseType);
    }

    private ProceduralStage findStage(Long stageId) {
        return proceduralStageRepository.findById(stageId)
                .orElseThrow(() -> new IllegalArgumentException("La etapa procesal no existe"));
    }

    private ProceduralStageDto toDto(ProceduralStage stage) {
        CaseType caseType = stage.getCaseType();
        return new ProceduralStageDto(
                stage.getId(),
                stage.getName(),
                stage.getSequenceOrder(),
                stage.getDueBusinessDays(),
                stage.getEstimatedHours(),
                caseType.getId(),
                caseType.getCode(),
                caseType.getName());
    }
}
