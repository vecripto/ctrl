package com.ctrl.backend.legalcase;

import com.ctrl.backend.proceduralstage.ProceduralStage;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "case_procedural_stages")
@Getter
@Setter
@NoArgsConstructor
public class CaseProceduralStage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(name = "sequence_order", nullable = false)
    private Integer sequenceOrder;

    @Column(name = "due_business_days")
    private Integer dueBusinessDays;

    @Column(name = "estimated_hours", nullable = false)
    private Integer estimatedHours;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "legal_case_id", nullable = false)
    private LegalCase legalCase;

    /** Etapa procesal plantilla de la que se copiaron los datos. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "source_stage_id", nullable = false)
    private ProceduralStage sourceStage;
}
