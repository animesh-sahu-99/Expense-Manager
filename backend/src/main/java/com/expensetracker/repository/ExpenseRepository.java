package com.expensetracker.repository;

import com.expensetracker.model.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    List<Expense> findByAnomalyTrue();

    @Query("SELECT AVG(e.amount) FROM Expense e WHERE e.category = :category")
    BigDecimal findAverageAmountByCategory(String category);

    @Query("SELECT e.category, SUM(e.amount) FROM Expense e " +
           "WHERE EXTRACT(MONTH FROM e.date) = :month AND EXTRACT(YEAR FROM e.date) = :year " +
           "GROUP BY e.category ORDER BY SUM(e.amount) DESC")
    List<Object[]> findMonthlyTotalsByCategory(int month, int year);

    @Query("SELECT e.vendorName, SUM(e.amount) FROM Expense e " +
           "GROUP BY e.vendorName ORDER BY SUM(e.amount) DESC LIMIT 5")
    List<Object[]> findTop5VendorsBySpend();

    @Query("SELECT DISTINCT EXTRACT(YEAR FROM e.date) FROM Expense e ORDER BY 1 DESC")
    List<Integer> findDistinctYears();
}
