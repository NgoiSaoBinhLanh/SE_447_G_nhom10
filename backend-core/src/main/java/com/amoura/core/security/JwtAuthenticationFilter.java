package com.amoura.core.security;

import com.amoura.core.service.EphemeralStore;
import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    public static final String BLACKLIST_PREFIX = "jwt_blacklist:";
    public static final String USER_BAN_PREFIX = "user_banned:";

    private final JwtService jwtService;
    private final EphemeralStore ephemeralStore;

    public JwtAuthenticationFilter(JwtService jwtService, EphemeralStore ephemeralStore) {
        this.jwtService = jwtService;
        this.ephemeralStore = ephemeralStore;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7).trim();
            try {
                Claims claims = jwtService.parseAccessToken(token);
                String jti = claims.getId();
                Long userId = Long.parseLong(claims.getSubject());
                if ((jti != null && ephemeralStore.exists(BLACKLIST_PREFIX + jti))
                        || ephemeralStore.exists(USER_BAN_PREFIX + userId)) {
                    SecurityContextHolder.clearContext();
                    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                    response.setContentType("application/json;charset=UTF-8");
                    response.getWriter().write("{\"status\":401,\"code\":\"TOKEN_REVOKED\",\"message\":\"Phiên đăng nhập đã hết hiệu lực hoặc tài khoản bị khóa\"}");
                    return;
                }
                String email = claims.get("email", String.class);
                String role = claims.get("role", String.class);
                long expMs = claims.getExpiration() != null ? claims.getExpiration().getTime() : System.currentTimeMillis() + 900000L;
                AmouraUserPrincipal principal = new AmouraUserPrincipal(userId, email, role, jti, expMs);
                UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                        principal,
                        null,
                        List.of(new SimpleGrantedAuthority("ROLE_" + role))
                );
                SecurityContextHolder.getContext().setAuthentication(auth);
            } catch (Exception ex) {
                SecurityContextHolder.clearContext();
            }
        }
        filterChain.doFilter(request, response);
    }
}
