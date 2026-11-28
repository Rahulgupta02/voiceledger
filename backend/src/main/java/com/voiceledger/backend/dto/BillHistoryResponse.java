package com.voiceledger.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record BillHistoryResponse(
    Long billId,
    LocalDateTime createdAt,
    BigDecimal totalAmount,
    List<BillItemHistory> items
) {
    public record BillItemHistory(
        String productName,
        Integer quantityGrams,
        BigDecimal pricePerKg,
        BigDecimal amount
    ) {}
}