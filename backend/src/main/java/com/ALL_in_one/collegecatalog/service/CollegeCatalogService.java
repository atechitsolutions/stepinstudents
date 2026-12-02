package com.ALL_in_one.collegecatalog.service;

import com.ALL_in_one.collegecatalog.entity.College;
import com.ALL_in_one.collegecatalog.repository.CollegeRepository;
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
}
