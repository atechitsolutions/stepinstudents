package com.ALL_in_one.collegecatalog.controller;

import com.ALL_in_one.collegecatalog.entity.College;
import com.ALL_in_one.collegecatalog.service.CollegeCatalogService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/colleges")
@RequiredArgsConstructor
public class CollegeCatalogController {
  private final CollegeCatalogService service;

  @GetMapping
  public Page<College> search(
      @RequestParam(defaultValue = "") String query,
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "12") int size) {
    return service.search(query, page, size);
  }

  @GetMapping("/recommended")
  public List<College> recommended() {
    return service.recommended();
  }
}
