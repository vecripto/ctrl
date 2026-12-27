package com.ctrl.backend.caserelevantfact;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CaseRelevantFactRepository extends JpaRepository<CaseRelevantFact, Long> {

    List<CaseRelevantFact> findByLegalCase_IdAndDeletedAtIsNull(Long legalCaseId);

    List<CaseRelevantFact> findByLegalCase_IdAndDeletedAtIsNotNullOrderByDeletedAtDesc(Long legalCaseId);

    boolean existsByLegalCase_Id(Long legalCaseId);
}
