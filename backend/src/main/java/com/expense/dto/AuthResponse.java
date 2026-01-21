package com.expense.dto;

public class AuthResponse {
    private String message;
    private Long userId;
    private String name;
    private boolean success;
    
    public AuthResponse() {}
    
    public AuthResponse(String message, Long userId, String name, boolean success) {
        this.message = message;
        this.userId = userId;
        this.name = name;
        this.success = success;
    }
    
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    
    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }
}

