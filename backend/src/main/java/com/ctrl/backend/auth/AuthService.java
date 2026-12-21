package com.ctrl.backend.auth;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ctrl.backend.auth.dto.AuthResponse;
import com.ctrl.backend.auth.dto.LoginRequest;
import com.ctrl.backend.auth.dto.MeResponse;
import com.ctrl.backend.auth.dto.RegisterRequest;
import com.ctrl.backend.role.RoleRepository;
import com.ctrl.backend.security.PermissionService;
import com.ctrl.backend.user.User;
import com.ctrl.backend.user.UserRepository;

@Service
public class AuthService {

    private static final String ADMIN_ROLE_NAME = "ADMIN";

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PermissionService permissionService;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            RoleRepository roleRepository,
            PermissionService permissionService,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.permissionService = permissionService;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.username())) {
            throw new IllegalArgumentException("El usuario ya existe");
        }

        User user = new User();
        user.setUsername(request.username());
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setEmail(request.email());

        if (userRepository.count() == 0) {
            roleRepository.findByName(ADMIN_ROLE_NAME).ifPresent(adminRole -> user.getRoles().add(adminRole));
        }

        userRepository.save(user);

        String token = jwtService.generateToken(user.getUsername());
        return new AuthResponse(token, user.getUsername());
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByUsername(request.username())
                .orElseThrow(() -> new IllegalArgumentException("Credenciales inválidas"));

        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new IllegalArgumentException("Credenciales inválidas");
        }

        String token = jwtService.generateToken(user.getUsername());
        return new AuthResponse(token, user.getUsername());
    }

    public MeResponse me(String username) {
        return new MeResponse(username, permissionService.getAccessibleResourceKeys(username));
    }
}
