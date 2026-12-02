package com.ALL_in_one.collegecatalog.repository;

import com.ALL_in_one.collegecatalog.entity.College;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CollegeRepository extends JpaRepository<College, Long> {
  @Query(
      """
      select c from College c
      where lower(c.name) like lower(concat('%', :query, '%'))
         or lower(coalesce(c.city, '')) like lower(concat('%', :query, '%'))
         or lower(coalesce(c.state, '')) like lower(concat('%', :query, '%'))
      """)
  Page<College> search(@Param("query") String query, Pageable pageable);

  List<College> findTop6ByFeaturedTrueOrderByIdAsc();

  Optional<College> findByNameIgnoreCaseAndCityIgnoreCase(String name, String city);
}
