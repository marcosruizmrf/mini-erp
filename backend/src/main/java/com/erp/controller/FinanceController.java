package com.erp.controller;

import com.erp.model.FinancialEntry;
import com.erp.repository.FinancialEntryRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/finance")
public class FinanceController {

    private final FinancialEntryRepository financialEntryRepository;

    public FinanceController(FinancialEntryRepository financialEntryRepository) {
        this.financialEntryRepository = financialEntryRepository;
    }

    @GetMapping
    public List<FinancialEntry> list() {
        return financialEntryRepository.findAll();
    }

    @PutMapping("/{id}/pay")
    public FinancialEntry pay(@PathVariable Long id) {
        FinancialEntry entry = financialEntryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Lançamento não encontrado"));
        entry.setStatus("PAID");
        return financialEntryRepository.save(entry);
    }
}
