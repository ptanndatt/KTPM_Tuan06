package com.minifood.foodservice.controller;

import com.minifood.foodservice.model.Food;
import com.minifood.foodservice.service.FoodStore;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/foods")
@CrossOrigin(origins = "*")
public class FoodController {

    private final FoodStore foodStore;
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${user.service.url:http://localhost:8081}")
    private String userServiceUrl;

    public FoodController(FoodStore foodStore) {
        this.foodStore = foodStore;
    }

    @GetMapping
    public List<Food> getAll() {
        return foodStore.findAll();
    }

    @GetMapping("/{id}")
    public Food getById(@PathVariable Long id) {
        return foodStore.findById(id);
    }

    @PostMapping
    public Food create(@RequestParam Long adminId, @RequestBody Food food) {
        validateAdmin(adminId);
        return foodStore.save(food);
    }

    @PutMapping("/{id}")
    public Food update(@PathVariable Long id, @RequestParam Long adminId, @RequestBody Food food) {
        validateAdmin(adminId);
        return foodStore.update(id, food);
    }

    @DeleteMapping("/{id}")
    public String delete(@PathVariable Long id, @RequestParam Long adminId) {
        validateAdmin(adminId);
        foodStore.delete(id);
        return "Xóa món thành công";
    }

    private void validateAdmin(Long adminId) {
        String url = userServiceUrl + "/users/" + adminId;
        Map<?, ?> user = restTemplate.getForObject(url, Map.class);
        if (user == null || !"ADMIN".equals(String.valueOf(user.get("role")))) {
            throw new RuntimeException("Chỉ ADMIN mới được thêm/sửa/xóa món ăn");
        }
    }
}