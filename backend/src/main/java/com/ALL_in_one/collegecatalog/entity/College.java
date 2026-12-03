package com.ALL_in_one.collegecatalog.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.math.BigDecimal;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(
    name = "colleges",
    uniqueConstraints =
        @UniqueConstraint(
            name = "uk_colleges_name_city",
            columnNames = {"name", "city"}))
@Getter
@Setter
public class College {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false, length = 180)
  private String name;

  @Column(nullable = false, length = 100)
  private String city;

  @Column(length = 100)
  private String state;

  @Column(nullable = false, length = 40)
  private String type;

  @Column(nullable = false)
  private boolean featured;

  @JsonIgnore
  @Column(name = "commission_amount", precision = 14, scale = 2)
  private BigDecimal commissionAmount = new BigDecimal("1000.00");
}
