package com.voiceledger.backend.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "bill_items")
public class BillItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String productName;

    private Integer quantityGrams;

    private BigDecimal pricePerKg;

    private BigDecimal amount;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "bill_id")
    private Bill bill;

    public BillItem() {}

    public BillItem(
        String productName,
        Integer quantityGrams,
        BigDecimal pricePerKg,
        BigDecimal amount
    ) {
        this.productName = productName;
        this.quantityGrams = quantityGrams;
        this.pricePerKg = pricePerKg;
        this.amount = amount;
    }

    public void setBill(Bill bill) {
        this.bill = bill;
    }

    public String getProductName() { return productName; }
    public Integer getQuantityGrams() { return quantityGrams; }
    public BigDecimal getPricePerKg() { return pricePerKg; }
    public BigDecimal getAmount() { return amount; }
}