package com.ctrl.backend.proceduralstage;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ProceduralStageRepository extends JpaRepository<ProceduralStage, Long> {

    List<ProceduralStage> findByCaseType_Id(Long caseTypeId);

    boolean existsByCaseType_Id(Long caseTypeId);

    boolean existsByCaseType_IdAndSequenceOrder(Long caseTypeId, Integer sequenceOrder);
}
