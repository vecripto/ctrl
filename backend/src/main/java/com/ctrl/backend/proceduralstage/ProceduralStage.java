package com.ctrl.backend.proceduralstage;

import com.ctrl.backend.casetype.CaseType;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
        name = "procedural_stages",
        uniqueConstraints = @UniqueConstraint(columnNames = {"case_type_id", "sequence_order"}))
@Getter
@Setter
@NoArgsConstructor
public class ProceduralStage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    /** Posición de la etapa dentro del flujo del tipo de caso (1, 2, 3...). */
    @Column(name = "sequence_order", nullable = false)
    private Integer sequenceOrder;

    /** Plazo en días hábiles; {@code null} significa que la etapa no tiene plazo. */
    @Column(name = "due_business_days")
    private Integer dueBusinessDays;

    @Column(name = "estimated_hours", nullable = false)
    private Integer estimatedHours;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "case_type_id", nullable = false)
    private CaseType caseType;
}
