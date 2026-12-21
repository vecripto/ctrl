package com.ctrl.backend.security;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class ResourcePermissionInterceptor implements HandlerInterceptor {

    public static final String RESOURCE_HEADER = "X-Resource-Key";

    private final PermissionService permissionService;

    public ResourcePermissionInterceptor(PermissionService permissionService) {
        this.permissionService = permissionService;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws java.io.IOException {
        if (!(handler instanceof HandlerMethod handlerMethod)) {
            return true;
        }

        RequiresResource requiresResource = handlerMethod.getMethodAnnotation(RequiresResource.class);
        if (requiresResource == null) {
            return true;
        }

        String requiredKey = requiresResource.value();
        String providedKey = request.getHeader(RESOURCE_HEADER);

        if (!requiredKey.equals(providedKey)) {
            response.sendError(HttpServletResponse.SC_BAD_REQUEST, "Falta o no coincide el identificador de recurso");
            return false;
        }

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED);
            return false;
        }

        if (!permissionService.hasAccess(authentication.getName(), requiredKey)) {
            response.sendError(HttpServletResponse.SC_FORBIDDEN, "No tiene permiso para este recurso");
            return false;
        }

        return true;
    }
}
