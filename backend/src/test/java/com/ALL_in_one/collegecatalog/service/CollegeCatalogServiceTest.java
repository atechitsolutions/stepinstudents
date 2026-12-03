package com.ALL_in_one.collegecatalog.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.verify;

import com.ALL_in_one.collegecatalog.dto.CollegeCommissionPriceRequest;
import com.ALL_in_one.collegecatalog.entity.College;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ALL_in_one.collegecatalog.repository.CollegeRepository;
import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Sort;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

class CollegeCatalogServiceTest {
  private final CollegeRepository colleges = mock(CollegeRepository.class);
  private final CollegeCatalogService service = new CollegeCatalogService(colleges);

  @Test
  void searchesByTrimmedQueryAndCapsPageSize() {
    var pageable = org.mockito.ArgumentCaptor.forClass(Pageable.class);
    when(colleges.search(eq("Noida"), any(Pageable.class))).thenReturn(Page.empty());

    service.search(" Noida ", 2, 100);

    verify(colleges).search(eq("Noida"), pageable.capture());
    assertEquals(2, pageable.getValue().getPageNumber());
    assertEquals(50, pageable.getValue().getPageSize());
    assertEquals(
        List.of("name", "city"),
        pageable.getValue().getSort().stream().map(Sort.Order::getProperty).toList());
  }

  @Test
  void rejectsNegativePageAndZeroPageSize() {
    ResponseStatusException negativePage =
        assertThrows(ResponseStatusException.class, () -> service.search("", -1, 10));
    ResponseStatusException zeroSize =
        assertThrows(ResponseStatusException.class, () -> service.search("", 0, 0));

    assertEquals(HttpStatus.BAD_REQUEST, negativePage.getStatusCode());
    assertEquals(HttpStatus.BAD_REQUEST, zeroSize.getStatusCode());
  }

  @Test
  void collegeCommissionPricesDefaultToOneThousandAndCanBeUpdated() {
    College college = new College();
    college.setId(7L);
    college.setName("North College");
    college.setCity("Noida");
    college.setCommissionAmount(null);
    when(colleges.findAll(any(Sort.class))).thenReturn(List.of(college));
    when(colleges.findById(7L)).thenReturn(java.util.Optional.of(college));

    var listed = service.commissionPrices();
    var updated =
        service.updateCommissionPrice(
            7L, new CollegeCommissionPriceRequest(new BigDecimal("1250.00")));

    assertEquals(new BigDecimal("1000.00"), listed.get(0).commissionAmount());
    assertEquals(new BigDecimal("1250.00"), updated.commissionAmount());
    verify(colleges).save(college);
  }

  @Test
  void publicCollegeJsonDoesNotExposeCommissionPrice() throws Exception {
    College college = new College();
    college.setCommissionAmount(new BigDecimal("1250.00"));

    assertFalse(new ObjectMapper().writeValueAsString(college).contains("commissionAmount"));
  }
}
