package com.ctrl.backend.user;

import java.util.List;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ctrl.backend.role.Role;
import com.ctrl.backend.role.RoleRepository;
import com.ctrl.backend.role.dto.RoleDto;
import com.ctrl.backend.user.dto.UserCreateRequest;
import com.ctrl.backend.user.dto.UserSummaryDto;
import com.ctrl.backend.user.dto.UserUpdateRequest;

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
        return userRepository.findAll().stream().map(this::toDto).toList();
    }

    @Transactional
    public UserSummaryDto createUser(UserCreateRequest request) {
        if (userRepository.existsByUsername(request.username())) {
            throw new IllegalArgumentException("El usuario ya existe");
        }

        User user = new User();
        user.setUsername(request.username());
        user.setFirstName(request.firstName());
        user.setLastName(request.lastName());
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setEmail(request.email());
        userRepository.save(user);
        return toDto(user);
    }

    @Transactional
    public UserSummaryDto updateUser(Long userId, UserUpdateRequest request) {
        User user = findUser(userId);

        if (!user.getUsername().equals(request.username()) && userRepository.existsByUsername(request.username())) {
            throw new IllegalArgumentException("El usuario ya existe");
        }

        user.setUsername(request.username());
        user.setFirstName(request.firstName());
        user.setLastName(request.lastName());
        user.setEmail(request.email());
        userRepository.save(user);
        return toDto(user);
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

    private UserSummaryDto toDto(User user) {
        return new UserSummaryDto(
                user.getId(), user.getUsername(), user.getFirstName(), user.getLastName(), user.getEmail(), user.getRoles().size());
    }
}
