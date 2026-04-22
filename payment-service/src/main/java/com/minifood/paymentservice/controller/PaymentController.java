package com.minifood.paymentservice.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/payments")
@CrossOrigin(origins = "*")
public class PaymentController {

    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${order.service.url:http://localhost:8083}")
    private String orderServiceUrl;

    @PostMapping
    public Map<String, Object> pay(@RequestBody Map<String, Object> request) {
        Object orderIdObj = request.get("orderId");
        Object methodObj = request.get("method");

        if (orderIdObj == null) {
            throw new RuntimeException("Thiếu orderId");
        }

        Long orderId = Long.valueOf(String.valueOf(orderIdObj));
        String method = methodObj == null ? "COD" : String.valueOf(methodObj);

        Map<?, ?> order = restTemplate.getForObject(
                orderServiceUrl + "/orders/" + orderId + "?requesterId=1",
                Map.class
        );

        if (order == null) {
            throw new RuntimeException("Không tìm thấy đơn hàng");
        }

        Long userId = Long.valueOf(String.valueOf(order.get("userId")));

        ResponseEntity<Map> updatedResponse = restTemplate.exchange(
                orderServiceUrl + "/orders/" + orderId + "/status?requesterId=1&status=PAID",
                org.springframework.http.HttpMethod.PUT,
                null,
                Map.class
        );

        Map<String, Object> result = new HashMap<>();
        result.put("message", "Thanh toán thành công");
        result.put("orderId", orderId);
        result.put("method", method);
        result.put("notification", "User " + userId + " đã thanh toán đơn #" + orderId + " thành công");
        result.put("order", updatedResponse.getBody());

        System.out.println("[NOTIFICATION] User " + userId + " đã thanh toán đơn #" + orderId + " thành công");

        return result;
    }
}