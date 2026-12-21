package com.ctrl.backend.resource;

import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.ctrl.backend.role.Role;
import com.ctrl.backend.role.RoleRepository;

@Component
@Order(2)
public class ResourceSeeder implements CommandLineRunner {

    private final ResourceRepository resourceRepository;
    private final RoleRepository roleRepository;

    public ResourceSeeder(ResourceRepository resourceRepository, RoleRepository roleRepository) {
        this.resourceRepository = resourceRepository;
        this.roleRepository = roleRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (resourceRepository.count() == 0) {
            resourceRepository.saveAll(List.of(
                    newResource("menu.users", "Menú Usuarios", ResourceType.MENU, "menu"),
                    newResource("menu.roles", "Menú Roles", ResourceType.MENU, "menu"),
                    newResource("users.roles.add", "Agregar rol a usuario", ResourceType.BUTTON, "users"),
                    newResource("users.roles.remove", "Quitar rol de usuario", ResourceType.BUTTON, "users"),
                    newResource("users.password.change", "Cambiar contraseña de usuario", ResourceType.BUTTON, "users"),
                    newResource("roles.access.add", "Agregar acceso a rol", ResourceType.BUTTON, "roles"),
                    newResource("roles.access.remove", "Quitar acceso de rol", ResourceType.BUTTON, "roles"),
                    newResource("menu.clients", "Menú Clientes", ResourceType.MENU, "menu"),
                    newResource("clients.create", "Crear cliente", ResourceType.BUTTON, "clients"),
                    newResource("clients.update", "Editar cliente", ResourceType.BUTTON, "clients"),
                    newResource("clients.delete", "Eliminar cliente", ResourceType.BUTTON, "clients")));
        }

        roleRepository.findByName("ADMIN").ifPresent(admin -> {
            admin.getResources().addAll(resourceRepository.findAll());
            roleRepository.save(admin);
        });
    }

    private Resource newResource(String key, String label, ResourceType type, String container) {
        Resource resource = new Resource();
        resource.setKey(key);
        resource.setLabel(label);
        resource.setType(type);
        resource.setContainer(container);
        return resource;
    }
}
