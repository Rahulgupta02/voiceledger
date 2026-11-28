package com.voiceledger.backend.repository;

import com.voiceledger.backend.entity.Bill;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;

public interface BillRepository extends JpaRepository<Bill, Long> {
    List<Bill> findAllByOrderByCreatedAtDesc();
}