package com.ctrl.backend.legalcase;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "case_code_sequences")
@Getter
@Setter
@NoArgsConstructor
public class CaseCodeSequence {

    @Id
    @Column(name = "date_prefix", length = 7)
    private String datePrefix;

    @Column(name = "last_sequence", nullable = false)
    private long lastSequence;
}
