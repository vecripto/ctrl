package com.ctrl.backend.caserelevantfact;

import java.time.Instant;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ctrl.backend.audit.EditAction;
import com.ctrl.backend.caserelevantfact.dto.CaseRelevantFactDto;
import com.ctrl.backend.caserelevantfact.dto.CaseRelevantFactLogDto;
import com.ctrl.backend.caserelevantfact.dto.CaseRelevantFactRequest;
import com.ctrl.backend.legalcase.LegalCase;
import com.ctrl.backend.legalcase.LegalCaseRepository;
import com.ctrl.backend.security.CurrentUserService;
import com.ctrl.backend.user.User;

@Service
public class CaseRelevantFactService {

    private final CaseRelevantFactRepository caseRelevantFactRepository;
    private final CaseRelevantFactLogRepository caseRelevantFactLogRepository;
    private final LegalCaseRepository legalCaseRepository;
    private final CurrentUserService currentUserService;

    public CaseRelevantFactService(
            CaseRelevantFactRepository caseRelevantFactRepository,
            CaseRelevantFactLogRepository caseRelevantFactLogRepository,
            LegalCaseRepository legalCaseRepository,
            CurrentUserService currentUserService) {
        this.caseRelevantFactRepository = caseRelevantFactRepository;
        this.caseRelevantFactLogRepository = caseRelevantFactLogRepository;
        this.legalCaseRepository = legalCaseRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public List<CaseRelevantFactDto> listByCase(Long legalCaseId) {
        return caseRelevantFactRepository.findByLegalCase_IdAndDeletedAtIsNull(legalCaseId).stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CaseRelevantFactDto> listDeletedByCase(Long legalCaseId) {
        return caseRelevantFactRepository.findByLegalCase_IdAndDeletedAtIsNotNullOrderByDeletedAtDesc(legalCaseId).stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public CaseRelevantFactDto create(CaseRelevantFactRequest request) {
        User currentUser = currentUserService.getCurrentUser();
        Instant now = Instant.now();

        CaseRelevantFact caseRelevantFact = new CaseRelevantFact();
        caseRelevantFact.setContent(request.content());
        caseRelevantFact.setLegalCase(findCase(request.legalCaseId()));
        caseRelevantFact.setCreatedAt(now);
        caseRelevantFact.setCreatedBy(currentUser);
        caseRelevantFact.setUpdatedAt(now);
        caseRelevantFact.setUpdatedBy(currentUser);
        caseRelevantFactRepository.save(caseRelevantFact);

        recordLog(caseRelevantFact, EditAction.CREATED, currentUser, now);
        return toDto(caseRelevantFact);
    }

    @Transactional
    public CaseRelevantFactDto update(Long id, CaseRelevantFactRequest request) {
        User currentUser = currentUserService.getCurrentUser();
        Instant now = Instant.now();

        CaseRelevantFact caseRelevantFact = findEntry(id);
        caseRelevantFact.setContent(request.content());
        caseRelevantFact.setLegalCase(findCase(request.legalCaseId()));
        caseRelevantFact.setUpdatedAt(now);
        caseRelevantFact.setUpdatedBy(currentUser);
        caseRelevantFactRepository.save(caseRelevantFact);

        recordLog(caseRelevantFact, EditAction.UPDATED, currentUser, now);
        return toDto(caseRelevantFact);
    }

    @Transactional
    public void delete(Long id) {
        User currentUser = currentUserService.getCurrentUser();
        Instant now = Instant.now();

        CaseRelevantFact caseRelevantFact = findEntry(id);
        caseRelevantFact.setDeletedAt(now);
        caseRelevantFact.setDeletedBy(currentUser);
        caseRelevantFactRepository.save(caseRelevantFact);

        recordLog(caseRelevantFact, EditAction.DELETED, currentUser, now);
    }

    @Transactional(readOnly = true)
    public List<CaseRelevantFactLogDto> listLogs(Long id) {
        findEntry(id);
        return caseRelevantFactLogRepository.findByCaseRelevantFact_IdOrderByEditedAtDesc(id).stream()
                .map(this::toLogDto)
                .toList();
    }

    private void recordLog(CaseRelevantFact caseRelevantFact, EditAction action, User actor, Instant when) {
        CaseRelevantFactLog log = new CaseRelevantFactLog();
        log.setCaseRelevantFact(caseRelevantFact);
        log.setContent(caseRelevantFact.getContent());
        log.setAction(action);
        log.setEditedAt(when);
        log.setEditedBy(actor);
        caseRelevantFactLogRepository.save(log);
    }

    private CaseRelevantFact findEntry(Long id) {
        return caseRelevantFactRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("El hecho relevante no existe"));
    }

    private LegalCase findCase(Long legalCaseId) {
        return legalCaseRepository.findById(legalCaseId)
                .orElseThrow(() -> new IllegalArgumentException("El caso no existe"));
    }

    private CaseRelevantFactDto toDto(CaseRelevantFact caseRelevantFact) {
        User createdBy = caseRelevantFact.getCreatedBy();
        User updatedBy = caseRelevantFact.getUpdatedBy();
        User deletedBy = caseRelevantFact.getDeletedBy();
        return new CaseRelevantFactDto(
                caseRelevantFact.getId(),
                caseRelevantFact.getLegalCase().getId(),
                caseRelevantFact.getContent(),
                caseRelevantFact.getCreatedAt(),
                createdBy.getId(),
                createdBy.getUsername(),
                caseRelevantFact.getUpdatedAt(),
                updatedBy.getId(),
                updatedBy.getUsername(),
                caseRelevantFact.getDeletedAt(),
                deletedBy == null ? null : deletedBy.getId(),
                deletedBy == null ? null : deletedBy.getUsername());
    }

    private CaseRelevantFactLogDto toLogDto(CaseRelevantFactLog log) {
        User editedBy = log.getEditedBy();
        return new CaseRelevantFactLogDto(
                log.getId(), log.getContent(), log.getAction(), log.getEditedAt(), editedBy.getId(), editedBy.getUsername());
    }
}
