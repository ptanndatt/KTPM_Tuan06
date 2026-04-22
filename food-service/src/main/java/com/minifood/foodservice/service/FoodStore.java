package com.minifood.foodservice.service;

import com.minifood.foodservice.model.Food;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@Service
public class FoodStore {
    private final Map<Long, Food> foods = new ConcurrentHashMap<>();
    private final AtomicLong idGenerator = new AtomicLong(0);

    @PostConstruct
    public void seed() {
        save(new Food(null, "Cơm gà xối mỡ", "Cơm gà giòn, ăn kèm dưa chua", 45000, "/foods/com-ga.jpg"));
        save(new Food(null, "Phở bò", "Phở bì tái mềm, nước dùng đậm vị", 50000, "/foods/pho-bo.jpg"));
        save(new Food(null, "Búm bò", "Búm bò Huế cay nhẹ, nhiều topping", 48000, "/foods/bun-bo.jpg"));
        save(new Food(null, "Trà Đào", "Trà đào cam xả mát lạnh, ngọt nhẹ", 25000, "/foods/tra-dao.jpg"));
        save(new Food(null, "Cơm tấm sườn","Cơm tấm sườn nướng bì chả", 55000, "/foods/com-tam.jpg"));
        save(new Food(null, "Bún chả", "Bún chả nướng, ăn kèm rau sống", 52000, "/foods/bun-cha.jpg"));
        save(new Food(null, "Mì xào bò", "Mì xào bò rau củ đầy đủ", 49000, "/foods/mi-xao-bo.jpg"));
        save(new Food(null, "Gỏi cuốn tôm thịt", "Gỏi cuốn chấm mấm nêm", 35000, "/foods/goi-cuon.jpg"));
        save(new Food(null, "Cà phê sữa đá", "Cà phê sữa đá đậm đặc", 22000, "/foods/ca-phe-sua.jpg"));
        save(new Food(null, "Trà sữa chân trâu", "Trà sữa chân trâu ngọt vừa, nhiều trân châu", 30000, "/foods/tra-sua.jpg"));
    }

    public List<Food> findAll() {
        return new ArrayList<>(foods.values());
    }

    public Food findById(Long id) {
        Food food = foods.get(id);
        if (food == null) throw new RuntimeException("Khong tim thay mon an");
        return food;
    }

    public Food save(Food food) {
        if (food.getId() == null) {
            food.setId(idGenerator.incrementAndGet());
        }
        foods.put(food.getId(), food);
        return food;
    }

    public Food update(Long id, Food food) {
        Food existing = findById(id);
        existing.setName(food.getName());
        existing.setDescription(food.getDescription());
        existing.setPrice(food.getPrice());
        existing.setImageUrl(food.getImageUrl());
        return existing;
    }

    public void delete(Long id) {
        findById(id);
        foods.remove(id);
    }
}