package com.ALL_in_one.collegecatalog.config;

import com.ALL_in_one.collegecatalog.entity.College;
import com.ALL_in_one.collegecatalog.repository.CollegeRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;

@Configuration
public class CollegeCatalogSeeder {
  private static final Set<String> FEATURED =
      Set.of(
          "alliance university|bengaluru",
          "lovely professional university|phagwara",
          "p p savani university|surat",
          "rv university|bengaluru",
          "jaipuria institute of management|jaipur",
          "chandigarh university|mohali");

  private static final Map<String, String> STATES =
      Map.ofEntries(
          Map.entry("Ahmedabad", "Gujarat"),
          Map.entry("Aligarh", "Uttar Pradesh"),
          Map.entry("Bahadurgarh", "Haryana"),
          Map.entry("Bareilly", "Uttar Pradesh"),
          Map.entry("Bengaluru", "Karnataka"),
          Map.entry("Bhopal", "Madhya Pradesh"),
          Map.entry("Dehradun", "Uttarakhand"),
          Map.entry("Dewas", "Madhya Pradesh"),
          Map.entry("Delhi South", "Delhi"),
          Map.entry("Delhi West", "Delhi"),
          Map.entry("Gandhinagar", "Gujarat"),
          Map.entry("Ghaziabad", "Uttar Pradesh"),
          Map.entry("Greater Noida", "Uttar Pradesh"),
          Map.entry("Gurugram", "Haryana"),
          Map.entry("Hyderabad", "Telangana"),
          Map.entry("Indore", "Madhya Pradesh"),
          Map.entry("Jaipur", "Rajasthan"),
          Map.entry("Karjat", "Maharashtra"),
          Map.entry("Kanpur", "Uttar Pradesh"),
          Map.entry("Kolkata", "West Bengal"),
          Map.entry("Lucknow", "Uttar Pradesh"),
          Map.entry("Mathura", "Uttar Pradesh"),
          Map.entry("Meerut", "Uttar Pradesh"),
          Map.entry("Mehsana", "Gujarat"),
          Map.entry("Mohali", "Punjab"),
          Map.entry("Mumbai", "Maharashtra"),
          Map.entry("Navi Mumbai", "Maharashtra"),
          Map.entry("New Delhi", "Delhi"),
          Map.entry("Noida", "Uttar Pradesh"),
          Map.entry("Panipat", "Haryana"),
          Map.entry("Phagwara", "Punjab"),
          Map.entry("Pune", "Maharashtra"),
          Map.entry("Rajkot", "Gujarat"),
          Map.entry("Sonipat", "Haryana"),
          Map.entry("Surat", "Gujarat"),
          Map.entry("Udaipur", "Rajasthan"),
          Map.entry("Ujjain", "Madhya Pradesh"),
          Map.entry("Vadodara", "Gujarat"),
          Map.entry("Varanasi", "Uttar Pradesh"),
          Map.entry("Goa", "Goa"));

  @Bean
  CommandLineRunner seedCollegeCatalog(CollegeRepository repository) {
    ObjectMapper mapper = new ObjectMapper();
    return args -> {
      JsonNode records;
      try (var input = new ClassPathResource("colleges-seed.json").getInputStream()) {
        records = mapper.readTree(input);
      }

      for (JsonNode record : records) {
        String display = record.asText().trim();
        int separator = display.lastIndexOf(',');
        if (separator <= 0 || separator == display.length() - 1) {
          throw new IllegalStateException("Invalid college seed entry: " + display);
        }
        String name = display.substring(0, separator).trim();
        String city = display.substring(separator + 1).trim();
        String key = (name + "|" + city).toLowerCase(Locale.ROOT);
        College college =
            repository
                .findByNameIgnoreCaseAndCityIgnoreCase(name, city)
                .orElseGet(College::new);
        college.setName(name);
        college.setCity(city);
        college.setState(STATES.getOrDefault(city, ""));
        college.setType(typeFor(name));
        college.setFeatured(FEATURED.contains(key));
        repository.save(college);
      }
    };
  }

  private String typeFor(String name) {
    String normalized = name.toLowerCase(Locale.ROOT);
    if (normalized.contains("university")) return "UNIVERSITY";
    if (normalized.contains("college")) return "COLLEGE";
    return "INSTITUTION";
  }
}
