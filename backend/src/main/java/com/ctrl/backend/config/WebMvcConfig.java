package com.ctrl.backend.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import com.ctrl.backend.security.ResourcePermissionInterceptor;

@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    private final ResourcePermissionInterceptor resourcePermissionInterceptor;

    public WebMvcConfig(ResourcePermissionInterceptor resourcePermissionInterceptor) {
        this.resourcePermissionInterceptor = resourcePermissionInterceptor;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(resourcePermissionInterceptor);
    }
}
