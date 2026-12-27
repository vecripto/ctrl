package com.ctrl.backend.casedata;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CaseDataLogRepository extends JpaRepository<CaseDataLog, Long> {

    List<CaseDataLog> findByCaseData_IdOrderByEditedAtDesc(Long caseDataId);
}
