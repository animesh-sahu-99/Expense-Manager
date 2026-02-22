package com.expensetracker.config;

import com.expensetracker.model.VendorCategoryMapping;
import com.expensetracker.repository.VendorCategoryMappingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final VendorCategoryMappingRepository repository;

    @Override
    public void run(String... args) {
        if (repository.count() > 0) return; // already seeded

        Map<String, String> defaults = Map.ofEntries(
                Map.entry("Swiggy", "Food"),
                Map.entry("Zomato", "Food"),
                Map.entry("McDonald's", "Food"),
                Map.entry("Domino's", "Food"),
                Map.entry("Starbucks", "Food"),
                Map.entry("Uber", "Transport"),
                Map.entry("Ola", "Transport"),
                Map.entry("Rapido", "Transport"),
                Map.entry("Shell", "Transport"),
                Map.entry("Amazon", "Shopping"),
                Map.entry("Flipkart", "Shopping"),
                Map.entry("Myntra", "Shopping"),
                Map.entry("Netflix", "Entertainment"),
                Map.entry("Spotify", "Entertainment"),
                Map.entry("PVR", "Entertainment"),
                Map.entry("BookMyShow", "Entertainment"),
                Map.entry("Apollo", "Healthcare"),
                Map.entry("Pharmeasy", "Healthcare"),
                Map.entry("Airtel", "Utilities"),
                Map.entry("Jio", "Utilities"),
                Map.entry("Electricity Board", "Utilities")
        );

        defaults.forEach((vendor, category) ->
                repository.save(VendorCategoryMapping.builder()
                        .vendorName(vendor)
                        .category(category)
                        .build()));
    }
}
