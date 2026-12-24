package com.erp.repository;

import com.erp.model.FinancialEntry;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FinancialEntryRepository extends JpaRepository<FinancialEntry, Long> {
}
