package com.voiceledger.backend.dto;

import java.math.BigDecimal;

public record BillItemResponse(
    String productName,
    Integer quantityGrams,
    BigDecimal pricePerKg,
    BigDecimal amount
) {}