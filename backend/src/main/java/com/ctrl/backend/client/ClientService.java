package com.ctrl.backend.client;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ctrl.backend.client.dto.ClientDto;
import com.ctrl.backend.client.dto.ClientRequest;
import com.ctrl.backend.documenttype.DocumentType;
import com.ctrl.backend.documenttype.DocumentTypeRepository;

@Service
public class ClientService {

    private final ClientRepository clientRepository;
    private final DocumentTypeRepository documentTypeRepository;

    public ClientService(ClientRepository clientRepository, DocumentTypeRepository documentTypeRepository) {
        this.clientRepository = clientRepository;
        this.documentTypeRepository = documentTypeRepository;
    }

    @Transactional(readOnly = true)
    public List<ClientDto> listClients() {
        return clientRepository.findAll().stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public ClientDto getClient(Long clientId) {
        return toDto(findClient(clientId));
    }

    @Transactional
    public ClientDto createClient(ClientRequest request) {
        Client client = new Client();
        applyRequest(client, request);
        clientRepository.save(client);
        return toDto(client);
    }

    @Transactional
    public ClientDto updateClient(Long clientId, ClientRequest request) {
        Client client = findClient(clientId);
        applyRequest(client, request);
        clientRepository.save(client);
        return toDto(client);
    }

    @Transactional
    public void deleteClient(Long clientId) {
        Client client = findClient(clientId);
        clientRepository.delete(client);
    }

    private void applyRequest(Client client, ClientRequest request) {
        DocumentType documentType = documentTypeRepository.findById(request.documentTypeId())
                .orElseThrow(() -> new IllegalArgumentException("El tipo de documento no existe"));

        client.setName(request.name());
        client.setPersonType(request.personType());
        client.setDocumentType(documentType);
        client.setDocumentNumber(request.documentNumber());
        client.setPrimaryPhone(request.primaryPhone());
        client.setPrimaryEmail(request.primaryEmail());
        client.setBirthDate(request.birthDate());
        client.setDocumentIssueDate(request.documentIssueDate());
        client.setBirthPlace(request.birthPlace());
    }

    private Client findClient(Long clientId) {
        return clientRepository.findById(clientId)
                .orElseThrow(() -> new IllegalArgumentException("El cliente no existe"));
    }

    private ClientDto toDto(Client client) {
        DocumentType documentType = client.getDocumentType();
        return new ClientDto(
                client.getId(),
                client.getName(),
                client.getPersonType(),
                documentType.getId(),
                documentType.getCode(),
                documentType.getName(),
                client.getDocumentNumber(),
                client.getPrimaryPhone(),
                client.getPrimaryEmail(),
                client.getBirthDate(),
                client.getDocumentIssueDate(),
                client.getBirthPlace());
    }
}
