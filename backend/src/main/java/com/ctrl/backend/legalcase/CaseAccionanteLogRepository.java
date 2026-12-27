package com.ctrl.backend.legalcase;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CaseAccionanteLogRepository extends JpaRepository<CaseAccionanteLog, Long> {

    List<CaseAccionanteLog> findByLegalCase_IdOrderByEditedAtDesc(Long legalCaseId);
}
