package com.ctrl.backend.legalcase;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CaseClaimantLogRepository extends JpaRepository<CaseClaimantLog, Long> {

    List<CaseClaimantLog> findByLegalCase_IdOrderByEditedAtDesc(Long legalCaseId);
}
