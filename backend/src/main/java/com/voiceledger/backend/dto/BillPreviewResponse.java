package com.voiceledger.backend.dto;

import java.math.BigDecimal;
import java.util.List;

public record BillPreviewResponse(
    List<BillItemResponse> items,
    BigDecimal totalAmount
) {}