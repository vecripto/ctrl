package com.ctrl.backend.accionante;

import java.time.LocalDate;

import com.ctrl.backend.documenttype.DocumentType;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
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
@Table(name = "accionantes")
@Getter
@Setter
@NoArgsConstructor
public class Accionante {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(name = "person_type", nullable = false)
    private PersonType personType;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "document_type_id", nullable = false)
    private DocumentType documentType;

    @Column(name = "document_number", nullable = false)
    private String documentNumber;

    @Column(name = "primary_phone", nullable = false)
    private String primaryPhone;

    @Column(name = "primary_email", nullable = false)
    private String primaryEmail;

    @Column(name = "birth_date", nullable = false)
    private LocalDate birthDate;

    @Column(name = "document_issue_date", nullable = false)
    private LocalDate documentIssueDate;

    @Column(name = "birth_place", nullable = false)
    private String birthPlace;
}
