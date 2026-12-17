package com.fixlanka.repository;

import com.fixlanka.entity.ServiceJob;
import com.fixlanka.entity.ServiceJobStatus;
import com.fixlanka.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ServiceJobRepository extends JpaRepository<ServiceJob, Long> {
    List<ServiceJob> findAllByOrderByCreatedAtDesc();
    List<ServiceJob> findAllByStatusOrderByCreatedAtDesc(ServiceJobStatus status);
    List<ServiceJob> findAllByTechnicianOrderByAcceptedAtDesc(User technician);
    List<ServiceJob> findAllByCustomerOrderByCreatedAtDesc(User customer);
    List<ServiceJob> findAllByTargetTechnician(User targetTechnician);
    long countByTechnicianAndStatus(User technician, ServiceJobStatus status);
    void deleteByCustomer(User customer);
    void deleteByCustomerIsNull();
}
