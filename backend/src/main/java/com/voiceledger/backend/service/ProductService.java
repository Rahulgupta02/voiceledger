package com.voiceledger.backend.service;

import com.voiceledger.backend.entity.Product;
import com.voiceledger.backend.repository.ProductRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Transactional
    public Product updatePrice(Long productId, BigDecimal newPrice) {
        Product product = productRepository.findById(productId)
            .orElseThrow(() ->
                new EntityNotFoundException("Product not found: " + productId)
            );

        product.setPricePerKg(newPrice);

        return productRepository.save(product);
    }
}