package com.ALL_in_one.collegecatalog.dto;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import java.math.BigDecimal;

public record CollegeCommissionPriceRequest(
    @NotNull @PositiveOrZero @Digits(integer = 12, fraction = 2) BigDecimal commissionAmount) {}
