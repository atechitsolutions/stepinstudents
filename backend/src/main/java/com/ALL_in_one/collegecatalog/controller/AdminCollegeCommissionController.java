package com.ALL_in_one.collegecatalog.controller;

import com.ALL_in_one.collegecatalog.dto.CollegeCommissionPriceRequest;
import com.ALL_in_one.collegecatalog.dto.CollegeCommissionPriceView;
import com.ALL_in_one.collegecatalog.service.CollegeCatalogService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/colleges")
@RequiredArgsConstructor
public class AdminCollegeCommissionController {
  private final CollegeCatalogService service;

  @GetMapping("/commission-prices")
  @PreAuthorize("hasRole('ADMIN')")
  public List<CollegeCommissionPriceView> commissionPrices() {
    return service.commissionPrices();
  }

  @PatchMapping("/{id}/commission-price")
  @PreAuthorize("hasRole('ADMIN')")
  public CollegeCommissionPriceView updateCommissionPrice(
      @PathVariable Long id, @Valid @RequestBody CollegeCommissionPriceRequest request) {
    return service.updateCommissionPrice(id, request);
  }
}
