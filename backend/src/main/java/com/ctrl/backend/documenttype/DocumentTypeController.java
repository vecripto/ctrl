package com.ctrl.backend.documenttype;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ctrl.backend.documenttype.dto.DocumentTypeDto;

@RestController
@RequestMapping("/api/document-types")
public class DocumentTypeController {

    private final DocumentTypeRepository documentTypeRepository;

    public DocumentTypeController(DocumentTypeRepository documentTypeRepository) {
        this.documentTypeRepository = documentTypeRepository;
    }

    @GetMapping
    public List<DocumentTypeDto> listDocumentTypes() {
        return documentTypeRepository.findAll().stream()
                .map(documentType -> new DocumentTypeDto(documentType.getId(), documentType.getCode(), documentType.getName()))
                .toList();
    }
}
