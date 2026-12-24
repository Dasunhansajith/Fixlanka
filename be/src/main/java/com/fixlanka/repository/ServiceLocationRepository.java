package com.fixlanka.repository;

import com.fixlanka.entity.ServiceLocation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ServiceLocationRepository extends JpaRepository<ServiceLocation, Long> {
    List<ServiceLocation> findAllByOrderBySortOrderAscIdAsc();
    List<ServiceLocation> findByActiveTrueOrderBySortOrderAscIdAsc();
    List<ServiceLocation> findByProvinceIgnoreCaseOrderBySortOrderAscIdAsc(String province);
}
