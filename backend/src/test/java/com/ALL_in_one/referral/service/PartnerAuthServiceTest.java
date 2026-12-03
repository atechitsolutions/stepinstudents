package com.ALL_in_one.referral.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.ALL_in_one.entity.User;
import com.ALL_in_one.referral.dto.PartnerLoginRequest;
import com.ALL_in_one.referral.entity.AdmissionPartner;
import com.ALL_in_one.referral.repository.AdmissionPartnerRepository;
import com.ALL_in_one.service.JwtService;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

class PartnerAuthServiceTest {
  private final AdmissionPartnerRepository partners = mock(AdmissionPartnerRepository.class);
  private final JwtService jwtService = mock(JwtService.class);
  private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
  private final PartnerAuthService service =
      new PartnerAuthService(partners, passwordEncoder, jwtService);

  @Test
  void explainsPendingStatusInsteadOfAcceptingLogin() {
    AdmissionPartner partner = new AdmissionPartner();
    partner.setStatus("PENDING");
    when(partners.findByEmailIgnoreCase("person@example.com")).thenReturn(Optional.of(partner));

    ResponseStatusException error =
        assertThrows(
            ResponseStatusException.class,
            () -> service.login(new PartnerLoginRequest("person@example.com", "9876543210")));

    assertEquals(HttpStatus.FORBIDDEN, error.getStatusCode());
    assertEquals(
        "Your partner application is pending review. Sign in after approval.",
        error.getReason());
  }

  @Test
  void acceptsAnApprovedPartnerOnlyWhenTheHashedPasswordMatches() {
    AdmissionPartner partner = new AdmissionPartner();
    partner.setStatus("APPROVED");
    partner.setFullName("Partner Applicant");
    partner.setEmail("person@example.com");
    User user = new User();
    user.setEmail("person@example.com");
    user.setRole("DIRECT_PARTNER");
    user.setPassword(passwordEncoder.encode("9876543210"));
    partner.setUser(user);
    when(partners.findByEmailIgnoreCase("person@example.com")).thenReturn(Optional.of(partner));
    when(jwtService.generateToken("person@example.com")).thenReturn("signed-jwt");

    var session = service.login(new PartnerLoginRequest("person@example.com", "9876543210"));

    assertEquals("signed-jwt", session.token());
    assertEquals("DIRECT_PARTNER", session.role());
    verify(jwtService).generateToken("person@example.com");
  }

  @Test
  void rejectsIncorrectCredentialsForApprovedPartners() {
    AdmissionPartner partner = new AdmissionPartner();
    partner.setStatus("APPROVED");
    User user = new User();
    user.setEmail("person@example.com");
    user.setRole("SUBPARTNER");
    user.setPassword(passwordEncoder.encode("9876543210"));
    partner.setUser(user);
    when(partners.findByEmailIgnoreCase("person@example.com")).thenReturn(Optional.of(partner));

    ResponseStatusException error =
        assertThrows(
            ResponseStatusException.class,
            () -> service.login(new PartnerLoginRequest("person@example.com", "9999999999")));

    assertEquals(HttpStatus.UNAUTHORIZED, error.getStatusCode());
  }
}
