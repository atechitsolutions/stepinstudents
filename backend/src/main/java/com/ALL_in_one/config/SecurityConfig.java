package com.ALL_in_one.config;

import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    @Value("${app.frontend.allowed-origins:${app.frontend.url}}")
    private String frontendAllowedOrigins;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        http.csrf(csrf -> csrf.disable())
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .sessionManagement(
                        session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(authorization ->
                        authorization
                                .requestMatchers("/api/auth/**")
                                .permitAll()
                                .requestMatchers(
                                        "/api/partners/login", "/api/partners/register", "/api/partners/logout")
                                .permitAll()
                                .requestMatchers("/api/partners/**", "/api/referrals", "/api/referrals/**")
                                .hasAnyRole("DIRECT_PARTNER", "SUBPARTNER")
                                .requestMatchers(
                                        "/api/admission-partners/register", "/api/admission-partners/referrals/**")
                                .permitAll()
                                .requestMatchers("/api/admin/admission-partners/**")
                                .hasRole("ADMIN")
                                .requestMatchers("/api/admission-partners/me/subpartners")
                                .hasRole("DIRECT_PARTNER")
                                .requestMatchers("/api/admission-partners/me/**")
                                .hasAnyRole("DIRECT_PARTNER", "SUBPARTNER")
                                .requestMatchers("/api/college/auth/login", "/api/college/enquiries")
                                .permitAll()
                                .requestMatchers("/api/school-enquiries")
                                .permitAll()
                                .requestMatchers("/api/school-enquiries/admin/**")
                                .hasRole("ADMIN")
                                .requestMatchers("/api/college/enquiries/*/revoke-contact-consent")
                                .hasRole("STUDENT")
                                .requestMatchers("/api/analytics/college-event")
                                .permitAll()
                                .requestMatchers("/api/admin/college-partners/**")
                                .hasRole("ADMIN")
                                .requestMatchers("/api/college/**")
                                .hasRole("COLLEGE")
                                .requestMatchers("/api/community/admin/**")
                                .hasRole("ADMIN")

                                // Public read-only Global Feed endpoints
                                .requestMatchers(
                                        HttpMethod.GET,
                                        "/api/community/posts/public-feed",
                                        "/api/community/posts/public/*/comments",
                                        "/api/community/posts/public-media/**")
                                .permitAll()

                                // Public read-only Community Chat history
                                .requestMatchers(
                                        HttpMethod.GET,
                                        "/api/community/community-chat/public-messages")
                                .permitAll()

                                // All other Community Chat operations require authentication
                                .requestMatchers("/api/community/community-chat/**")
                                .authenticated()

                                // Remaining Community APIs require the STUDENT role
                                .requestMatchers("/api/community/**")
                                .hasRole("STUDENT")

                                .requestMatchers("/**")
                                .permitAll())
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(
                List.of(frontendAllowedOrigins.split(",")).stream()
                        .map(String::trim)
                        .filter(origin -> !origin.isEmpty())
                        .toList());

        configuration.setAllowedMethods(
                List.of("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));

        configuration.setAllowedHeaders(
                List.of("Authorization", "Content-Type", "X-Visitor-Id", "X-Event-Id", "X-Source-Page"));

        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }
}