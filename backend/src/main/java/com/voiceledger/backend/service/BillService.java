package com.voiceledger.backend.service;

import com.voiceledger.backend.dto.*;
import com.voiceledger.backend.entity.*;
import com.voiceledger.backend.repository.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import com.voiceledger.backend.dto.BillHistoryResponse;

@Service
public class BillService {

    private final ProductRepository productRepository;
    private final BillRepository billRepository;

    public BillService(
            ProductRepository productRepository,
            BillRepository billRepository) {
        this.productRepository = productRepository;
        this.billRepository = billRepository;
    }

    public BillPreviewResponse preview(BillRequest request) {
        return calculate(request);
    }

    @Transactional
    public BillPreviewResponse confirm(BillRequest request) {

        BillPreviewResponse preview = calculate(request);

        Bill bill = new Bill(preview.totalAmount());

        for (BillItemResponse item : preview.items()) {
            bill.addItem(new BillItem(
                    item.productName(),
                    item.quantityGrams(),
                    item.pricePerKg(),
                    item.amount()));
        }

        billRepository.save(bill);

        return preview;
    }

    private BillPreviewResponse calculate(BillRequest request) {

        List<BillItemResponse> items = request.items()
                .stream()
                .map(item -> {

                    Product product = productRepository
                            .findById(item.productId())
                            .orElseThrow(() -> new IllegalArgumentException(
                                    "Product not found: " + item.productId()));

                    BigDecimal amount = product.getPricePerKg()
                            .multiply(BigDecimal.valueOf(item.quantityGrams()))
                            .divide(
                                    BigDecimal.valueOf(1000),
                                    2,
                                    RoundingMode.HALF_UP);

                    return new BillItemResponse(
                            product.getName(),
                            item.quantityGrams(),
                            product.getPricePerKg(),
                            amount);
                })
                .toList();

        BigDecimal total = items.stream()
                .map(BillItemResponse::amount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new BillPreviewResponse(items, total);
    }

    public List<BillHistoryResponse> getBillHistory() {

        return billRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(bill -> new BillHistoryResponse(
                        bill.getId(),
                        bill.getCreatedAt(),
                        bill.getTotalAmount(),
                        bill.getItems().stream()
                                .map(item -> new BillHistoryResponse.BillItemHistory(
                                        item.getProductName(),
                                        item.getQuantityGrams(),
                                        item.getPricePerKg(),
                                        item.getAmount()))
                                .toList()))
                .toList();
    }
}