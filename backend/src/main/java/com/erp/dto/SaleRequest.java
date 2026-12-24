package com.erp.dto;

import java.util.ArrayList;
import java.util.List;

public class SaleRequest {
    private Long customerId;
    private List<OrderItemRequest> items = new ArrayList<>();

    public Long getCustomerId() {
        return customerId;
    }

    public void setCustomerId(Long customerId) {
        this.customerId = customerId;
    }

    public List<OrderItemRequest> getItems() {
        return items;
    }

    public void setItems(List<OrderItemRequest> items) {
        this.items = items;
    }
}
