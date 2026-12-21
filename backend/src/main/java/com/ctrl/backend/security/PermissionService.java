package com.ctrl.backend.security;

import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ctrl.backend.resource.Resource;
import com.ctrl.backend.resource.ResourceRepository;
import com.ctrl.backend.user.User;
import com.ctrl.backend.user.UserRepository;

@Service
public class PermissionService {

    private static final String ADMIN_ROLE_NAME = "ADMIN";

    private final UserRepository userRepository;
    private final ResourceRepository resourceRepository;

    public PermissionService(UserRepository userRepository, ResourceRepository resourceRepository) {
        this.userRepository = userRepository;
        this.resourceRepository = resourceRepository;
    }

    @Transactional(readOnly = true)
    public Set<String> getAccessibleResourceKeys(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("El usuario no existe"));

        boolean isAdmin = user.getRoles().stream().anyMatch(role -> ADMIN_ROLE_NAME.equals(role.getName()));

        return isAdmin
                ? resourceRepository.findAll().stream().map(Resource::getKey).collect(Collectors.toSet())
                : user.getRoles().stream()
                        .flatMap(role -> role.getResources().stream())
                        .map(Resource::getKey)
                        .collect(Collectors.toSet());
    }

    @Transactional(readOnly = true)
    public boolean hasAccess(String username, String resourceKey) {
        return getAccessibleResourceKeys(username).contains(resourceKey);
    }
}
