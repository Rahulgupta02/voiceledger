package com.voiceledger.backend.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "bills")
public class Bill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private BigDecimal totalAmount;

    private LocalDateTime createdAt;

    @OneToMany(
        mappedBy = "bill",
        cascade = CascadeType.ALL,
        orphanRemoval = true
    )
    private List<BillItem> items = new ArrayList<>();

    public Bill() {}

    public Bill(BigDecimal totalAmount) {
        this.totalAmount = totalAmount;
        this.createdAt = LocalDateTime.now();
    }

    public void addItem(BillItem item) {
        items.add(item);
        item.setBill(this);
    }

    public Long getId() { return id; }
    public BigDecimal getTotalAmount() { return totalAmount; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public List<BillItem> getItems() { return items; }
}