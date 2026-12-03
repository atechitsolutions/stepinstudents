package com.ALL_in_one.collegecatalog.dto;

import java.math.BigDecimal;

public record CollegeCommissionPriceView(
    Long id, String name, String city, String state, BigDecimal commissionAmount) {}
