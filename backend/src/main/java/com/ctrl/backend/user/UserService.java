package com.ctrl.backend.user;

import java.util.List;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ctrl.backend.role.Role;
import com.ctrl.backend.role.RoleRepository;
import com.ctrl.backend.role.dto.RoleDto;
import com.ctrl.backend.user.dto.UserSummaryDto;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, RoleRepository roleRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<UserSummaryDto> listUsers() {
        return userRepository.findAll().stream()
                .map(user -> new UserSummaryDto(user.getId(), user.getUsername(), user.getEmail(), user.getRoles().size()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<RoleDto> getRolesForUser(Long userId) {
        User user = findUser(userId);
        return user.getRoles().stream()
                .map(role -> new RoleDto(role.getId(), role.getName(), role.getDescription(), role.getResources().size()))
                .toList();
    }

    @Transactional
    public void assignRole(Long userId, Long roleId) {
        User user = findUser(userId);
        Role role = findRole(roleId);
        user.getRoles().add(role);
        userRepository.save(user);
    }

    @Transactional
    public void removeRole(Long userId, Long roleId) {
        User user = findUser(userId);
        Role role = findRole(roleId);
        user.getRoles().remove(role);
        userRepository.save(user);
    }

    @Transactional
    public void changePassword(Long userId, String newPassword) {
        User user = findUser(userId);
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    private User findUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("El usuario no existe"));
    }

    private Role findRole(Long roleId) {
        return roleRepository.findById(roleId)
                .orElseThrow(() -> new IllegalArgumentException("El rol no existe"));
    }
}
