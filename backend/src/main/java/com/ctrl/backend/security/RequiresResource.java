package com.ctrl.backend.security;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * Declares the resource key (menu or button) that a controller method exercises.
 * The caller must send the same key in the {@code X-Resource-Key} header, and the
 * authenticated user must have that key among their roles' assigned resources.
 */
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface RequiresResource {

    String value();
}
