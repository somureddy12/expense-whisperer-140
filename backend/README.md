# Expense Whisperer Backend

Spring Boot backend with MySQL database and simple name/password authentication.

## Setup

### Prerequisites
- Java 17+
- Maven
- MySQL (phpMyAdmin/XAMPP)

### Database Setup
1. Open phpMyAdmin (http://localhost/phpmyadmin)
2. Create a new database named `expense_whisperer`
3. The tables will be automatically created by Hibernate

### Configure Database
Edit `src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/expense_whisperer?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=your_password
```

### Run the Backend
```bash
cd backend
mvn spring-boot:run
```

The server will start on http://localhost:8081

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login with name and password
- `POST /api/auth/register` - Register new user

### Expenses
- `GET /api/expenses/user/{userId}` - Get all expenses for a user
- `POST /api/expenses` - Add new expense
- `PUT /api/expenses/{id}` - Update expense
- `DELETE /api/expenses/{id}` - Delete expense

## Example Requests

### Login
```json
POST /api/auth/login
{
    "name": "testuser",
    "password": "testpass"
}
```

### Add Expense
```json
POST /api/expenses
{
    "userId": 1,
    "amount": 50.00,
    "category": "Food",
    "description": "Lunch",
    "paymentMethod": "Cash",
    "expenseDate": "2024-01-15"
}
```

