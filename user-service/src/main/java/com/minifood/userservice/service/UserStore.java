package com.minifood.userservice.service;

import com.minifood.userservice.model.User;
import com.minifood.userservice.payload.LoginRequest;
import com.minifood.userservice.payload.RegisterRequest;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@Service
public class UserStore {
    private final Map<Long, User> users = new ConcurrentHashMap<>();
    private final AtomicLong idGenerator = new AtomicLong(0);

    @PostConstruct
    public void seed() {
        register(defaultUser("Admin", "admin@mini.local", "123456", "ADMIN"));
        register(defaultUser("Dat User", "user@mini.local", "123456", "USER"));
    }

    private RegisterRequest defaultUser(String fullName, String email, String password, String role) {
        RegisterRequest request = new RegisterRequest();
        request.setFullName(fullName);
        request.setEmail(email);
        request.setPassword(password);
        request.setRole(role);
        return request;
    }

    public User register(RegisterRequest request) {
        boolean existed = users.values().stream().anyMatch(u -> u.getEmail().equalsIgnoreCase(request.getEmail()));
        if (existed) throw new RuntimeException("Email da ton tai");
        long id = idGenerator.incrementAndGet();
        User user = new User(id, request.getFullName(), request.getEmail(), request.getPassword(),
                request.getRole() == null || request.getRole().isBlank() ? "USER" : request.getRole());
        users.put(id, user);
        return user;
    }

    public User login(LoginRequest request) {
        return users.values().stream()
                .filter(u -> u.getEmail().equalsIgnoreCase(request.getEmail()) && u.getPassword().equals(request.getPassword()))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Sai email hoac password"));
    }

    public List<User> findAll() {
        return new ArrayList<>(users.values());
    }

    public User findById(Long id) {
        User user = users.get(id);
        if (user == null) throw new RuntimeException("Khong tim thay user");
        return user;
    }
}
