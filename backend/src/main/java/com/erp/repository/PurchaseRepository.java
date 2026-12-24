package com.erp.repository;

import com.erp.model.Purchase;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PurchaseRepository extends JpaRepository<Purchase, Long> {

    @Query("select distinct p from Purchase p join fetch p.supplier left join fetch p.items i left join fetch i.product")
    List<Purchase> findAllWithItems();

    @Query("select p from Purchase p join fetch p.supplier left join fetch p.items i left join fetch i.product where p.id = :id")
    Optional<Purchase> findByIdWithItems(@Param("id") Long id);
}
