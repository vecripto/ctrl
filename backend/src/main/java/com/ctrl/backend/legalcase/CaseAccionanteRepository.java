package com.ctrl.backend.legalcase;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CaseAccionanteRepository extends JpaRepository<CaseAccionante, Long> {

    List<CaseAccionante> findByLegalCase_Id(Long caseId);

    List<CaseAccionante> findByAccionante_Id(Long accionanteId);

    Optional<CaseAccionante> findByLegalCase_IdAndAccionante_Id(Long caseId, Long accionanteId);

    boolean existsByLegalCase_IdAndAccionante_Id(Long caseId, Long accionanteId);
}
