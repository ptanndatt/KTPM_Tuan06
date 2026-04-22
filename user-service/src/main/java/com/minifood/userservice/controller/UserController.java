package com.minifood.userservice.controller;

import com.minifood.userservice.model.LoginRequest;
import com.minifood.userservice.model.User;
import com.minifood.userservice.service.UserStore;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping
@CrossOrigin(origins = "*")
public class UserController {

    private final UserStore userStore;

    public UserController(UserStore userStore) {
        this.userStore = userStore;
    }

    @PostMapping("/register")
    public User register(@RequestBody User user) {
        return userStore.register(user);
    }

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody LoginRequest request) {
        User user = userStore.login(request.getEmail(), request.getPassword());
        Map<String, Object> res = new HashMap<>();
        res.put("message", "Login thành công");
        res.put("user", user);
        return res;
    }

    @GetMapping("/users")
    public List<User> getUsers() {
        return userStore.findAll();
    }

    @GetMapping("/users/{id}")
    public User getUserById(@PathVariable Long id) {
        return userStore.findById(id);
    }
}