package com.expensetracker.dto;

import lombok.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardResponse {

    private Map<String, BigDecimal> monthlyTotalsByCategory;
    private List<VendorSpend> topVendors;
    private long anomalyCount;
    private List<ExpenseResponse> anomalies;

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class VendorSpend {
        private String vendorName;
        private BigDecimal totalSpend;
    }
}
