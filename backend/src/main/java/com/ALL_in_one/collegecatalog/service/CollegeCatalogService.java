package com.ALL_in_one.collegecatalog.service;

import com.ALL_in_one.collegecatalog.dto.CollegeCommissionPriceRequest;
import com.ALL_in_one.collegecatalog.dto.CollegeCommissionPriceView;
import com.ALL_in_one.collegecatalog.entity.College;
import com.ALL_in_one.collegecatalog.repository.CollegeRepository;
import java.math.BigDecimal;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class CollegeCatalogService {
  private static final int MAX_PAGE_SIZE = 50;
  private static final BigDecimal DEFAULT_COMMISSION_AMOUNT = new BigDecimal("1000.00");

  private final CollegeRepository colleges;

  @Transactional(readOnly = true)
  public Page<College> search(String query, int page, int size) {
    if (page < 0) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Page must be zero or greater.");
    }
    if (size < 1) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Page size must be greater than zero.");
    }
    int pageSize = Math.min(size, MAX_PAGE_SIZE);
    PageRequest request =
        PageRequest.of(page, pageSize, Sort.by("name").ascending().and(Sort.by("city").ascending()));
    String normalizedQuery = query == null ? "" : query.trim();
    return normalizedQuery.isEmpty()
        ? colleges.findAll(request)
        : colleges.search(normalizedQuery, request);
  }

  @Transactional(readOnly = true)
  public List<College> recommended() {
    return colleges.findTop6ByFeaturedTrueOrderByIdAsc();
  }

  @Transactional(readOnly = true)
  public List<CollegeCommissionPriceView> commissionPrices() {
    return colleges.findAll(Sort.by("name").ascending().and(Sort.by("city").ascending())).stream()
        .map(
            college ->
                new CollegeCommissionPriceView(
                    college.getId(),
                    college.getName(),
                    college.getCity(),
                    college.getState(),
                    commissionAmount(college)))
        .toList();
  }

  @Transactional
  public CollegeCommissionPriceView updateCommissionPrice(
      Long id, CollegeCommissionPriceRequest request) {
    College college =
        colleges
            .findById(id)
            .orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "College not found."));
    college.setCommissionAmount(request.commissionAmount());
    colleges.save(college);
    return new CollegeCommissionPriceView(
        college.getId(),
        college.getName(),
        college.getCity(),
        college.getState(),
        college.getCommissionAmount());
  }

  private BigDecimal commissionAmount(College college) {
    return college.getCommissionAmount() == null
        ? DEFAULT_COMMISSION_AMOUNT
        : college.getCommissionAmount();
  }
}
