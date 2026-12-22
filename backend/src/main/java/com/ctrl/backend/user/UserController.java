package com.ctrl.backend.user;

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

import com.ctrl.backend.role.dto.RoleDto;
import com.ctrl.backend.security.RequiresResource;
import com.ctrl.backend.user.dto.ChangePasswordRequest;
import com.ctrl.backend.user.dto.UserCreateRequest;
import com.ctrl.backend.user.dto.UserSummaryDto;
import com.ctrl.backend.user.dto.UserUpdateRequest;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    @RequiresResource("menu.users")
    public List<UserSummaryDto> listUsers() {
        return userService.listUsers();
    }

    @PostMapping
    @RequiresResource("users.create")
    public ResponseEntity<UserSummaryDto> createUser(@Valid @RequestBody UserCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userService.createUser(request));
    }

    @PutMapping("/{id}")
    @RequiresResource("users.update")
    public UserSummaryDto updateUser(@PathVariable Long id, @Valid @RequestBody UserUpdateRequest request) {
        return userService.updateUser(id, request);
    }

    @GetMapping("/{id}/roles")
    @RequiresResource("menu.users")
    public List<RoleDto> getRoles(@PathVariable Long id) {
        return userService.getRolesForUser(id);
    }

    @PostMapping("/{id}/roles/{roleId}")
    @RequiresResource("users.roles.add")
    public ResponseEntity<Void> assignRole(@PathVariable Long id, @PathVariable Long roleId) {
        userService.assignRole(id, roleId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}/roles/{roleId}")
    @RequiresResource("users.roles.remove")
    public ResponseEntity<Void> removeRole(@PathVariable Long id, @PathVariable Long roleId) {
        userService.removeRole(id, roleId);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/password")
    @RequiresResource("users.password.change")
    public ResponseEntity<Void> changePassword(@PathVariable Long id, @Valid @RequestBody ChangePasswordRequest request) {
        userService.changePassword(id, request.newPassword());
        return ResponseEntity.noContent().build();
    }
}
