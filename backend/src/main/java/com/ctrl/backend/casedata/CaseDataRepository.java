package com.ctrl.backend.casedata;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CaseDataRepository extends JpaRepository<CaseData, Long> {

    List<CaseData> findByLegalCase_IdAndDeletedAtIsNull(Long legalCaseId);

    List<CaseData> findByLegalCase_IdAndDeletedAtIsNotNullOrderByDeletedAtDesc(Long legalCaseId);

    boolean existsByLegalCase_Id(Long legalCaseId);
}
