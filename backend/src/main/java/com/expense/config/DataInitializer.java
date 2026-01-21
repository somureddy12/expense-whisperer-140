package com.expense.config;

import com.expense.entity.Expense;
import com.expense.entity.User;
import com.expense.repository.ExpenseRepository;
import com.expense.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Configuration
public class DataInitializer {

    @Bean
    @Profile("!test")
    public CommandLineRunner initData(UserRepository userRepository, ExpenseRepository expenseRepository) {
        return args -> {
            // Only initialize if no users exist
            if (userRepository.count() > 0) {
                System.out.println("Database already has users, skipping data initialization");
                return;
            }

            System.out.println("Initializing sample users and expenses...");

            // Create demo users
            User user1 = new User();
            user1.setName("admin");
            user1.setPassword("admin123");
            user1.setEmail("admin@expensewhisperer.com");
            user1.setJoinedDate(java.time.LocalDate.now().minusMonths(6).toString());
            user1 = userRepository.save(user1);

            User user2 = new User();
            user2.setName("alex");
            user2.setPassword("alex123");
            user2.setEmail("alex.johnson@example.com");
            user2.setJoinedDate(java.time.LocalDate.now().minusMonths(4).toString());
            user2 = userRepository.save(user2);

            User user3 = new User();
            user3.setName("demo");
            user3.setPassword("demo");
            user3.setEmail("demo@expensewhisperer.com");
            user3.setJoinedDate(java.time.LocalDate.now().minusMonths(2).toString());
            user3 = userRepository.save(user3);

            System.out.println("Created 3 demo users");

            // Add expenses for each user for the last 6 months
            addExpensesForUser(user1, expenseRepository, "Admin User");
            addExpensesForUser(user2, expenseRepository, "Alex Johnson");
            addExpensesForUser(user3, expenseRepository, "Demo User");

            System.out.println("Sample data initialization completed!");
        };
    }

    private void addExpensesForUser(User user, ExpenseRepository expenseRepository, String userName) {
        LocalDate today = LocalDate.now();
        
        // Generate expenses for the last 6 months
        for (int monthOffset = 0; monthOffset < 6; monthOffset++) {
            LocalDate targetMonth = today.minusMonths(monthOffset);
            int year = targetMonth.getYear();
            int month = targetMonth.getMonthValue();
            int daysInMonth = LocalDate.of(year, month, 1).lengthOfMonth();

            // Rent - 1st of each month
            expenseRepository.save(createExpense(user.getId(), 
                new BigDecimal("25000"), "Rent", 
                "Monthly apartment rent", "UPI", 
                LocalDate.of(year, month, 1)));

            // Electricity bill - 5th of each month
            expenseRepository.save(createExpense(user.getId(), 
                new BigDecimal("1800"), "Bills & Utilities", 
                "Monthly electricity bill", "UPI", 
                LocalDate.of(year, month, 5)));

            // Internet bill - 10th of each month
            expenseRepository.save(createExpense(user.getId(), 
                new BigDecimal("999"), "Bills & Utilities", 
                "Internet subscription", "Card", 
                LocalDate.of(year, month, 10)));

            // Phone bill - 15th of each month
            expenseRepository.save(createExpense(user.getId(), 
                new BigDecimal("599"), "Bills & Utilities", 
                "Mobile phone bill", "UPI", 
                LocalDate.of(year, month, 15)));

            // Netflix - 20th of each month
            expenseRepository.save(createExpense(user.getId(), 
                new BigDecimal("399"), "Entertainment", 
                "Netflix subscription", "UPI", 
                LocalDate.of(year, month, 20)));

            // Grocery shopping - 6 times per month
            int[] groceryDays = {3, 8, 12, 18, 23, 28};
            for (int day : groceryDays) {
                if (day <= daysInMonth) {
                    expenseRepository.save(createExpense(user.getId(), 
                        new BigDecimal("2500"), "Food & Dining", 
                        "Grocery shopping", "UPI", 
                        LocalDate.of(year, month, day)));
                }
            }

            // Restaurant dinner - 2 times per month
            if (7 <= daysInMonth) {
                expenseRepository.save(createExpense(user.getId(), 
                    new BigDecimal("1500"), "Food & Dining", 
                    "Weekend dinner date", "Card", 
                    LocalDate.of(year, month, Math.min(7, daysInMonth))));
            }
            if (21 <= daysInMonth) {
                expenseRepository.save(createExpense(user.getId(), 
                    new BigDecimal("2000"), "Food & Dining", 
                    "Family dinner outing", "Card", 
                    LocalDate.of(year, month, Math.min(21, daysInMonth))));
            }

            // Office lunch - 12 times per month
            int[] lunchDays = {2, 4, 6, 9, 11, 13, 16, 18, 20, 23, 25, 27};
            for (int day : lunchDays) {
                if (day <= daysInMonth) {
                    expenseRepository.save(createExpense(user.getId(), 
                        new BigDecimal("250"), "Food & Dining", 
                        "Office lunch", "UPI", 
                        LocalDate.of(year, month, day)));
                }
            }

            // Weekly commute - 4 times per month
            int[] travelDays = {6, 13, 20, 27};
            for (int day : travelDays) {
                if (day <= daysInMonth) {
                    expenseRepository.save(createExpense(user.getId(), 
                        new BigDecimal("450"), "Travel", 
                        "Weekly commute", "UPI", 
                        LocalDate.of(year, month, day)));
                }
            }

            // Shopping - 2 times per month
            if (14 <= daysInMonth) {
                expenseRepository.save(createExpense(user.getId(), 
                    new BigDecimal("3500"), "Shopping", 
                    "Clothing shopping", "Card", 
                    LocalDate.of(year, month, Math.min(14, daysInMonth))));
            }
            if (25 <= daysInMonth) {
                expenseRepository.save(createExpense(user.getId(), 
                    new BigDecimal("2000"), "Shopping", 
                    "Household items", "UPI", 
                    LocalDate.of(year, month, Math.min(25, daysInMonth))));
            }

            // Healthcare - once per month
            if (22 <= daysInMonth) {
                expenseRepository.save(createExpense(user.getId(), 
                    new BigDecimal("500"), "Healthcare", 
                    "Pharmacy medicines", "Card", 
                    LocalDate.of(year, month, Math.min(22, daysInMonth))));
            }

            // Personal care - once per month
            if (16 <= daysInMonth) {
                expenseRepository.save(createExpense(user.getId(), 
                    new BigDecimal("800"), "Personal Care", 
                    "Salon visit", "UPI", 
                    LocalDate.of(year, month, Math.min(16, daysInMonth))));
            }

            // Education - once per month
            if (19 <= daysInMonth) {
                expenseRepository.save(createExpense(user.getId(), 
                    new BigDecimal("1500"), "Education", 
                    "Online course", "Card", 
                    LocalDate.of(year, month, Math.min(19, daysInMonth))));
            }

            // Entertainment - once per month
            if (26 <= daysInMonth) {
                expenseRepository.save(createExpense(user.getId(), 
                    new BigDecimal("600"), "Entertainment", 
                    "Movie tickets", "UPI", 
                    LocalDate.of(year, month, Math.min(26, daysInMonth))));
            }
        }

        System.out.println("Added 6 months of expenses for user: " + userName);
    }

    private Expense createExpense(Long userId, BigDecimal amount, String category, 
                                  String description, String paymentMethod, LocalDate date) {
        Expense expense = new Expense();
        expense.setUserId(userId);
        expense.setAmount(amount);
        expense.setCategory(category);
        expense.setDescription(description);
        expense.setPaymentMethod(paymentMethod);
        expense.setExpenseDate(date);
        expense.setCreatedAt(LocalDateTime.now());
        expense.setUpdatedAt(LocalDateTime.now());
        return expense;
    }
}

