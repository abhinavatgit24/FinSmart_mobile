package com.finsmart.dto.response;

import lombok.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class FinancialHealthResponse {

    private Integer score;              // 0–100
    private String  band;               // "Poor" | "Average" | "Good" | "Excellent"

    // Component scores (each 0–100 before weighting)
    private Double savingsRatioScore;       // weight 40%
    private Double budgetAdherenceScore;    // weight 40%
    private Double spendingConsistencyScore;// weight 20%

    // Raw inputs (for frontend breakdown display)
    private Double savingsRatioPct;         // (income - expense) / income * 100
    private Double budgetAdherencePct;      // % of budgets not exceeded this month
    private Double spendingConsistencyPct;  // CV-based score
    private String insight;                 // short plain-English tip
}
