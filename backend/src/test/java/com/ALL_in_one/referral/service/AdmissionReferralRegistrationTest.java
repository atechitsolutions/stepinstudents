package com.ALL_in_one.referral.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.clearInvocations;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.ALL_in_one.referral.dto.PartnerCommissionTermsRequest;
import com.ALL_in_one.referral.dto.PartnerDecisionRequest;
import com.ALL_in_one.referral.dto.PartnerInterestRequest;
import com.ALL_in_one.referral.dto.CommissionRequest;
import com.ALL_in_one.referral.entity.AdmissionPartner;
import com.ALL_in_one.referral.entity.ReferralCommission;
import com.ALL_in_one.referral.entity.ReferralLead;
import com.ALL_in_one.collegecatalog.entity.College;
import com.ALL_in_one.referral.repository.AdmissionPartnerRepository;
import com.ALL_in_one.referral.repository.ReferralAuditLogRepository;
import com.ALL_in_one.referral.repository.ReferralCommissionRepository;
import com.ALL_in_one.referral.repository.ReferralLeadRepository;
import com.ALL_in_one.notification.EmailNotificationService;
import com.ALL_in_one.entity.User;
import com.ALL_in_one.repository.UserRepository;
import com.ALL_in_one.collegecatalog.repository.CollegeRepository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

class AdmissionReferralRegistrationTest {
  private final AdmissionPartnerRepository partners = mock(AdmissionPartnerRepository.class);
  private final ReferralLeadRepository leads = mock(ReferralLeadRepository.class);
  private final ReferralCommissionRepository commissions = mock(ReferralCommissionRepository.class);
  private final ReferralAuditLogRepository auditLogs = mock(ReferralAuditLogRepository.class);
  private final UserRepository users = mock(UserRepository.class);
  private final CollegeRepository colleges = mock(CollegeRepository.class);
  private final PasswordEncoder passwordEncoder = mock(PasswordEncoder.class);
  private final AdmissionReferralService service =
      new AdmissionReferralService(
          partners,
          leads,
          commissions,
          auditLogs,
          users,
          colleges,
          passwordEncoder,
          mock(EmailNotificationService.class));

  @Test
  void registersPendingSubpartnerUnderEligibleSuperpartner() {
    AdmissionPartner superPartner = new AdmissionPartner();
    superPartner.setId(12L);
    superPartner.setCollegeName("North College");
    superPartner.setCollegeNames(List.of("North College", "South College"));
    superPartner.setSubpartnersAllowed(true);
    when(partners.existsByEmailIgnoreCase("sub@example.com")).thenReturn(false);
    when(partners.findByReferralCodeAndStatus("EC1234567890", "APPROVED"))
        .thenReturn(Optional.of(superPartner));
    when(partners.save(any(AdmissionPartner.class)))
        .thenAnswer(invocation -> {
          AdmissionPartner partner = invocation.getArgument(0);
          partner.setId(34L);
          return partner;
        });

    var result = service.register(request("ec1234567890"));

    verify(partners)
        .save(
            org.mockito.ArgumentMatchers.argThat(partner ->
                partner.getParent() == superPartner
                    && "North College".equals(partner.getCollegeName())
                    && List.of("North College", "South College").equals(partner.getCollegeNames())
                    && "Subpartner".equals(partner.getExperience())
                    && "PENDING".equals(partner.getStatus())));
    assertEquals("PENDING", result.get("status"));
    assertTrue(((String) result.get("message")).contains("24 to 48 hours"));
  }

  @Test
  void storesAllSelectedCollegesAndRemovesCaseInsensitiveDuplicates() {
    when(partners.existsByEmailIgnoreCase("advisor@example.com")).thenReturn(false);
    when(partners.save(any(AdmissionPartner.class)))
        .thenAnswer(
            invocation -> {
              AdmissionPartner partner = invocation.getArgument(0);
              partner.setId(56L);
              return partner;
            });
    PartnerInterestRequest request =
        new PartnerInterestRequest(
            "College Advisor",
            "advisor@example.com",
            "9876543210",
            "Education consultant",
            "North College",
            List.of("North College · Boston, MA", "South College · Austin, TX", "north college · BOSTON, MA"),
            null,
            true);

    service.register(request);

    verify(partners)
        .save(
            org.mockito.ArgumentMatchers.argThat(
                partner ->
                    "North College".equals(partner.getCollegeName())
                        && List.of("North College · Boston, MA", "South College · Austin, TX")
                            .equals(partner.getCollegeNames())));
  }

  @Test
  void approvalHashesTheFullPhoneNumberWithoutItsInternationalCountryCode() {
    approvePartnerWithPhone(61L, "india@example.com", "+91 9876543210", "9876543210");
    approvePartnerWithPhone(62L, "us@example.com", "+1 (415) 555-2671", "4155552671");
    approvePartnerWithPhone(63L, "local@example.com", "9876543210", "9876543210");
  }

  private void approvePartnerWithPhone(
      Long id, String email, String phone, String expectedPassword) {
    AdmissionPartner partner = new AdmissionPartner();
    partner.setId(id);
    partner.setFullName("Partner Applicant");
    partner.setEmail(email);
    partner.setPhone(phone);
    when(partners.findById(id)).thenReturn(Optional.of(partner));
    when(users.findByEmail(email)).thenReturn(Optional.empty());
    when(users.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));
    when(passwordEncoder.encode(expectedPassword)).thenReturn("bcrypt-hash");

    service.decide(id, new PartnerDecisionRequest("APPROVED", null, false), "admin@example.com");

    assertEquals("bcrypt-hash", partner.getUser().getPassword());
    verify(passwordEncoder).encode(expectedPassword);
    clearInvocations(passwordEncoder);
  }

  @Test
  void adminCanSetTermsOnlyForApprovedPartner() {
    AdmissionPartner partner = new AdmissionPartner();
    partner.setId(42L);
    partner.setStatus("APPROVED");
    partner.setCollegeName("North College");
    when(partners.findById(42L)).thenReturn(Optional.of(partner));

    service.setPartnerCommissionTerms(
        42L,
        new PartnerCommissionTermsRequest(new BigDecimal("20.00")),
        "admin@example.com");

    assertEquals(new BigDecimal("20.00"), partner.getPartnerSharePercent());
    verify(auditLogs).save(any());
  }

  @Test
  void adminCannotSetTermsBeforePartnerApproval() {
    AdmissionPartner partner = new AdmissionPartner();
    partner.setStatus("PENDING");
    when(partners.findById(42L)).thenReturn(Optional.of(partner));

    ResponseStatusException error =
        assertThrows(
            ResponseStatusException.class,
            () ->
                service.setPartnerCommissionTerms(
                    42L,
                    new PartnerCommissionTermsRequest(new BigDecimal("10.00")),
                    "admin@example.com"));

    assertEquals(409, error.getStatusCode().value());
    verify(partners, never()).save(any(AdmissionPartner.class));
  }

  @Test
  void partnerDashboardDoesNotExposeCommissionTerms() {
    AdmissionPartner directPartner = new AdmissionPartner();
    directPartner.setId(42L);
    directPartner.setStatus("APPROVED");
    directPartner.setFullName("Direct Partner");
    directPartner.setConsultingAmount(new BigDecimal("1000.00"));
    directPartner.setPartnerSharePercent(new BigDecimal("20.00"));
    directPartner.setDirectPartnerSharePercent(new BigDecimal("5.00"));
    AdmissionPartner child = new AdmissionPartner();
    child.setId(43L);
    child.setStatus("APPROVED");
    child.setFullName("Subpartner");
    child.setPartnerSharePercent(new BigDecimal("10.00"));
    when(partners.findByUser_EmailIgnoreCase("partner@example.com"))
        .thenReturn(Optional.of(directPartner));
    when(partners.findByParent_IdOrderByCreatedAtDesc(42L)).thenReturn(List.of(child));
    when(leads.findByPartner_IdInOrderByCreatedAtDesc(any()))
        .thenReturn(List.of());
    when(commissions.findByPartner_IdInOrDirectPartner_IdInOrderByCreatedAtDesc(any(), any()))
        .thenReturn(List.of());

    var dashboard = service.dashboard("partner@example.com");

    assertFalse(dashboard.containsKey("consultingAmount"));
    assertFalse(dashboard.containsKey("partnerSharePercent"));
    assertFalse(dashboard.containsKey("directPartnerSharePercent"));
    @SuppressWarnings("unchecked")
    List<java.util.Map<String, Object>> childRows =
        (List<java.util.Map<String, Object>>) dashboard.get("subpartners");
    assertFalse(childRows.get(0).containsKey("partnerSharePercent"));
    assertFalse(childRows.get(0).containsKey("consultingAmount"));
  }

  @Test
  void commissionUsesConfiguredCollegePriceAndPartnerShare() {
    AdmissionPartner partner = new AdmissionPartner();
    partner.setId(42L);
    partner.setFullName("College Partner");
    partner.setEmail("partner@example.com");
    partner.setPartnerSharePercent(new BigDecimal("20.00"));
    College college = new College();
    college.setId(7L);
    college.setName("North College");
    college.setCity("Noida");
    college.setCommissionAmount(new BigDecimal("2500.00"));
    ReferralLead lead = new ReferralLead();
    lead.setId(99L);
    lead.setPartner(partner);
    lead.setCollege(college);
    lead.setStatus("ADMISSION_CONFIRMED");
    when(commissions.findByIdempotencyKey("commission-test")).thenReturn(Optional.empty());
    when(leads.findById(99L)).thenReturn(Optional.of(lead));
    when(commissions.save(any(ReferralCommission.class)))
        .thenAnswer(invocation -> invocation.getArgument(0));

    service.postCommission(
        new CommissionRequest(BigDecimal.ZERO, 99L, "commission-test", "verified-reference"),
        "admin@example.com");

    verify(commissions)
        .save(
            org.mockito.ArgumentMatchers.argThat(
                commission ->
                    new BigDecimal("2500.00").equals(commission.getInstitutionalAmount())
                        && new BigDecimal("20.00").equals(commission.getPartnerSharePercent())
                        && new BigDecimal("500.00").equals(commission.getPartnerAmount())));
  }

  @Test
  void requiresSuperPartnerReferralCode() {
    when(partners.existsByEmailIgnoreCase("sub@example.com")).thenReturn(false);

    ResponseStatusException error =
        assertThrows(ResponseStatusException.class, () -> service.register(request(null)));

    assertEquals(400, error.getStatusCode().value());
    verify(partners, never()).save(any(AdmissionPartner.class));
  }

  @Test
  void rejectsSuperPartnerWhoCannotAcceptSubpartners() {
    AdmissionPartner superPartner = new AdmissionPartner();
    superPartner.setSubpartnersAllowed(false);
    when(partners.existsByEmailIgnoreCase("sub@example.com")).thenReturn(false);
    when(partners.findByReferralCodeAndStatus("EC1234567890", "APPROVED"))
        .thenReturn(Optional.of(superPartner));

    ResponseStatusException error =
        assertThrows(
            ResponseStatusException.class, () -> service.register(request("EC1234567890")));

    assertEquals(409, error.getStatusCode().value());
    verify(partners, never()).save(any(AdmissionPartner.class));
  }

  private PartnerInterestRequest request(String parentReferralCode) {
    return new PartnerInterestRequest(
        "Subpartner Applicant",
        "sub@example.com",
        "9876543210",
        "Subpartner",
        null,
        null,
        parentReferralCode,
        true);
  }
}
