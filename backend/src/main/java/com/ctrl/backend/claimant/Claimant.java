package com.ctrl.backend.claimant;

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
@Table(name = "claimants")
@Getter
@Setter
@NoArgsConstructor
public class Claimant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "first_name")
    private String firstName;

    @Column(name = "last_name")
    private String lastName;

    @Enumerated(EnumType.STRING)
    @Column(name = "person_type")
    private PersonType personType;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "document_type_id")
    private DocumentType documentType;

    @Column(name = "document_number")
    private String documentNumber;

    @Column(name = "document_issue_place")
    private String documentIssuePlace;

    @Column(name = "primary_phone")
    private String primaryPhone;

    @Column(name = "primary_email")
    private String primaryEmail;

    @Column(name = "secondary_phone")
    private String secondaryPhone;

    @Column(name = "secondary_email")
    private String secondaryEmail;

    @Column(name = "birth_date")
    private LocalDate birthDate;

    @Column(name = "document_issue_date")
    private LocalDate documentIssueDate;

    @Column(name = "birth_place")
    private String birthPlace;

    @Column(name = "address")
    private String address;

    @Column(name = "city")
    private String city;

    @Column(name = "department")
    private String department;

    @Column(name = "country")
    private String country;
}
