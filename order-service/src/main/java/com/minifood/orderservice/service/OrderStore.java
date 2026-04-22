package com.minifood.orderservice.service;

import com.minifood.orderservice.model.Order;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import java.util.stream.Collectors;

@Service
public class OrderStore {
    private final Map<Long, Order> orders = new ConcurrentHashMap<>();
    private final AtomicLong idGenerator = new AtomicLong(0);

    public List<Order> findAll() {
        return new ArrayList<>(orders.values());
    }

    public List<Order> findByUserId(Long userId) {
        return orders.values()
                .stream()
                .filter(order -> order.getUserId().equals(userId))
                .collect(Collectors.toList());
    }

    public Order findById(Long id) {
        Order order = orders.get(id);
        if (order == null) {
            throw new RuntimeException("Không tìm thấy order");
        }
        return order;
    }

    public Order save(Order order) {
        order.setId(idGenerator.incrementAndGet());
        orders.put(order.getId(), order);
        return order;
    }

    public Order updateStatus(Long id, String status) {
        Order order = findById(id);
        order.setStatus(status);
        return order;
    }
}