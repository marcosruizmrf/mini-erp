package com.erp.repository;

import com.erp.model.Sale;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface SaleRepository extends JpaRepository<Sale, Long> {

    @Query("select distinct s from Sale s join fetch s.customer left join fetch s.items i left join fetch i.product")
    List<Sale> findAllWithItems();

    @Query("select s from Sale s join fetch s.customer left join fetch s.items i left join fetch i.product where s.id = :id")
    Optional<Sale> findByIdWithItems(@Param("id") Long id);
}
