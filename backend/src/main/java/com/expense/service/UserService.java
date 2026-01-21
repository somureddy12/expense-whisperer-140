package com.expense.service;

import com.expense.dto.AuthRequest;
import com.expense.dto.AuthResponse;
import com.expense.dto.ExpenseDTO;
import com.expense.entity.Expense;
import com.expense.entity.User;
import com.expense.repository.ExpenseRepository;
import com.expense.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class UserService {
    
    @Autowired
    private UserRepository userRepository;
    
    public AuthResponse authenticate(AuthRequest request) {
        Optional<User> userOpt = userRepository.findByNameAndPassword(request.getName(), request.getPassword());
        
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            return new AuthResponse("Login successful", user.getId(), user.getName(), true);
        } else {
            return new AuthResponse("Invalid name or password", null, null, false);
        }
    }
    
    public AuthResponse register(AuthRequest request) {
        if (userRepository.existsByName(request.getName())) {
            return new AuthResponse("Username already exists", null, null, false);
        }
        
        User user = new User();
        user.setName(request.getName());
        user.setPassword(request.getPassword());
        user.setEmail(request.getName() + "@example.com");
        user.setJoinedDate(java.time.LocalDate.now().toString());
        
        User savedUser = userRepository.save(user);
        return new AuthResponse("Registration successful", savedUser.getId(), savedUser.getName(), true);
    }
    
    public Optional<User> getUserById(Long id) {
        return userRepository.findById(id);
    }
}

