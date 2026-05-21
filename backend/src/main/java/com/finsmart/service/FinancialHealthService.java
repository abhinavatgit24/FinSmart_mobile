package com.finsmart.service;

import com.finsmart.dto.response.BudgetUtilisationResponse;
import com.finsmart.dto.response.FinancialHealthResponse;
import com.finsmart.model.Transaction;
import com.finsmart.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FinancialHealthService {

    private final TransactionRepository transactionRepository;
    private final BudgetService         budgetService;

    // Weights (must sum to 1.0)
    private static final double W_SAVINGS    = 0.40;
    private static final double W_BUDGET     = 0.40;
    private static final double W_CONSISTENCY = 0.20;

    public FinancialHealthResponse compute(String userId) {

        // ── 1. Savings Ratio Score (40%) ─────────────────────────────────────
        // Use current month income vs expense
        LocalDate firstOfMonth = LocalDate.now().withDayOfMonth(1);
        LocalDate today        = LocalDate.now();

        List<Transaction> monthTxns = transactionRepository
                .findByUserIdAndDateBetweenOrderByDateDesc(userId, firstOfMonth, today);

        double monthIncome  = sum(monthTxns, "income");
        double monthExpense = sum(monthTxns, "expense");

        double savingsRatioPct = monthIncome > 0
                ? Math.max(0, ((monthIncome - monthExpense) / monthIncome) * 100.0)
                : 0.0;

        // Score: 0% savings → 0 pts, 30%+ savings → 100 pts (linear)
        double savingsRatioScore = Math.min(100.0, (savingsRatioPct / 30.0) * 100.0);

        // ── 2. Budget Adherence Score (40%) ──────────────────────────────────
        List<BudgetUtilisationResponse> utilisations = budgetService.getUtilisation(userId);

        double budgetAdherencePct;
        double budgetAdherenceScore;

        if (utilisations.isEmpty()) {
            // No budgets set — neutral score (50) with a note
            budgetAdherencePct   = 50.0;
            budgetAdherenceScore = 50.0;
        } else {
            long notExceeded = utilisations.stream()
                    .filter(u -> !"exceeded".equals(u.getAlertLevel()))
                    .count();
            budgetAdherencePct   = ((double) notExceeded / utilisations.size()) * 100.0;
            budgetAdherenceScore = budgetAdherencePct; // 1:1 mapping
        }

        // ── 3. Spending Consistency Score (20%) ──────────────────────────────
        // Look at last 6 months of expenses; low CV → high score
        LocalDate sixMonthsAgo = LocalDate.now().minusMonths(6).withDayOfMonth(1);
        List<Transaction> historyTxns = transactionRepository
                .findByUserIdAndDateBetweenOrderByDateDesc(userId, sixMonthsAgo, today);

        Map<String, Double> monthlyExpense = new LinkedHashMap<>();
        for (Transaction t : historyTxns) {
            if (!"expense".equalsIgnoreCase(t.getType()) || t.getDate() == null) continue;
            String key = t.getDate().getYear() + "-" + t.getDate().getMonthValue();
            monthlyExpense.merge(key, t.getAmount(), Double::sum);
        }

        double spendingConsistencyScore;
        double spendingConsistencyPct;

        if (monthlyExpense.size() < 2) {
            spendingConsistencyScore = 50.0; // not enough data
            spendingConsistencyPct   = 50.0;
        } else {
            double[] vals = monthlyExpense.values().stream().mapToDouble(Double::doubleValue).toArray();
            double mean   = Arrays.stream(vals).average().orElse(0);
            double stdDev = mean > 0
                    ? Math.sqrt(Arrays.stream(vals).map(v -> Math.pow(v - mean, 2)).average().orElse(0))
                    : 0;
            double cv = mean > 0 ? (stdDev / mean) * 100.0 : 0; // coefficient of variation %

            // CV 0% → score 100; CV 50%+ → score 0 (linear)
            spendingConsistencyScore = Math.max(0, 100.0 - (cv / 50.0) * 100.0);
            spendingConsistencyPct   = Math.max(0, 100.0 - cv); // simplified for display
        }

        // ── Composite score ───────────────────────────────────────────────────
        double raw = (savingsRatioScore   * W_SAVINGS)
                   + (budgetAdherenceScore * W_BUDGET)
                   + (spendingConsistencyScore * W_CONSISTENCY);

        int score = (int) Math.round(Math.min(100, Math.max(0, raw)));

        String band;
        if      (score >= 80) band = "Excellent";
        else if (score >= 60) band = "Good";
        else if (score >= 40) band = "Average";
        else                  band = "Poor";

        String insight = buildInsight(score, savingsRatioPct, budgetAdherencePct,
                                      spendingConsistencyScore, utilisations.isEmpty());

        return FinancialHealthResponse.builder()
                .score(score)
                .band(band)
                .savingsRatioScore(round2(savingsRatioScore))
                .budgetAdherenceScore(round2(budgetAdherenceScore))
                .spendingConsistencyScore(round2(spendingConsistencyScore))
                .savingsRatioPct(round2(savingsRatioPct))
                .budgetAdherencePct(round2(budgetAdherencePct))
                .spendingConsistencyPct(round2(spendingConsistencyPct))
                .insight(insight)
                .build();
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private double sum(List<Transaction> txns, String type) {
        return txns.stream()
                .filter(t -> type.equalsIgnoreCase(t.getType()))
                .mapToDouble(Transaction::getAmount)
                .sum();
    }

    private String buildInsight(int score, double savingsRatio, double budgetAdherence,
                                 double consistencyScore, boolean noBudgets) {
        if (score >= 80) return "Excellent financial health! You're saving well and spending consistently. Keep it up!";
        if (noBudgets)   return "Set category budgets to improve your score and track spending limits.";
        if (savingsRatio < 10) return "Boost your savings — aim for at least 20% of income saved each month.";
        if (budgetAdherence < 70) return "Several budgets were exceeded. Review your top spending categories.";
        if (consistencyScore < 50) return "Your spending varies a lot month-to-month. Try sticking to a monthly plan.";
        return "Good progress! Focus on keeping expenses below budget to push your score higher.";
    }

    private double round2(double v) { return Math.round(v * 100.0) / 100.0; }
}
