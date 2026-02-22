package com.expensetracker.dto;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExpenseResponse {

    private Long id;
    private LocalDate date;
    private BigDecimal amount;
    private String vendorName;
    private String description;
    private String category;
    private boolean anomaly;
    private LocalDateTime createdAt;
}
