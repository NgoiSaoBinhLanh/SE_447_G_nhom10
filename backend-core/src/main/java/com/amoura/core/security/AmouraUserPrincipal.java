package com.amoura.core.security;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class AmouraUserPrincipal {
    private final Long userId;
    private final String email;
    private final String role;
    private final String tokenJti;
    private final long tokenExpirationEpochMs;
}
