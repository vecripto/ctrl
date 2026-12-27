package com.ctrl.backend.legalcase;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CaseProceduralStageRepository extends JpaRepository<CaseProceduralStage, Long> {

    List<CaseProceduralStage> findByLegalCase_IdOrderBySequenceOrderAsc(Long legalCaseId);

    void deleteByLegalCase_Id(Long legalCaseId);

    boolean existsBySourceStage_Id(Long sourceStageId);
}
