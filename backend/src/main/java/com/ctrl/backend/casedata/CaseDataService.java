package com.ctrl.backend.casedata;

import java.time.Instant;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ctrl.backend.audit.EditAction;
import com.ctrl.backend.casedata.dto.CaseDataDto;
import com.ctrl.backend.casedata.dto.CaseDataLogDto;
import com.ctrl.backend.casedata.dto.CaseDataRequest;
import com.ctrl.backend.legalcase.LegalCase;
import com.ctrl.backend.legalcase.LegalCaseRepository;
import com.ctrl.backend.security.CurrentUserService;
import com.ctrl.backend.user.User;

@Service
public class CaseDataService {

    private final CaseDataRepository caseDataRepository;
    private final CaseDataLogRepository caseDataLogRepository;
    private final LegalCaseRepository legalCaseRepository;
    private final CurrentUserService currentUserService;

    public CaseDataService(
            CaseDataRepository caseDataRepository,
            CaseDataLogRepository caseDataLogRepository,
            LegalCaseRepository legalCaseRepository,
            CurrentUserService currentUserService) {
        this.caseDataRepository = caseDataRepository;
        this.caseDataLogRepository = caseDataLogRepository;
        this.legalCaseRepository = legalCaseRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public List<CaseDataDto> listByCase(Long legalCaseId) {
        return caseDataRepository.findByLegalCase_IdAndDeletedAtIsNull(legalCaseId).stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<CaseDataDto> listDeletedByCase(Long legalCaseId) {
        return caseDataRepository.findByLegalCase_IdAndDeletedAtIsNotNullOrderByDeletedAtDesc(legalCaseId).stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public CaseDataDto create(CaseDataRequest request) {
        User currentUser = currentUserService.getCurrentUser();
        Instant now = Instant.now();

        CaseData caseData = new CaseData();
        caseData.setContent(request.content());
        caseData.setLegalCase(findCase(request.legalCaseId()));
        caseData.setCreatedAt(now);
        caseData.setCreatedBy(currentUser);
        caseData.setUpdatedAt(now);
        caseData.setUpdatedBy(currentUser);
        caseDataRepository.save(caseData);

        recordLog(caseData, EditAction.CREATED, currentUser, now);
        return toDto(caseData);
    }

    @Transactional
    public CaseDataDto update(Long id, CaseDataRequest request) {
        User currentUser = currentUserService.getCurrentUser();
        Instant now = Instant.now();

        CaseData caseData = findEntry(id);
        caseData.setContent(request.content());
        caseData.setLegalCase(findCase(request.legalCaseId()));
        caseData.setUpdatedAt(now);
        caseData.setUpdatedBy(currentUser);
        caseDataRepository.save(caseData);

        recordLog(caseData, EditAction.UPDATED, currentUser, now);
        return toDto(caseData);
    }

    @Transactional
    public void delete(Long id) {
        User currentUser = currentUserService.getCurrentUser();
        Instant now = Instant.now();

        CaseData caseData = findEntry(id);
        caseData.setDeletedAt(now);
        caseData.setDeletedBy(currentUser);
        caseDataRepository.save(caseData);

        recordLog(caseData, EditAction.DELETED, currentUser, now);
    }

    @Transactional(readOnly = true)
    public List<CaseDataLogDto> listLogs(Long id) {
        findEntry(id);
        return caseDataLogRepository.findByCaseData_IdOrderByEditedAtDesc(id).stream().map(this::toLogDto).toList();
    }

    private void recordLog(CaseData caseData, EditAction action, User actor, Instant when) {
        CaseDataLog log = new CaseDataLog();
        log.setCaseData(caseData);
        log.setContent(caseData.getContent());
        log.setAction(action);
        log.setEditedAt(when);
        log.setEditedBy(actor);
        caseDataLogRepository.save(log);
    }

    private CaseData findEntry(Long id) {
        return caseDataRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("El dato no existe"));
    }

    private LegalCase findCase(Long legalCaseId) {
        return legalCaseRepository.findById(legalCaseId)
                .orElseThrow(() -> new IllegalArgumentException("El caso no existe"));
    }

    private CaseDataDto toDto(CaseData caseData) {
        User createdBy = caseData.getCreatedBy();
        User updatedBy = caseData.getUpdatedBy();
        User deletedBy = caseData.getDeletedBy();
        return new CaseDataDto(
                caseData.getId(),
                caseData.getLegalCase().getId(),
                caseData.getContent(),
                caseData.getCreatedAt(),
                createdBy.getId(),
                createdBy.getUsername(),
                caseData.getUpdatedAt(),
                updatedBy.getId(),
                updatedBy.getUsername(),
                caseData.getDeletedAt(),
                deletedBy == null ? null : deletedBy.getId(),
                deletedBy == null ? null : deletedBy.getUsername());
    }

    private CaseDataLogDto toLogDto(CaseDataLog log) {
        User editedBy = log.getEditedBy();
        return new CaseDataLogDto(
                log.getId(), log.getContent(), log.getAction(), log.getEditedAt(), editedBy.getId(), editedBy.getUsername());
    }
}
