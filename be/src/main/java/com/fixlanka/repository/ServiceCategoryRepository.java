package com.fixlanka.repository;

import com.fixlanka.entity.ServiceCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ServiceCategoryRepository extends JpaRepository<ServiceCategory, Long> {
    List<ServiceCategory> findAllByOrderBySortOrderAscIdAsc();
    List<ServiceCategory> findByActiveTrueOrderBySortOrderAscIdAsc();
    boolean existsByNameIgnoreCase(String name);
    boolean existsBySlug(String slug);
}
