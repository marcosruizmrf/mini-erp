package com.erp.controller;

import com.erp.dto.StockAdjustRequest;
import com.erp.model.Product;
import com.erp.repository.ProductRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/stock")
public class StockController {

    private final ProductRepository productRepository;

    public StockController(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @GetMapping
    public List<Product> list() {
        return productRepository.findAll();
    }

    @PostMapping("/adjust")
    public Product adjust(@RequestBody StockAdjustRequest request) {
        if (request.getProductId() == null || request.getQuantity() == null || request.getQuantity() == 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe produto e quantidade");
        }

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Produto não encontrado"));

        int nextStock = product.getStock() + request.getQuantity();
        if (nextStock < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Estoque não pode ficar negativo");
        }

        product.setStock(nextStock);
        return productRepository.save(product);
    }
}
