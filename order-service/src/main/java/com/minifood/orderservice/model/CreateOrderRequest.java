package com.minifood.orderservice.model;

import java.util.ArrayList;
import java.util.List;

public class CreateOrderRequest {
    private Long userId;
    private String paymentMethod;
    private List<Item> items = new ArrayList<>();

    public CreateOrderRequest() {
    }

    public CreateOrderRequest(Long userId, String paymentMethod, List<Item> items) {
        this.userId = userId;
        this.paymentMethod = paymentMethod;
        this.items = items;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public List<Item> getItems() {
        return items;
    }

    public void setItems(List<Item> items) {
        this.items = items;
    }

    public static class Item {
        private Long foodId;
        private int quantity;

        public Item() {
        }

        public Item(Long foodId, int quantity) {
            this.foodId = foodId;
            this.quantity = quantity;
        }

        public Long getFoodId() {
            return foodId;
        }

        public void setFoodId(Long foodId) {
            this.foodId = foodId;
        }

        public int getQuantity() {
            return quantity;
        }

        public void setQuantity(int quantity) {
            this.quantity = quantity;
        }
    }
}