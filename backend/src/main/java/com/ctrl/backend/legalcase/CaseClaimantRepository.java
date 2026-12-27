package com.ctrl.backend.legalcase;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CaseClaimantRepository extends JpaRepository<CaseClaimant, Long> {

    List<CaseClaimant> findByLegalCase_Id(Long caseId);

    List<CaseClaimant> findByClaimant_Id(Long claimantId);

    Optional<CaseClaimant> findByLegalCase_IdAndClaimant_Id(Long caseId, Long claimantId);

    boolean existsByLegalCase_IdAndClaimant_Id(Long caseId, Long claimantId);
}
