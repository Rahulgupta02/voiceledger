package com.voiceledger.backend.controller;

import com.voiceledger.backend.dto.*;
import com.voiceledger.backend.service.BillService;

import jakarta.validation.Valid;

import java.util.List;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/bills")
@CrossOrigin(origins = "http://localhost:5173")
public class BillController {

    private final BillService billService;

    public BillController(BillService billService) {
        this.billService = billService;
    }

    @PostMapping("/preview")
    public BillPreviewResponse preview(
            @Valid @RequestBody BillRequest request) {
        return billService.preview(request);
    }

    @PostMapping("/confirm")
    public BillPreviewResponse confirm(
            @Valid @RequestBody BillRequest request) {
        return billService.confirm(request);
    }

    @GetMapping
    public List<BillHistoryResponse> getBillHistory() {
        return billService.getBillHistory();
    }
}