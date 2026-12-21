package com.ctrl.backend.documenttype;

import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DocumentTypeSeeder implements CommandLineRunner {

    private final DocumentTypeRepository documentTypeRepository;

    public DocumentTypeSeeder(DocumentTypeRepository documentTypeRepository) {
        this.documentTypeRepository = documentTypeRepository;
    }

    @Override
    public void run(String... args) {
        if (documentTypeRepository.count() > 0) {
            return;
        }

        documentTypeRepository.saveAll(List.of(
                newDocumentType("CC", "Cédula de ciudadanía"),
                newDocumentType("CE", "Cédula de extranjería"),
                newDocumentType("TI", "Tarjeta de identidad"),
                newDocumentType("PASAPORTE", "Pasaporte"),
                newDocumentType("NIT", "NIT"),
                newDocumentType("RUT", "RUT"),
                newDocumentType("OTRO", "Otro")));
    }

    private DocumentType newDocumentType(String code, String name) {
        DocumentType documentType = new DocumentType();
        documentType.setCode(code);
        documentType.setName(name);
        return documentType;
    }
}
