package com.expensetracker.controller;

import com.expensetracker.model.VendorCategoryMapping;
import com.expensetracker.repository.VendorCategoryMappingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/vendor-mappings")
@RequiredArgsConstructor
public class VendorMappingController {

    private final VendorCategoryMappingRepository repository;

    @GetMapping
    public ResponseEntity<List<VendorCategoryMapping>> getAll() {
        return ResponseEntity.ok(repository.findAll());
    }

    @PostMapping
    public ResponseEntity<VendorCategoryMapping> create(@RequestBody VendorCategoryMapping mapping) {
        mapping.setVendorName(mapping.getVendorName().trim());
        mapping.setCategory(mapping.getCategory().trim());
        return ResponseEntity.ok(repository.save(mapping));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        repository.deleteById(id);
        return ResponseEntity.ok().build();
    }
}
