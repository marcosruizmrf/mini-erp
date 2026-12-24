package com.erp.dto;

import java.util.ArrayList;
import java.util.List;

public class PurchaseRequest {
    private Long supplierId;
    private List<OrderItemRequest> items = new ArrayList<>();

    public Long getSupplierId() {
        return supplierId;
    }

    public void setSupplierId(Long supplierId) {
        this.supplierId = supplierId;
    }

    public List<OrderItemRequest> getItems() {
        return items;
    }

    public void setItems(List<OrderItemRequest> items) {
        this.items = items;
    }
}
