package com.voiceledger.backend.controller;

import com.voiceledger.backend.dto.ProductPriceUpdateRequest;
import com.voiceledger.backend.entity.Product;
import com.voiceledger.backend.repository.ProductRepository;
import com.voiceledger.backend.service.ProductService;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "http://localhost:5173")
public class ProductController {

    private final ProductRepository repository;
    private final ProductService productService;

    public ProductController(ProductRepository repository, ProductService productService) {
        this.repository = repository;
        this.productService=productService;
    }

    @GetMapping
    public List<Product> getProducts() {
        return repository.findAll();
    }

    @PutMapping("/{id}/price")
    public Product updateProductPrice(
            @PathVariable Long id,
            @Valid @RequestBody ProductPriceUpdateRequest request) {

        return productService.updatePrice(id, request.pricePerKg());
    }
}