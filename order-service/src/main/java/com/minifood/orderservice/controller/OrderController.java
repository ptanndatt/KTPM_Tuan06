package com.minifood.orderservice.controller;

import com.minifood.orderservice.model.CreateOrderRequest;
import com.minifood.orderservice.model.FoodInfo;
import com.minifood.orderservice.model.Order;
import com.minifood.orderservice.model.OrderItem;
import com.minifood.orderservice.service.OrderStore;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/orders")
@CrossOrigin(origins = "*")
public class OrderController {

    private final OrderStore orderStore;
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${user.service.url:http://localhost:8081}")
    private String userServiceUrl;

    @Value("${food.service.url:http://localhost:8082}")
    private String foodServiceUrl;

    public OrderController(OrderStore orderStore) {
        this.orderStore = orderStore;
    }

    @PostMapping
    public Order create(@RequestBody CreateOrderRequest request) {
        Map<?, ?> user = getUserById(request.getUserId());
        if (user == null) {
            throw new RuntimeException("User không hợp lệ");
        }

        List<OrderItem> orderItems = new ArrayList<>();
        double total = 0;

        for (CreateOrderRequest.Item reqItem : request.getItems()) {
            FoodInfo food = restTemplate.getForObject(
                    foodServiceUrl + "/foods/" + reqItem.getFoodId(),
                    FoodInfo.class
            );

            if (food == null) {
                throw new RuntimeException("Không tìm thấy món ăn");
            }

            OrderItem item = new OrderItem();
            item.setFoodId(food.getId());
            item.setFoodName(food.getName());
            item.setPrice(food.getPrice());
            item.setQuantity(reqItem.getQuantity());

            orderItems.add(item);
            total += food.getPrice() * reqItem.getQuantity();
        }

        Order order = new Order();
        order.setUserId(request.getUserId());
        order.setCustomerName(String.valueOf(user.get("fullName")));
        order.setItems(orderItems);
        order.setTotalAmount(total);
        order.setPaymentMethod(request.getPaymentMethod());
        order.setStatus("CREATED");

        return orderStore.save(order);
    }

    @GetMapping
    public List<Order> getOrders(@RequestParam Long requesterId) {
        Map<?, ?> requester = getUserById(requesterId);
        if (requester == null) {
            throw new RuntimeException("Người dùng không hợp lệ");
        }

        String role = String.valueOf(requester.get("role"));
        if ("ADMIN".equals(role)) {
            return orderStore.findAll();
        }

        return orderStore.findByUserId(requesterId);
    }

    @GetMapping("/{id}")
    public Order getById(@PathVariable Long id, @RequestParam Long requesterId) {
        Map<?, ?> requester = getUserById(requesterId);
        if (requester == null) {
            throw new RuntimeException("Người dùng không hợp lệ");
        }

        Order order = orderStore.findById(id);
        String role = String.valueOf(requester.get("role"));

        if ("ADMIN".equals(role) || order.getUserId().equals(requesterId)) {
            return order;
        }

        throw new RuntimeException("Bạn không có quyền xem đơn hàng này");
    }

    @PutMapping("/{id}/status")
    public Order updateStatus(
            @PathVariable Long id,
            @RequestParam Long requesterId,
            @RequestParam String status
    ) {
        Map<?, ?> requester = getUserById(requesterId);
        if (requester == null) {
            throw new RuntimeException("Người dùng không hợp lệ");
        }

        String role = String.valueOf(requester.get("role"));
        if (!"ADMIN".equals(role)) {
            throw new RuntimeException("Chỉ ADMIN mới được cập nhật trạng thái đơn hàng");
        }

        return orderStore.updateStatus(id, status);
    }

    private Map<?, ?> getUserById(Long userId) {
        return restTemplate.getForObject(userServiceUrl + "/users/" + userId, Map.class);
    }
}