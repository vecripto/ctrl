package com.ctrl.backend.resource;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ctrl.backend.resource.dto.ResourceDto;

@RestController
@RequestMapping("/api/resources")
public class ResourceController {

    private final ResourceRepository resourceRepository;

    public ResourceController(ResourceRepository resourceRepository) {
        this.resourceRepository = resourceRepository;
    }

    @GetMapping
    public List<ResourceDto> listResources() {
        return resourceRepository.findAll().stream()
                .map(resource -> new ResourceDto(
                        resource.getId(), resource.getKey(), resource.getLabel(), resource.getType(), resource.getContainer()))
                .toList();
    }
}
