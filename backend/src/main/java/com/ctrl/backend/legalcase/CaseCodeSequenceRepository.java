package com.ctrl.backend.legalcase;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import jakarta.persistence.LockModeType;

public interface CaseCodeSequenceRepository extends JpaRepository<CaseCodeSequence, String> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select s from CaseCodeSequence s where s.datePrefix = :datePrefix")
    Optional<CaseCodeSequence> findByDatePrefixForUpdate(String datePrefix);
}
