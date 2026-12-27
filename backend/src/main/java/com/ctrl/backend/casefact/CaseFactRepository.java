package com.ctrl.backend.casefact;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CaseFactRepository extends JpaRepository<CaseFact, Long> {

    List<CaseFact> findByLegalCase_IdAndDeletedAtIsNull(Long legalCaseId);

    List<CaseFact> findByLegalCase_IdAndDeletedAtIsNotNullOrderByDeletedAtDesc(Long legalCaseId);

    boolean existsByLegalCase_Id(Long legalCaseId);
}
