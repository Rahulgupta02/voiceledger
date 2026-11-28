package com.voiceledger.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

public record BillRequest(
    @NotEmpty
    List<@Valid ItemRequest> items
) {
    public record ItemRequest(
        @NotNull Long productId,

        @NotNull
        @Min(1)
        @Max(100000)
        Integer quantityGrams
    ) {}
}