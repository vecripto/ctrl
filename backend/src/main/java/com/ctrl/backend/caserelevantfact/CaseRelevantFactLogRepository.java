package com.ctrl.backend.caserelevantfact;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CaseRelevantFactLogRepository extends JpaRepository<CaseRelevantFactLog, Long> {

    List<CaseRelevantFactLog> findByCaseRelevantFact_IdOrderByEditedAtDesc(Long caseRelevantFactId);
}
