package com.ctrl.backend.accionante;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ctrl.backend.accionante.dto.AccionanteDto;
import com.ctrl.backend.accionante.dto.AccionanteRequest;
import com.ctrl.backend.documenttype.DocumentType;
import com.ctrl.backend.documenttype.DocumentTypeRepository;

@Service
public class AccionanteService {

    private final AccionanteRepository accionanteRepository;
    private final DocumentTypeRepository documentTypeRepository;

    public AccionanteService(AccionanteRepository accionanteRepository, DocumentTypeRepository documentTypeRepository) {
        this.accionanteRepository = accionanteRepository;
        this.documentTypeRepository = documentTypeRepository;
    }

    @Transactional(readOnly = true)
    public List<AccionanteDto> listAccionantes() {
        return accionanteRepository.findAll().stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public AccionanteDto getAccionante(Long accionanteId) {
        return toDto(findAccionante(accionanteId));
    }

    @Transactional
    public AccionanteDto createAccionante(AccionanteRequest request) {
        Accionante accionante = new Accionante();
        applyRequest(accionante, request);
        accionanteRepository.save(accionante);
        return toDto(accionante);
    }

    @Transactional
    public AccionanteDto updateAccionante(Long accionanteId, AccionanteRequest request) {
        Accionante accionante = findAccionante(accionanteId);
        applyRequest(accionante, request);
        accionanteRepository.save(accionante);
        return toDto(accionante);
    }

    @Transactional
    public void deleteAccionante(Long accionanteId) {
        Accionante accionante = findAccionante(accionanteId);
        accionanteRepository.delete(accionante);
    }

    private void applyRequest(Accionante accionante, AccionanteRequest request) {
        DocumentType documentType = documentTypeRepository.findById(request.documentTypeId())
                .orElseThrow(() -> new IllegalArgumentException("El tipo de documento no existe"));

        accionante.setName(request.name());
        accionante.setPersonType(request.personType());
        accionante.setDocumentType(documentType);
        accionante.setDocumentNumber(request.documentNumber());
        accionante.setPrimaryPhone(request.primaryPhone());
        accionante.setPrimaryEmail(request.primaryEmail());
        accionante.setBirthDate(request.birthDate());
        accionante.setDocumentIssueDate(request.documentIssueDate());
        accionante.setBirthPlace(request.birthPlace());
    }

    private Accionante findAccionante(Long accionanteId) {
        return accionanteRepository.findById(accionanteId)
                .orElseThrow(() -> new IllegalArgumentException("El accionante no existe"));
    }

    private AccionanteDto toDto(Accionante accionante) {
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
