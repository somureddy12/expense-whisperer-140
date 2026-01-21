package com.expense.service;

import com.expense.dto.ExpenseDTO;
import com.expense.entity.Expense;
import com.expense.repository.ExpenseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ExpenseService {
    
    @Autowired
    private ExpenseRepository expenseRepository;
    
    public List<ExpenseDTO> getExpensesByUserId(Long userId) {
        List<Expense> expenses = expenseRepository.findByUserIdOrderByExpenseDateDesc(userId);
        return expenses.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    public ExpenseDTO addExpense(ExpenseDTO expenseDTO) {
        Expense expense = convertToEntity(expenseDTO);
        expense.setCreatedAt(LocalDateTime.now());
        expense.setUpdatedAt(LocalDateTime.now());
        Expense savedExpense = expenseRepository.save(expense);
        return convertToDTO(savedExpense);
    }
    
    public ExpenseDTO updateExpense(Long id, ExpenseDTO expenseDTO) {
        Expense expense = expenseRepository.findById(id).orElseThrow();
        expense.setAmount(expenseDTO.getAmount());
        expense.setCategory(expenseDTO.getCategory());
        expense.setDescription(expenseDTO.getDescription());
        expense.setPaymentMethod(expenseDTO.getPaymentMethod());
        expense.setExpenseDate(expenseDTO.getExpenseDate());
        expense.setUpdatedAt(LocalDateTime.now());
        Expense savedExpense = expenseRepository.save(expense);
        return convertToDTO(savedExpense);
    }
    
    public void deleteExpense(Long id) {
        expenseRepository.deleteById(id);
    }
    
    private ExpenseDTO convertToDTO(Expense expense) {
        ExpenseDTO dto = new ExpenseDTO();
        dto.setId(expense.getId());
        dto.setUserId(expense.getUserId());
        dto.setAmount(expense.getAmount());
        dto.setCategory(expense.getCategory());
        dto.setDescription(expense.getDescription());
        dto.setPaymentMethod(expense.getPaymentMethod());
        dto.setExpenseDate(expense.getExpenseDate());
        return dto;
    }
    
    private Expense convertToEntity(ExpenseDTO dto) {
        Expense expense = new Expense();
        expense.setUserId(dto.getUserId());
        expense.setAmount(dto.getAmount());
        expense.setCategory(dto.getCategory());
        expense.setDescription(dto.getDescription());
        expense.setPaymentMethod(dto.getPaymentMethod());
        expense.setExpenseDate(dto.getExpenseDate());
        return expense;
    }
}

