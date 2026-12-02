package com.ALL_in_one.referral.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record PartnerLoginRequest(
    @NotBlank @Email @Size(max = 180) String email,
    @NotBlank @Pattern(regexp = "[0-9]{4}", message = "Enter the first 4 digits of your registered phone number")
        String password) {}
