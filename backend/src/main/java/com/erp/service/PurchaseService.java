package com.erp.service;

import com.erp.dto.OrderItemRequest;
import com.erp.dto.PurchaseRequest;
import com.erp.model.FinancialEntry;
import com.erp.model.Product;
import com.erp.model.Purchase;
import com.erp.model.PurchaseItem;
import com.erp.model.Supplier;
import com.erp.repository.FinancialEntryRepository;
import com.erp.repository.ProductRepository;
import com.erp.repository.PurchaseRepository;
import com.erp.repository.SupplierRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class PurchaseService {

    private final PurchaseRepository purchaseRepository;
    private final SupplierRepository supplierRepository;
    private final ProductRepository productRepository;
    private final FinancialEntryRepository financialEntryRepository;

    public PurchaseService(
            PurchaseRepository purchaseRepository,
            SupplierRepository supplierRepository,
            ProductRepository productRepository,
            FinancialEntryRepository financialEntryRepository
    ) {
        this.purchaseRepository = purchaseRepository;
        this.supplierRepository = supplierRepository;
        this.productRepository = productRepository;
        this.financialEntryRepository = financialEntryRepository;
    }

    public List<Purchase> list() {
        return purchaseRepository.findAllWithItems();
    }

    @Transactional
    public Purchase create(PurchaseRequest request) {
        if (request.getSupplierId() == null || request.getItems() == null || request.getItems().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Fornecedor e itens são obrigatórios");
        }

        Supplier supplier = supplierRepository.findById(request.getSupplierId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Fornecedor não encontrado"));

        Purchase purchase = new Purchase();
        purchase.setSupplier(supplier);
        purchase.setCreatedAt(LocalDateTime.now());
        purchase.setStatus("CONFIRMED");

        BigDecimal total = BigDecimal.ZERO;
        for (OrderItemRequest itemRequest : request.getItems()) {
            if (itemRequest.getProductId() == null || itemRequest.getQuantity() == null || itemRequest.getQuantity() <= 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Item de compra inválido");
            }

            Product product = productRepository.findById(itemRequest.getProductId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Produto não encontrado"));

            product.setStock(product.getStock() + itemRequest.getQuantity());
            productRepository.save(product);

            PurchaseItem item = new PurchaseItem();
            item.setPurchase(purchase);
            item.setProduct(product);
            item.setQuantity(itemRequest.getQuantity());
            item.setUnitCost(product.getCost());
            purchase.getItems().add(item);

            total = total.add(product.getCost().multiply(BigDecimal.valueOf(itemRequest.getQuantity())));
        }

        purchase.setTotal(total);
        Purchase saved = purchaseRepository.save(purchase);

        FinancialEntry entry = new FinancialEntry();
        entry.setType("PAYABLE");
        entry.setDescription("Compra #" + saved.getId() + " - " + supplier.getName());
        entry.setAmount(total);
        entry.setDueDate(LocalDate.now().plusDays(15));
        entry.setStatus("OPEN");
        entry.setReferenceId(saved.getId());
        financialEntryRepository.save(entry);

        return purchaseRepository.findByIdWithItems(saved.getId()).orElse(saved);
    }
}
