package com.fixlanka.repository;

import com.fixlanka.entity.TechnicianWorkItem;
import com.fixlanka.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TechnicianWorkItemRepository extends JpaRepository<TechnicianWorkItem, Long> {
    List<TechnicianWorkItem> findAllByUserOrderByCreatedAtDesc(User user);
    Optional<TechnicianWorkItem> findByIdAndUser(Long id, User user);
    void deleteByUser(User user);
}
