package com.ctrl.backend.legalcase;

import org.springframework.data.jpa.repository.JpaRepository;

public interface LegalCaseRepository extends JpaRepository<LegalCase, Long> {

    boolean existsByCode(String code);

    boolean existsByCaseType_Id(Long caseTypeId);
}
