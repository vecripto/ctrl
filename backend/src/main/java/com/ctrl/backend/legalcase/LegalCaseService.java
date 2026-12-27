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
import com.ctrl.backend.claimant.Claimant;
import com.ctrl.backend.claimant.ClaimantRepository;
import com.ctrl.backend.claimant.dto.ClaimantDto;
import com.ctrl.backend.documenttype.DocumentType;
import com.ctrl.backend.legalcase.dto.CaseClaimantLogDto;
import com.ctrl.backend.legalcase.dto.CaseProceduralStageDto;
import com.ctrl.backend.legalcase.dto.LegalCaseDto;
import com.ctrl.backend.legalcase.dto.LegalCaseRequest;
import com.ctrl.backend.proceduralstage.ProceduralStage;
import com.ctrl.backend.proceduralstage.ProceduralStageRepository;
import com.ctrl.backend.security.CurrentUserService;
import com.ctrl.backend.user.User;

@Service
public class LegalCaseService {

    private final LegalCaseRepository legalCaseRepository;
    private final ClaimantRepository claimantRepository;
    private final CaseClaimantRepository caseClaimantRepository;
    private final CaseClaimantLogRepository caseClaimantLogRepository;
    private final CaseCodeSequenceRepository caseCodeSequenceRepository;
    private final CaseTypeRepository caseTypeRepository;
    private final ProceduralStageRepository proceduralStageRepository;
    private final CaseProceduralStageRepository caseProceduralStageRepository;
    private final CurrentUserService currentUserService;

    @Value("${app.case.code-salt}")
    private String codeSalt;

    public LegalCaseService(
            LegalCaseRepository legalCaseRepository,
            ClaimantRepository claimantRepository,
            CaseClaimantRepository caseClaimantRepository,
            CaseClaimantLogRepository caseClaimantLogRepository,
            CaseCodeSequenceRepository caseCodeSequenceRepository,
            CaseTypeRepository caseTypeRepository,
            ProceduralStageRepository proceduralStageRepository,
            CaseProceduralStageRepository caseProceduralStageRepository,
            CurrentUserService currentUserService) {
        this.legalCaseRepository = legalCaseRepository;
        this.claimantRepository = claimantRepository;
        this.caseClaimantRepository = caseClaimantRepository;
        this.caseClaimantLogRepository = caseClaimantLogRepository;
        this.caseCodeSequenceRepository = caseCodeSequenceRepository;
        this.caseTypeRepository = caseTypeRepository;
        this.proceduralStageRepository = proceduralStageRepository;
        this.caseProceduralStageRepository = caseProceduralStageRepository;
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

        CaseType previousCaseType = legalCase.getCaseType();
        CaseType newCaseType = findCaseType(request.caseTypeId());
        boolean caseTypeChanged = previousCaseType == null || !previousCaseType.getId().equals(newCaseType.getId());

        legalCase.setCaseType(newCaseType);
        legalCase.setExternalCode(request.externalCode());
        legalCase.setStatus(request.status());
        legalCaseRepository.save(legalCase);

        if (caseTypeChanged) {
            regenerateProceduralStages(legalCase, newCaseType);
        }

        return toDto(legalCase);
    }

    private void regenerateProceduralStages(LegalCase legalCase, CaseType caseType) {
        caseProceduralStageRepository.deleteByLegalCase_Id(legalCase.getId());

        List<ProceduralStage> templates = proceduralStageRepository.findByCaseType_Id(caseType.getId());
        for (ProceduralStage template : templates) {
            CaseProceduralStage copy = new CaseProceduralStage();
            copy.setLegalCase(legalCase);
            copy.setSourceStage(template);
            copy.setName(template.getName());
            copy.setSequenceOrder(template.getSequenceOrder());
            copy.setDueBusinessDays(template.getDueBusinessDays());
            copy.setEstimatedHours(template.getEstimatedHours());
            caseProceduralStageRepository.save(copy);
        }
    }

    private String generateCode() {
        String prefix = DateTimeFormatter.ofPattern("yyyyDDD").format(Instant.now().atZone(ZoneId.systemDefault()));
        long sequence = nextSequenceForPrefix(prefix);
        String base = String.format("%s-%05d", prefix, sequence);
        return reorderByOddEvenPositions(String.format("%s-%04d", base, hashOf(base)));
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

    public static String reorderByOddEvenPositions(String input) {
        int length = input.length();
        char[] result = new char[length];

        int oddIndex = 0;
        int evenIndex = (length + 1) / 2;

        for (int i = 0; i < length; i++) {
            if (i % 2 == 0) {
                result[oddIndex++] = input.charAt(i);
            } else {
                result[evenIndex++] = input.charAt(i);
            }
        }

        return new String(result);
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
    public List<ClaimantDto> getClaimantsForCase(Long caseId) {
        findCase(caseId);
        return caseClaimantRepository.findByLegalCase_Id(caseId).stream()
                .map(caseClaimant -> toClaimantDto(caseClaimant.getClaimant()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<LegalCaseDto> listCasesForClaimant(Long claimantId) {
        return caseClaimantRepository.findByClaimant_Id(claimantId).stream()
                .map(CaseClaimant::getLegalCase)
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public void assignClaimant(Long caseId, Long claimantId) {
        if (caseClaimantRepository.existsByLegalCase_IdAndClaimant_Id(caseId, claimantId)) {
            throw new IllegalArgumentException("El accionante ya está asociado al caso");
        }

        LegalCase legalCase = findCase(caseId);
        Claimant claimant = findClaimant(claimantId);

        CaseClaimant caseClaimant = new CaseClaimant();
        caseClaimant.setLegalCase(legalCase);
        caseClaimant.setClaimant(claimant);
        caseClaimantRepository.save(caseClaimant);

        recordClaimantLog(legalCase, claimant, EditAction.CREATED);
    }

    @Transactional
    public void removeClaimant(Long caseId, Long claimantId) {
        CaseClaimant caseClaimant = caseClaimantRepository.findByLegalCase_IdAndClaimant_Id(caseId, claimantId)
                .orElseThrow(() -> new IllegalArgumentException("El accionante no está asociado al caso"));

        LegalCase legalCase = caseClaimant.getLegalCase();
        Claimant claimant = caseClaimant.getClaimant();
        caseClaimantRepository.delete(caseClaimant);

        recordClaimantLog(legalCase, claimant, EditAction.DELETED);
    }

    @Transactional(readOnly = true)
    public List<CaseClaimantLogDto> listClaimantLogs(Long caseId) {
        findCase(caseId);
        return caseClaimantLogRepository.findByLegalCase_IdOrderByEditedAtDesc(caseId).stream()
                .map(this::toClaimantLogDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CaseProceduralStageDto> listProceduralStagesForCase(Long caseId) {
        findCase(caseId);
        return caseProceduralStageRepository.findByLegalCase_IdOrderBySequenceOrderAsc(caseId).stream()
                .map(this::toCaseProceduralStageDto)
                .toList();
    }

    private void recordClaimantLog(LegalCase legalCase, Claimant claimant, EditAction action) {
        User currentUser = currentUserService.getCurrentUser();

        CaseClaimantLog log = new CaseClaimantLog();
        log.setLegalCase(legalCase);
        log.setClaimantId(claimant.getId());
        String firstName = claimant.getFirstName() == null ? "" : claimant.getFirstName();
        String lastName = claimant.getLastName() == null ? "" : claimant.getLastName();
        log.setClaimantName((firstName + " " + lastName).trim());
        log.setAction(action);
        log.setEditedAt(Instant.now());
        log.setEditedBy(currentUser);
        caseClaimantLogRepository.save(log);
    }

    private LegalCase findCase(Long caseId) {
        return legalCaseRepository.findById(caseId)
                .orElseThrow(() -> new IllegalArgumentException("El caso no existe"));
    }

    private Claimant findClaimant(Long claimantId) {
        return claimantRepository.findById(claimantId)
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
                legalCase.getCaseClaimants().size());
    }

    private CaseProceduralStageDto toCaseProceduralStageDto(CaseProceduralStage stage) {
        return new CaseProceduralStageDto(
                stage.getId(),
                stage.getName(),
                stage.getSequenceOrder(),
                stage.getDueBusinessDays(),
                stage.getEstimatedHours(),
                stage.getLegalCase().getId(),
                stage.getSourceStage().getId());
    }

    private CaseClaimantLogDto toClaimantLogDto(CaseClaimantLog log) {
        User editedBy = log.getEditedBy();
        return new CaseClaimantLogDto(
                log.getId(), log.getClaimantName(), log.getAction(), log.getEditedAt(), editedBy.getId(), editedBy.getUsername());
    }

    private ClaimantDto toClaimantDto(Claimant claimant) {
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
