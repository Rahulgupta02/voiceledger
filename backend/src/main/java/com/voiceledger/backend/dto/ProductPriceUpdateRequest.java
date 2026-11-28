package com.voiceledger.backend.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record ProductPriceUpdateRequest(
    @NotNull
    @DecimalMin("0.01")
    BigDecimal pricePerKg
) {}