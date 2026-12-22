package com.ctrl.backend.role;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ctrl.backend.resource.dto.ResourceDto;
import com.ctrl.backend.role.dto.RoleDto;
import com.ctrl.backend.role.dto.RoleRequest;
import com.ctrl.backend.security.RequiresResource;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/roles")
public class RoleController {

    private final RoleService roleService;

    public RoleController(RoleService roleService) {
        this.roleService = roleService;
    }

    @GetMapping
    public List<RoleDto> listRoles() {
        return roleService.listRoles();
    }

    @PostMapping
    @RequiresResource("roles.create")
    public ResponseEntity<RoleDto> createRole(@Valid @RequestBody RoleRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(roleService.createRole(request));
    }

    @PutMapping("/{id}")
    @RequiresResource("roles.update")
    public RoleDto updateRole(@PathVariable Long id, @Valid @RequestBody RoleRequest request) {
        return roleService.updateRole(id, request);
    }

    @GetMapping("/{id}/resources")
    @RequiresResource("menu.roles")
    public List<ResourceDto> getResources(@PathVariable Long id) {
        return roleService.getResourcesForRole(id);
    }

    @PostMapping("/{id}/resources/{resourceId}")
    @RequiresResource("roles.access.add")
    public ResponseEntity<Void> assignResource(@PathVariable Long id, @PathVariable Long resourceId) {
        roleService.assignResource(id, resourceId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}/resources/{resourceId}")
    @RequiresResource("roles.access.remove")
    public ResponseEntity<Void> removeResource(@PathVariable Long id, @PathVariable Long resourceId) {
        roleService.removeResource(id, resourceId);
        return ResponseEntity.noContent().build();
    }
}
