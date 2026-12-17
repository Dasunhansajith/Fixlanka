package com.fixlanka.repository;

import com.fixlanka.entity.ApplicationStatus;
import com.fixlanka.entity.TechnicianApplication;
import com.fixlanka.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TechnicianApplicationRepository extends JpaRepository<TechnicianApplication, Long> {
    Optional<TechnicianApplication> findTopByUserOrderBySubmittedAtDesc(User user);
    List<TechnicianApplication> findAllByUser(User user);
    List<TechnicianApplication> findAllByOrderBySubmittedAtDesc();
    List<TechnicianApplication> findAllByStatusOrderBySubmittedAtDesc(ApplicationStatus status);
    long countByStatus(ApplicationStatus status);
    boolean existsByUserAndStatus(User user, ApplicationStatus status);
    void deleteByUser(User user);
}
