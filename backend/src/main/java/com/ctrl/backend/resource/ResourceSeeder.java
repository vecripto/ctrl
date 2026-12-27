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
        List<Resource> definitions = List.of(
                    newResource("menu.users", "Menú Usuarios", ResourceType.MENU, "menu"),
                    newResource("menu.roles", "Menú Roles", ResourceType.MENU, "menu"),
                    newResource("users.create", "Crear usuario", ResourceType.BUTTON, "users"),
                    newResource("users.update", "Editar usuario", ResourceType.BUTTON, "users"),
                    newResource("users.roles.add", "Agregar rol a usuario", ResourceType.BUTTON, "users"),
                    newResource("users.roles.remove", "Quitar rol de usuario", ResourceType.BUTTON, "users"),
                    newResource("users.password.change", "Cambiar contraseña de usuario", ResourceType.BUTTON, "users"),
                    newResource("roles.create", "Crear rol", ResourceType.BUTTON, "roles"),
                    newResource("roles.update", "Editar rol", ResourceType.BUTTON, "roles"),
                    newResource("roles.access.add", "Agregar acceso a rol", ResourceType.BUTTON, "roles"),
                    newResource("roles.access.remove", "Quitar acceso de rol", ResourceType.BUTTON, "roles"),
                    newResource("menu.accionantes", "Menú Accionantes", ResourceType.MENU, "menu"),
                    newResource("accionantes.create", "Crear accionante", ResourceType.BUTTON, "accionantes"),
                    newResource("accionantes.update", "Editar accionante", ResourceType.BUTTON, "accionantes"),
                    newResource("accionantes.delete", "Eliminar accionante", ResourceType.BUTTON, "accionantes"),
                    newResource("menu.cases", "Menú Casos", ResourceType.MENU, "menu"),
                    newResource("cases.create", "Crear caso", ResourceType.BUTTON, "cases"),
                    newResource("cases.update", "Editar caso", ResourceType.BUTTON, "cases"),
                    newResource("cases.delete", "Eliminar caso", ResourceType.BUTTON, "cases"),
                    newResource("cases.accionantes.add", "Agregar accionante a caso", ResourceType.BUTTON, "cases"),
                    newResource("cases.accionantes.remove", "Quitar accionante de caso", ResourceType.BUTTON, "cases"),
                    newResource("cases.data.create", "Crear dato de caso", ResourceType.BUTTON, "cases"),
                    newResource("cases.data.update", "Editar dato de caso", ResourceType.BUTTON, "cases"),
                    newResource("cases.data.delete", "Eliminar dato de caso", ResourceType.BUTTON, "cases"),
                    newResource("cases.facts.create", "Crear hecho de caso", ResourceType.BUTTON, "cases"),
                    newResource("cases.facts.update", "Editar hecho de caso", ResourceType.BUTTON, "cases"),
                    newResource("cases.facts.delete", "Eliminar hecho de caso", ResourceType.BUTTON, "cases"),
                    newResource("cases.relevant-facts.create", "Crear hecho relevante de caso", ResourceType.BUTTON, "cases"),
                    newResource("cases.relevant-facts.update", "Editar hecho relevante de caso", ResourceType.BUTTON, "cases"),
                    newResource("cases.relevant-facts.delete", "Eliminar hecho relevante de caso", ResourceType.BUTTON, "cases"),
                    newResource("menu.procedural-stages", "Menú Etapas procesales", ResourceType.MENU, "menu"),
                    newResource("procedural-stages.create", "Crear etapa procesal", ResourceType.BUTTON, "procedural-stages"),
                    newResource("procedural-stages.update", "Editar etapa procesal", ResourceType.BUTTON, "procedural-stages"),
                    newResource("procedural-stages.delete", "Eliminar etapa procesal", ResourceType.BUTTON, "procedural-stages"),
                    newResource("menu.case-types", "Menú Tipos de caso", ResourceType.MENU, "menu"),
                    newResource("case-types.create", "Crear tipo de caso", ResourceType.BUTTON, "case-types"),
                    newResource("case-types.update", "Editar tipo de caso", ResourceType.BUTTON, "case-types"),
                    newResource("case-types.delete", "Eliminar tipo de caso", ResourceType.BUTTON, "case-types"));

        List<Resource> missing = definitions.stream()
                .filter(resource -> !resourceRepository.existsByKey(resource.getKey()))
                .toList();

        if (!missing.isEmpty()) {
            resourceRepository.saveAll(missing);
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
