package com.ctrl.backend.casetype;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ctrl.backend.casetype.dto.CaseTypeDto;
import com.ctrl.backend.casetype.dto.CaseTypeRequest;
import com.ctrl.backend.legalcase.LegalCaseRepository;
import com.ctrl.backend.proceduralstage.ProceduralStageRepository;

@Service
public class CaseTypeService {

    private final CaseTypeRepository caseTypeRepository;
    private final LegalCaseRepository legalCaseRepository;
    private final ProceduralStageRepository proceduralStageRepository;

    public CaseTypeService(
            CaseTypeRepository caseTypeRepository,
            LegalCaseRepository legalCaseRepository,
            ProceduralStageRepository proceduralStageRepository) {
        this.caseTypeRepository = caseTypeRepository;
        this.legalCaseRepository = legalCaseRepository;
        this.proceduralStageRepository = proceduralStageRepository;
    }

    @Transactional(readOnly = true)
    public List<CaseTypeDto> listCaseTypes() {
        return caseTypeRepository.findAll().stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public CaseTypeDto getCaseType(Long caseTypeId) {
        return toDto(findCaseType(caseTypeId));
    }

    @Transactional
    public CaseTypeDto createCaseType(CaseTypeRequest request) {
        if (caseTypeRepository.existsByCode(request.code())) {
            throw new IllegalArgumentException("Ya existe un tipo de caso con ese código");
        }

        CaseType caseType = new CaseType();
        caseType.setCode(request.code());
        caseType.setName(request.name());
        caseType.setNature(request.nature());
        caseTypeRepository.save(caseType);
        return toDto(caseType);
    }

    @Transactional
    public CaseTypeDto updateCaseType(Long caseTypeId, CaseTypeRequest request) {
        CaseType caseType = findCaseType(caseTypeId);

        if (!caseType.getCode().equals(request.code()) && caseTypeRepository.existsByCode(request.code())) {
            throw new IllegalArgumentException("Ya existe un tipo de caso con ese código");
        }

        caseType.setCode(request.code());
        caseType.setName(request.name());
        caseType.setNature(request.nature());
        caseTypeRepository.save(caseType);
        return toDto(caseType);
    }

    @Transactional
    public void deleteCaseType(Long caseTypeId) {
        CaseType caseType = findCaseType(caseTypeId);

        if (legalCaseRepository.existsByCaseType_Id(caseTypeId) || proceduralStageRepository.existsByCaseType_Id(caseTypeId)) {
            throw new IllegalArgumentException("No se puede eliminar un tipo de caso en uso por casos o etapas procesales");
        }

        caseTypeRepository.delete(caseType);
    }

    private CaseType findCaseType(Long caseTypeId) {
        return caseTypeRepository.findById(caseTypeId)
                .orElseThrow(() -> new IllegalArgumentException("El tipo de caso no existe"));
    }

    private CaseTypeDto toDto(CaseType caseType) {
        return new CaseTypeDto(caseType.getId(), caseType.getCode(), caseType.getName(), caseType.getNature());
    }
}
