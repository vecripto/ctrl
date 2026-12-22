package com.ctrl.backend.legalcase;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ctrl.backend.casetype.CaseType;
import com.ctrl.backend.casetype.CaseTypeRepository;
import com.ctrl.backend.accionante.Accionante;
import com.ctrl.backend.accionante.AccionanteRepository;
import com.ctrl.backend.accionante.dto.AccionanteDto;
import com.ctrl.backend.documenttype.DocumentType;
import com.ctrl.backend.legalcase.dto.LegalCaseDto;
import com.ctrl.backend.legalcase.dto.LegalCaseRequest;

@Service
public class LegalCaseService {

    private final LegalCaseRepository legalCaseRepository;
    private final AccionanteRepository accionanteRepository;
    private final CaseAccionanteRepository caseAccionanteRepository;
    private final CaseTypeRepository caseTypeRepository;

    public LegalCaseService(
            LegalCaseRepository legalCaseRepository,
            AccionanteRepository accionanteRepository,
            CaseAccionanteRepository caseAccionanteRepository,
            CaseTypeRepository caseTypeRepository) {
        this.legalCaseRepository = legalCaseRepository;
        this.accionanteRepository = accionanteRepository;
        this.caseAccionanteRepository = caseAccionanteRepository;
        this.caseTypeRepository = caseTypeRepository;
    }

    @Transactional(readOnly = true)
    public List<LegalCaseDto> listCases() {
        return legalCaseRepository.findAll().stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public LegalCaseDto getCase(Long caseId) {
        return toDto(findCase(caseId));
    }

    @Transactional
    public LegalCaseDto createCase(LegalCaseRequest request) {
        if (legalCaseRepository.existsByCode(request.code())) {
            throw new IllegalArgumentException("Ya existe un caso con ese código");
        }

        LegalCase legalCase = new LegalCase();
        legalCase.setCode(request.code());
        legalCase.setCaseType(findCaseType(request.caseTypeId()));
        legalCaseRepository.save(legalCase);
        return toDto(legalCase);
    }

    @Transactional
    public LegalCaseDto updateCase(Long caseId, LegalCaseRequest request) {
        LegalCase legalCase = findCase(caseId);

        if (!legalCase.getCode().equals(request.code()) && legalCaseRepository.existsByCode(request.code())) {
            throw new IllegalArgumentException("Ya existe un caso con ese código");
        }

        legalCase.setCode(request.code());
        legalCase.setCaseType(findCaseType(request.caseTypeId()));
        legalCaseRepository.save(legalCase);
        return toDto(legalCase);
    }

    @Transactional
    public void deleteCase(Long caseId) {
        LegalCase legalCase = findCase(caseId);
        legalCaseRepository.delete(legalCase);
    }

    @Transactional(readOnly = true)
    public List<AccionanteDto> getAccionantesForCase(Long caseId) {
        findCase(caseId);
        return caseAccionanteRepository.findByLegalCase_Id(caseId).stream()
                .map(caseAccionante -> toAccionanteDto(caseAccionante.getAccionante()))
                .toList();
    }

    @Transactional
    public void assignAccionante(Long caseId, Long accionanteId) {
        if (caseAccionanteRepository.existsByLegalCase_IdAndAccionante_Id(caseId, accionanteId)) {
            throw new IllegalArgumentException("El accionante ya está asociado al caso");
        }

        LegalCase legalCase = findCase(caseId);
        Accionante accionante = findAccionante(accionanteId);

        CaseAccionante caseAccionante = new CaseAccionante();
        caseAccionante.setLegalCase(legalCase);
        caseAccionante.setAccionante(accionante);
        caseAccionanteRepository.save(caseAccionante);
    }

    @Transactional
    public void removeAccionante(Long caseId, Long accionanteId) {
        CaseAccionante caseAccionante = caseAccionanteRepository.findByLegalCase_IdAndAccionante_Id(caseId, accionanteId)
                .orElseThrow(() -> new IllegalArgumentException("El accionante no está asociado al caso"));
        caseAccionanteRepository.delete(caseAccionante);
    }

    private LegalCase findCase(Long caseId) {
        return legalCaseRepository.findById(caseId)
                .orElseThrow(() -> new IllegalArgumentException("El caso no existe"));
    }

    private Accionante findAccionante(Long accionanteId) {
        return accionanteRepository.findById(accionanteId)
                .orElseThrow(() -> new IllegalArgumentException("El accionante no existe"));
    }

    private CaseType findCaseType(Long caseTypeId) {
        return caseTypeRepository.findById(caseTypeId)
                .orElseThrow(() -> new IllegalArgumentException("El tipo de caso no existe"));
    }

    private LegalCaseDto toDto(LegalCase legalCase) {
        CaseType caseType = legalCase.getCaseType();
        return new LegalCaseDto(
                legalCase.getId(),
                legalCase.getCode(),
                caseType.getId(),
                caseType.getCode(),
                caseType.getName(),
                legalCase.getCaseAccionantes().size());
    }

    private AccionanteDto toAccionanteDto(Accionante accionante) {
        DocumentType documentType = accionante.getDocumentType();
        return new AccionanteDto(
                accionante.getId(),
                accionante.getName(),
                accionante.getPersonType(),
                documentType.getId(),
                documentType.getCode(),
                documentType.getName(),
                accionante.getDocumentNumber(),
                accionante.getPrimaryPhone(),
                accionante.getPrimaryEmail(),
                accionante.getBirthDate(),
                accionante.getDocumentIssueDate(),
                accionante.getBirthPlace());
    }
}
