package com.ctrl.backend.casefact;

import java.time.Instant;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ctrl.backend.audit.EditAction;
import com.ctrl.backend.casefact.dto.CaseFactDto;
import com.ctrl.backend.casefact.dto.CaseFactLogDto;
import com.ctrl.backend.casefact.dto.CaseFactRequest;
import com.ctrl.backend.legalcase.LegalCase;
import com.ctrl.backend.legalcase.LegalCaseRepository;
import com.ctrl.backend.security.CurrentUserService;
import com.ctrl.backend.user.User;

@Service
public class CaseFactService {

    private final CaseFactRepository caseFactRepository;
    private final CaseFactLogRepository caseFactLogRepository;
    private final LegalCaseRepository legalCaseRepository;
    private final CurrentUserService currentUserService;

    public CaseFactService(
            CaseFactRepository caseFactRepository,
            CaseFactLogRepository caseFactLogRepository,
            LegalCaseRepository legalCaseRepository,
            CurrentUserService currentUserService) {
        this.caseFactRepository = caseFactRepository;
        this.caseFactLogRepository = caseFactLogRepository;
        this.legalCaseRepository = legalCaseRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public List<CaseFactDto> listByCase(Long legalCaseId) {
        return caseFactRepository.findByLegalCase_IdAndDeletedAtIsNull(legalCaseId).stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<CaseFactDto> listDeletedByCase(Long legalCaseId) {
        return caseFactRepository.findByLegalCase_IdAndDeletedAtIsNotNullOrderByDeletedAtDesc(legalCaseId).stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public CaseFactDto create(CaseFactRequest request) {
        User currentUser = currentUserService.getCurrentUser();
        Instant now = Instant.now();

        CaseFact caseFact = new CaseFact();
        caseFact.setContent(request.content());
        caseFact.setLegalCase(findCase(request.legalCaseId()));
        caseFact.setCreatedAt(now);
        caseFact.setCreatedBy(currentUser);
        caseFact.setUpdatedAt(now);
        caseFact.setUpdatedBy(currentUser);
        caseFactRepository.save(caseFact);

        recordLog(caseFact, EditAction.CREATED, currentUser, now);
        return toDto(caseFact);
    }

    @Transactional
    public CaseFactDto update(Long id, CaseFactRequest request) {
        User currentUser = currentUserService.getCurrentUser();
        Instant now = Instant.now();

        CaseFact caseFact = findEntry(id);
        caseFact.setContent(request.content());
        caseFact.setLegalCase(findCase(request.legalCaseId()));
        caseFact.setUpdatedAt(now);
        caseFact.setUpdatedBy(currentUser);
        caseFactRepository.save(caseFact);

        recordLog(caseFact, EditAction.UPDATED, currentUser, now);
        return toDto(caseFact);
    }

    @Transactional
    public void delete(Long id) {
        User currentUser = currentUserService.getCurrentUser();
        Instant now = Instant.now();

        CaseFact caseFact = findEntry(id);
        caseFact.setDeletedAt(now);
        caseFact.setDeletedBy(currentUser);
        caseFactRepository.save(caseFact);

        recordLog(caseFact, EditAction.DELETED, currentUser, now);
    }

    @Transactional(readOnly = true)
    public List<CaseFactLogDto> listLogs(Long id) {
        findEntry(id);
        return caseFactLogRepository.findByCaseFact_IdOrderByEditedAtDesc(id).stream().map(this::toLogDto).toList();
    }

    private void recordLog(CaseFact caseFact, EditAction action, User actor, Instant when) {
        CaseFactLog log = new CaseFactLog();
        log.setCaseFact(caseFact);
        log.setContent(caseFact.getContent());
        log.setAction(action);
        log.setEditedAt(when);
        log.setEditedBy(actor);
        caseFactLogRepository.save(log);
    }

    private CaseFact findEntry(Long id) {
        return caseFactRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("El hecho no existe"));
    }

    private LegalCase findCase(Long legalCaseId) {
        return legalCaseRepository.findById(legalCaseId)
                .orElseThrow(() -> new IllegalArgumentException("El caso no existe"));
    }

    private CaseFactDto toDto(CaseFact caseFact) {
        User createdBy = caseFact.getCreatedBy();
        User updatedBy = caseFact.getUpdatedBy();
        User deletedBy = caseFact.getDeletedBy();
        return new CaseFactDto(
                caseFact.getId(),
                caseFact.getLegalCase().getId(),
                caseFact.getContent(),
                caseFact.getCreatedAt(),
                createdBy.getId(),
                createdBy.getUsername(),
                caseFact.getUpdatedAt(),
                updatedBy.getId(),
                updatedBy.getUsername(),
                caseFact.getDeletedAt(),
                deletedBy == null ? null : deletedBy.getId(),
                deletedBy == null ? null : deletedBy.getUsername());
    }

    private CaseFactLogDto toLogDto(CaseFactLog log) {
        User editedBy = log.getEditedBy();
        return new CaseFactLogDto(
                log.getId(), log.getContent(), log.getAction(), log.getEditedAt(), editedBy.getId(), editedBy.getUsername());
    }
}
