package com.ctrl.backend.casetype;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CaseTypeRepository extends JpaRepository<CaseType, Long> {

    boolean existsByCode(String code);
}
