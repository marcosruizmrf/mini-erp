package com.erp.service;

import com.erp.dto.OrderItemRequest;
import com.erp.dto.SaleRequest;
import com.erp.model.Customer;
import com.erp.model.FinancialEntry;
import com.erp.model.Product;
import com.erp.model.Sale;
import com.erp.model.SaleItem;
import com.erp.repository.CustomerRepository;
import com.erp.repository.FinancialEntryRepository;
import com.erp.repository.ProductRepository;
import com.erp.repository.SaleRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class SaleService {

    private final SaleRepository saleRepository;
    private final CustomerRepository customerRepository;
    private final ProductRepository productRepository;
    private final FinancialEntryRepository financialEntryRepository;

    public SaleService(
            SaleRepository saleRepository,
            CustomerRepository customerRepository,
            ProductRepository productRepository,
            FinancialEntryRepository financialEntryRepository
    ) {
        this.saleRepository = saleRepository;
        this.customerRepository = customerRepository;
        this.productRepository = productRepository;
        this.financialEntryRepository = financialEntryRepository;
    }

    public List<Sale> list() {
        return saleRepository.findAllWithItems();
    }

    @Transactional
    public Sale create(SaleRequest request) {
        if (request.getCustomerId() == null || request.getItems() == null || request.getItems().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cliente e itens são obrigatórios");
        }

        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cliente não encontrado"));

        Sale sale = new Sale();
        sale.setCustomer(customer);
        sale.setCreatedAt(LocalDateTime.now());
        sale.setStatus("CONFIRMED");

        BigDecimal total = BigDecimal.ZERO;
        for (OrderItemRequest itemRequest : request.getItems()) {
            if (itemRequest.getProductId() == null || itemRequest.getQuantity() == null || itemRequest.getQuantity() <= 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Item de venda inválido");
            }

            Product product = productRepository.findById(itemRequest.getProductId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Produto não encontrado"));

            if (product.getStock() < itemRequest.getQuantity()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Estoque insuficiente para " + product.getName());
            }

            product.setStock(product.getStock() - itemRequest.getQuantity());
            productRepository.save(product);

            SaleItem item = new SaleItem();
            item.setSale(sale);
            item.setProduct(product);
            item.setQuantity(itemRequest.getQuantity());
            item.setUnitPrice(product.getPrice());
            sale.getItems().add(item);

            total = total.add(product.getPrice().multiply(BigDecimal.valueOf(itemRequest.getQuantity())));
        }

        sale.setTotal(total);
        Sale saved = saleRepository.save(sale);

        FinancialEntry entry = new FinancialEntry();
        entry.setType("RECEIVABLE");
        entry.setDescription("Venda #" + saved.getId() + " - " + customer.getName());
        entry.setAmount(total);
        entry.setDueDate(LocalDate.now().plusDays(7));
        entry.setStatus("OPEN");
        entry.setReferenceId(saved.getId());
        financialEntryRepository.save(entry);

        return saleRepository.findByIdWithItems(saved.getId()).orElse(saved);
    }
}
