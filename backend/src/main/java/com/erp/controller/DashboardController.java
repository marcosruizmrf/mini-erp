package com.erp.controller;

import com.erp.model.FinancialEntry;
import com.erp.repository.CustomerRepository;
import com.erp.repository.FinancialEntryRepository;
import com.erp.repository.ProductRepository;
import com.erp.repository.PurchaseRepository;
import com.erp.repository.SaleRepository;
import com.erp.repository.SupplierRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final CustomerRepository customerRepository;
    private final SupplierRepository supplierRepository;
    private final ProductRepository productRepository;
    private final SaleRepository saleRepository;
    private final PurchaseRepository purchaseRepository;
    private final FinancialEntryRepository financialEntryRepository;

    public DashboardController(
            CustomerRepository customerRepository,
            SupplierRepository supplierRepository,
            ProductRepository productRepository,
            SaleRepository saleRepository,
            PurchaseRepository purchaseRepository,
            FinancialEntryRepository financialEntryRepository
    ) {
        this.customerRepository = customerRepository;
        this.supplierRepository = supplierRepository;
        this.productRepository = productRepository;
        this.saleRepository = saleRepository;
        this.purchaseRepository = purchaseRepository;
        this.financialEntryRepository = financialEntryRepository;
    }

    @GetMapping
    public Map<String, Object> summary() {
        long lowStock = productRepository.findAll().stream()
                .filter(product -> product.getStock() != null && product.getStock() < 5)
                .count();

        BigDecimal openReceivable = sumOpen("RECEIVABLE");
        BigDecimal openPayable = sumOpen("PAYABLE");

        return Map.of(
                "customers", customerRepository.count(),
                "suppliers", supplierRepository.count(),
                "products", productRepository.count(),
                "sales", saleRepository.count(),
                "purchases", purchaseRepository.count(),
                "lowStock", lowStock,
                "openReceivable", openReceivable,
                "openPayable", openPayable
        );
    }

    private BigDecimal sumOpen(String type) {
        return financialEntryRepository.findAll().stream()
                .filter(entry -> type.equals(entry.getType()) && "OPEN".equals(entry.getStatus()))
                .map(FinancialEntry::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
