package com.expensetracker.service;

import com.expensetracker.dto.*;
import com.expensetracker.model.Expense;
import com.expensetracker.model.VendorCategoryMapping;
import com.expensetracker.repository.ExpenseRepository;
import com.expensetracker.repository.VendorCategoryMappingRepository;
import com.opencsv.CSVReader;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final VendorCategoryMappingRepository vendorMappingRepository;

    /**
     * Add a single expense. Auto-assigns category and checks for anomaly.
     */
    public ExpenseResponse addExpense(ExpenseRequest request) {
        String category = resolveCategory(request.getVendorName());
        boolean isAnomaly = checkAnomaly(request.getAmount(), category);

        Expense expense = Expense.builder()
                .date(request.getDate())
                .amount(request.getAmount())
                .vendorName(request.getVendorName().trim())
                .description(request.getDescription())
                .category(category)
                .anomaly(isAnomaly)
                .build();

        Expense saved = expenseRepository.save(expense);
        return mapToResponse(saved);
    }

    /**
     * Upload and parse a CSV file. Expected columns: Date, Amount, VendorName, Description.
     */
    public List<ExpenseResponse> uploadCsv(MultipartFile file) {
        List<ExpenseResponse> results = new ArrayList<>();

        try (CSVReader reader = new CSVReader(new InputStreamReader(file.getInputStream()))) {
            List<String[]> rows = reader.readAll();

            // Skip header row
            for (int i = 1; i < rows.size(); i++) {
                String[] row = rows.get(i);
                if (row.length < 3) continue; // skip malformed rows

                try {
                    ExpenseRequest request = new ExpenseRequest();
                    request.setDate(LocalDate.parse(row[0].trim()));
                    request.setAmount(new BigDecimal(row[1].trim()));
                    request.setVendorName(row[2].trim());
                    request.setDescription(row.length > 3 ? row[3].trim() : "");

                    results.add(addExpense(request));
                } catch (Exception e) {
                    // Skip invalid rows, continue processing
                }
            }
        } catch (Exception e) {
            throw new RuntimeException("Failed to parse CSV file: " + e.getMessage(), e);
        }

        return results;
    }

    /**
     * Get all expenses, ordered by date descending.
     */
    public List<ExpenseResponse> getAllExpenses() {
        return expenseRepository.findAll().stream()
                .sorted(Comparator.comparing(Expense::getDate).reversed()
                        .thenComparing(Comparator.comparing(Expense::getCreatedAt).reversed()))
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get all anomaly-flagged expenses.
     */
    public List<ExpenseResponse> getAnomalies() {
        return expenseRepository.findByAnomalyTrue().stream()
                .sorted(Comparator.comparing(Expense::getDate).reversed())
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Build dashboard summary for a given month/year.
     */
    public DashboardResponse getDashboard(int month, int year) {
        // Monthly totals by category
        List<Object[]> monthlyRaw = expenseRepository.findMonthlyTotalsByCategory(month, year);
        Map<String, BigDecimal> monthlyTotals = new LinkedHashMap<>();
        for (Object[] row : monthlyRaw) {
            monthlyTotals.put((String) row[0], (BigDecimal) row[1]);
        }

        // Top 5 vendors
        List<Object[]> vendorsRaw = expenseRepository.findTop5VendorsBySpend();
        List<DashboardResponse.VendorSpend> topVendors = vendorsRaw.stream()
                .map(row -> DashboardResponse.VendorSpend.builder()
                        .vendorName((String) row[0])
                        .totalSpend((BigDecimal) row[1])
                        .build())
                .collect(Collectors.toList());

        // Anomalies
        List<ExpenseResponse> anomalies = getAnomalies();

        return DashboardResponse.builder()
                .monthlyTotalsByCategory(monthlyTotals)
                .topVendors(topVendors)
                .anomalyCount(anomalies.size())
                .anomalies(anomalies)
                .build();
    }

    /**
     * Look up vendor→category mapping. Falls back to "Uncategorized".
     */
    private String resolveCategory(String vendorName) {
        return vendorMappingRepository.findByVendorNameIgnoreCase(vendorName.trim())
                .map(VendorCategoryMapping::getCategory)
                .orElse("Uncategorized");
    }

    /**
     * Anomaly detection: flag if amount > 3× the category's average.
     * Only triggers if there are existing expenses in the category.
     */
    private boolean checkAnomaly(BigDecimal amount, String category) {
        BigDecimal avg = expenseRepository.findAverageAmountByCategory(category);
        if (avg == null || avg.compareTo(BigDecimal.ZERO) == 0) {
            return false; // No prior data to compare against
        }
        BigDecimal threshold = avg.multiply(BigDecimal.valueOf(3));
        return amount.compareTo(threshold) > 0;
    }

    private ExpenseResponse mapToResponse(Expense expense) {
        return ExpenseResponse.builder()
                .id(expense.getId())
                .date(expense.getDate())
                .amount(expense.getAmount())
                .vendorName(expense.getVendorName())
                .description(expense.getDescription())
                .category(expense.getCategory())
                .anomaly(expense.isAnomaly())
                .createdAt(expense.getCreatedAt())
                .build();
    }
}
