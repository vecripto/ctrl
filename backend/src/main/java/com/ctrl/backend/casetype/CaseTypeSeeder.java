package com.ctrl.backend.casetype;

import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class CaseTypeSeeder implements CommandLineRunner {

    private final CaseTypeRepository caseTypeRepository;

    public CaseTypeSeeder(CaseTypeRepository caseTypeRepository) {
        this.caseTypeRepository = caseTypeRepository;
    }

    @Override
    public void run(String... args) {
        if (caseTypeRepository.count() > 0) {
            return;
        }

        caseTypeRepository.saveAll(List.of(
                newCaseType("CIVIL", "Civil"),
                newCaseType("PENAL", "Penal"),
                newCaseType("LABORAL", "Laboral"),
                newCaseType("COMERCIAL", "Comercial"),
                newCaseType("FAMILIA", "Familia"),
                newCaseType("ADMINISTRATIVO", "Administrativo"),
                newCaseType("TRIBUTARIO", "Tributario"),
                newCaseType("CONSTITUCIONAL", "Constitucional"),
                newCaseType("OTRO", "Otro")));
    }

    private CaseType newCaseType(String code, String name) {
        CaseType caseType = new CaseType();
        caseType.setCode(code);
        caseType.setName(name);
        return caseType;
    }
}
