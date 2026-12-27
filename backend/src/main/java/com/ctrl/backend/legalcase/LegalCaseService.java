package com.ctrl.backend.legalcase;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ctrl.backend.audit.EditAction;
import com.ctrl.backend.casetype.CaseType;
import com.ctrl.backend.casetype.CaseTypeRepository;
import com.ctrl.backend.accionante.Accionante;
import com.ctrl.backend.accionante.AccionanteRepository;
import com.ctrl.backend.accionante.dto.AccionanteDto;
import com.ctrl.backend.documenttype.DocumentType;
import com.ctrl.backend.legalcase.dto.CaseAccionanteLogDto;
import com.ctrl.backend.legalcase.dto.LegalCaseDto;
import com.ctrl.backend.legalcase.dto.LegalCaseRequest;
import com.ctrl.backend.security.CurrentUserService;
import com.ctrl.backend.user.User;

@Service
public class LegalCaseService {

    private final LegalCaseRepository legalCaseRepository;
    private final AccionanteRepository accionanteRepository;
    private final CaseAccionanteRepository caseAccionanteRepository;
    private final CaseAccionanteLogRepository caseAccionanteLogRepository;
    private final CaseCodeSequenceRepository caseCodeSequenceRepository;
    private final CaseTypeRepository caseTypeRepository;
    private final CurrentUserService currentUserService;

    @Value("${app.case.code-salt}")
    private String codeSalt;

    public LegalCaseService(
            LegalCaseRepository legalCaseRepository,
            AccionanteRepository accionanteRepository,
            CaseAccionanteRepository caseAccionanteRepository,
            CaseAccionanteLogRepository caseAccionanteLogRepository,
            CaseCodeSequenceRepository caseCodeSequenceRepository,
            CaseTypeRepository caseTypeRepository,
            CurrentUserService currentUserService) {
        this.legalCaseRepository = legalCaseRepository;
        this.accionanteRepository = accionanteRepository;
        this.caseAccionanteRepository = caseAccionanteRepository;
        this.caseAccionanteLogRepository = caseAccionanteLogRepository;
        this.caseCodeSequenceRepository = caseCodeSequenceRepository;
        this.caseTypeRepository = caseTypeRepository;
        this.currentUserService = currentUserService;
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
    public LegalCaseDto createCase() {
        User currentUser = currentUserService.getCurrentUser();

        LegalCase legalCase = new LegalCase();
        legalCase.setCode(generateCode());
        legalCase.setStatus(CaseStatus.PROSPECTO);
        legalCase.setCreatedAt(Instant.now());
        legalCase.setCreatedBy(currentUser);
        legalCaseRepository.save(legalCase);
        return toDto(legalCase);
    }

    @Transactional
    public LegalCaseDto updateCase(Long caseId, LegalCaseRequest request) {
        LegalCase legalCase = findCase(caseId);

        legalCase.setCaseType(findCaseType(request.caseTypeId()));
        legalCase.setExternalCode(request.externalCode());
        legalCase.setStatus(request.status());
        legalCaseRepository.save(legalCase);
        return toDto(legalCase);
    }

    private String generateCode() {
        String prefix = DateTimeFormatter.ofPattern("yyyyDDD").format(Instant.now().atZone(ZoneId.systemDefault()));
        long sequence = nextSequenceForPrefix(prefix);
        String base = String.format("%s-%05d", prefix, sequence);
        return String.format("%s-%04d", base, hashOf(base));
    }

    private int hashOf(String value) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] bytes = digest.digest((codeSalt + value).getBytes(StandardCharsets.UTF_8));

            int unsignedValue = ((bytes[0] & 0xFF) << 24)
                    | ((bytes[1] & 0xFF) << 16)
                    | ((bytes[2] & 0xFF) << 8)
                    | (bytes[3] & 0xFF);
            return (unsignedValue & Integer.MAX_VALUE) % 10000;
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("No se pudo generar el hash del código del caso", e);
        }
    }

    private long nextSequenceForPrefix(String prefix) {
        CaseCodeSequence sequence = caseCodeSequenceRepository.findByDatePrefixForUpdate(prefix)
                .orElseGet(() -> {
                    CaseCodeSequence created = new CaseCodeSequence();
                    created.setDatePrefix(prefix);
                    created.setLastSequence(0L);
                    return created;
                });
        sequence.setLastSequence(sequence.getLastSequence() + 1);
        caseCodeSequenceRepository.save(sequence);
        return sequence.getLastSequence();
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

    @Transactional(readOnly = true)
    public List<LegalCaseDto> listCasesForAccionante(Long accionanteId) {
        return caseAccionanteRepository.findByAccionante_Id(accionanteId).stream()
                .map(CaseAccionante::getLegalCase)
                .map(this::toDto)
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

        recordAccionanteLog(legalCase, accionante, EditAction.CREATED);
    }

    @Transactional
    public void removeAccionante(Long caseId, Long accionanteId) {
        CaseAccionante caseAccionante = caseAccionanteRepository.findByLegalCase_IdAndAccionante_Id(caseId, accionanteId)
                .orElseThrow(() -> new IllegalArgumentException("El accionante no está asociado al caso"));

        LegalCase legalCase = caseAccionante.getLegalCase();
        Accionante accionante = caseAccionante.getAccionante();
        caseAccionanteRepository.delete(caseAccionante);

        recordAccionanteLog(legalCase, accionante, EditAction.DELETED);
    }

    @Transactional(readOnly = true)
    public List<CaseAccionanteLogDto> listAccionanteLogs(Long caseId) {
        findCase(caseId);
        return caseAccionanteLogRepository.findByLegalCase_IdOrderByEditedAtDesc(caseId).stream()
                .map(this::toAccionanteLogDto)
                .toList();
    }

    private void recordAccionanteLog(LegalCase legalCase, Accionante accionante, EditAction action) {
        User currentUser = currentUserService.getCurrentUser();

        CaseAccionanteLog log = new CaseAccionanteLog();
        log.setLegalCase(legalCase);
        log.setAccionanteId(accionante.getId());
        log.setAccionanteName(accionante.getName());
        log.setAction(action);
        log.setEditedAt(Instant.now());
        log.setEditedBy(currentUser);
        caseAccionanteLogRepository.save(log);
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
        User createdBy = legalCase.getCreatedBy();
        return new LegalCaseDto(
                legalCase.getId(),
                legalCase.getCode(),
                legalCase.getExternalCode(),
                legalCase.getStatus(),
                caseType == null ? null : caseType.getId(),
                caseType == null ? null : caseType.getCode(),
                caseType == null ? null : caseType.getName(),
                legalCase.getCreatedAt(),
                createdBy.getId(),
                createdBy.getUsername(),
                legalCase.getCaseAccionantes().size());
    }

    private CaseAccionanteLogDto toAccionanteLogDto(CaseAccionanteLog log) {
        User editedBy = log.getEditedBy();
        return new CaseAccionanteLogDto(
                log.getId(), log.getAccionanteName(), log.getAction(), log.getEditedAt(), editedBy.getId(), editedBy.getUsername());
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
