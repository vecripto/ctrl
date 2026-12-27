package com.ctrl.backend.casefact;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CaseFactLogRepository extends JpaRepository<CaseFactLog, Long> {

    List<CaseFactLog> findByCaseFact_IdOrderByEditedAtDesc(Long caseFactId);
}
