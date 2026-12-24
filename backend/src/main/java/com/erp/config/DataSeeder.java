package com.erp.config;

import com.erp.model.Customer;
import com.erp.model.Product;
import com.erp.model.Supplier;
import com.erp.model.User;
import com.erp.repository.CustomerRepository;
import com.erp.repository.ProductRepository;
import com.erp.repository.SupplierRepository;
import com.erp.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seed(
            UserRepository userRepository,
            CustomerRepository customerRepository,
            SupplierRepository supplierRepository,
            ProductRepository productRepository,
            PasswordEncoder passwordEncoder
    ) {
        return args -> {
            if (userRepository.count() == 0) {
                userRepository.save(new User("admin", passwordEncoder.encode("admin123")));
            }

            if (customerRepository.count() == 0) {
                customerRepository.save(customer("Ana Souza", "ana@email.com", "11999990001", "111.111.111-11"));
                customerRepository.save(customer("Bruno Lima", "bruno@email.com", "11999990002", "222.222.222-22"));
            }

            if (supplierRepository.count() == 0) {
                supplierRepository.save(supplier("Distribuidora Norte", "norte@email.com", "1133330001", "11.111.111/0001-11"));
                supplierRepository.save(supplier("Atacado Sul", "sul@email.com", "1133330002", "22.222.222/0001-22"));
            }

            if (productRepository.count() == 0) {
                productRepository.save(product("Caderno", "CAD-001", "18.90", "9.50", 20));
                productRepository.save(product("Caneta", "CAN-001", "3.50", "1.20", 8));
                productRepository.save(product("Mochila", "MOC-001", "129.90", "70.00", 3));
            }
        };
    }

    private Customer customer(String name, String email, String phone, String document) {
        Customer customer = new Customer();
        customer.setName(name);
        customer.setEmail(email);
        customer.setPhone(phone);
        customer.setDocument(document);
        return customer;
    }

    private Supplier supplier(String name, String email, String phone, String document) {
        Supplier supplier = new Supplier();
        supplier.setName(name);
        supplier.setEmail(email);
        supplier.setPhone(phone);
        supplier.setDocument(document);
        return supplier;
    }

    private Product product(String name, String sku, String price, String cost, int stock) {
        Product product = new Product();
        product.setName(name);
        product.setSku(sku);
        product.setPrice(new BigDecimal(price));
        product.setCost(new BigDecimal(cost));
        product.setStock(stock);
        return product;
    }
}
