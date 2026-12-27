package com.ctrl.backend.claimant;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ctrl.backend.claimant.dto.ClaimantDto;
import com.ctrl.backend.claimant.dto.ClaimantRequest;
import com.ctrl.backend.documenttype.DocumentType;
import com.ctrl.backend.documenttype.DocumentTypeRepository;

@Service
public class ClaimantService {

    private final ClaimantRepository claimantRepository;
    private final DocumentTypeRepository documentTypeRepository;

    public ClaimantService(ClaimantRepository claimantRepository, DocumentTypeRepository documentTypeRepository) {
        this.claimantRepository = claimantRepository;
        this.documentTypeRepository = documentTypeRepository;
    }

    @Transactional(readOnly = true)
    public List<ClaimantDto> listClaimants() {
        return claimantRepository.findAll().stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public ClaimantDto getClaimant(Long claimantId) {
        return toDto(findClaimant(claimantId));
    }

    @Transactional
    public ClaimantDto createClaimant(ClaimantRequest request) {
        Claimant claimant = new Claimant();
        applyRequest(claimant, request);
        claimantRepository.save(claimant);
        return toDto(claimant);
    }

    @Transactional
    public ClaimantDto updateClaimant(Long claimantId, ClaimantRequest request) {
        Claimant claimant = findClaimant(claimantId);
        applyRequest(claimant, request);
        claimantRepository.save(claimant);
        return toDto(claimant);
    }

    @Transactional
    public void deleteClaimant(Long claimantId) {
        Claimant claimant = findClaimant(claimantId);
        claimantRepository.delete(claimant);
    }

    private void applyRequest(Claimant claimant, ClaimantRequest request) {
        DocumentType documentType = null;
        if (request.documentTypeId() != null) {
            documentType = documentTypeRepository.findById(request.documentTypeId())
                    .orElseThrow(() -> new IllegalArgumentException("El tipo de documento no existe"));
        }

        claimant.setFirstName(request.firstName());
        claimant.setLastName(request.lastName());
        claimant.setPersonType(request.personType());
        claimant.setDocumentType(documentType);
        claimant.setDocumentNumber(request.documentNumber());
        claimant.setDocumentIssuePlace(request.documentIssuePlace());
        claimant.setPrimaryPhone(request.primaryPhone());
        claimant.setPrimaryEmail(request.primaryEmail());
        claimant.setSecondaryPhone(request.secondaryPhone());
        claimant.setSecondaryEmail(request.secondaryEmail());
        claimant.setBirthDate(request.birthDate());
        claimant.setDocumentIssueDate(request.documentIssueDate());
        claimant.setBirthPlace(request.birthPlace());
        claimant.setAddress(request.address());
        claimant.setCity(request.city());
        claimant.setDepartment(request.department());
        claimant.setCountry(request.country());
    }

    private Claimant findClaimant(Long claimantId) {
        return claimantRepository.findById(claimantId)
                .orElseThrow(() -> new IllegalArgumentException("El accionante no existe"));
    }

    private ClaimantDto toDto(Claimant claimant) {
        DocumentType documentType = claimant.getDocumentType();
        return new ClaimantDto(
                claimant.getId(),
                claimant.getFirstName(),
                claimant.getLastName(),
                claimant.getPersonType(),
                documentType == null ? null : documentType.getId(),
                documentType == null ? null : documentType.getCode(),
                documentType == null ? null : documentType.getName(),
                claimant.getDocumentNumber(),
                claimant.getDocumentIssuePlace(),
                claimant.getPrimaryPhone(),
                claimant.getPrimaryEmail(),
                claimant.getSecondaryPhone(),
                claimant.getSecondaryEmail(),
                claimant.getBirthDate(),
                claimant.getDocumentIssueDate(),
                claimant.getBirthPlace(),
                claimant.getAddress(),
                claimant.getCity(),
                claimant.getDepartment(),
                claimant.getCountry());
    }
}
