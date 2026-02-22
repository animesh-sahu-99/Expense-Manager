package com.expensetracker.repository;

import com.expensetracker.model.VendorCategoryMapping;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface VendorCategoryMappingRepository extends JpaRepository<VendorCategoryMapping, Long> {

    Optional<VendorCategoryMapping> findByVendorNameIgnoreCase(String vendorName);
}
