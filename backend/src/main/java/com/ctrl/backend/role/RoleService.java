package com.ctrl.backend.role;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ctrl.backend.resource.Resource;
import com.ctrl.backend.resource.ResourceRepository;
import com.ctrl.backend.resource.dto.ResourceDto;
import com.ctrl.backend.role.dto.RoleDto;

@Service
public class RoleService {

    private final RoleRepository roleRepository;
    private final ResourceRepository resourceRepository;

    public RoleService(RoleRepository roleRepository, ResourceRepository resourceRepository) {
        this.roleRepository = roleRepository;
        this.resourceRepository = resourceRepository;
    }

    @Transactional(readOnly = true)
    public List<RoleDto> listRoles() {
        return roleRepository.findAll().stream()
                .map(role -> new RoleDto(role.getId(), role.getName(), role.getDescription(), role.getResources().size()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ResourceDto> getResourcesForRole(Long roleId) {
        Role role = findRole(roleId);
        return role.getResources().stream()
                .map(resource -> new ResourceDto(
                        resource.getId(), resource.getKey(), resource.getLabel(), resource.getType(), resource.getContainer()))
                .toList();
    }

    @Transactional
    public void assignResource(Long roleId, Long resourceId) {
        Role role = findRole(roleId);
        Resource resource = findResource(resourceId);
        role.getResources().add(resource);
        roleRepository.save(role);
    }

    @Transactional
    public void removeResource(Long roleId, Long resourceId) {
        Role role = findRole(roleId);
        Resource resource = findResource(resourceId);
        role.getResources().remove(resource);
        roleRepository.save(role);
    }

    private Role findRole(Long roleId) {
        return roleRepository.findById(roleId)
                .orElseThrow(() -> new IllegalArgumentException("El rol no existe"));
    }

    private Resource findResource(Long resourceId) {
        return resourceRepository.findById(resourceId)
                .orElseThrow(() -> new IllegalArgumentException("El recurso no existe"));
    }
}
