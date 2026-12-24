package com.fixlanka.repository;

import com.fixlanka.entity.BroadcastNotification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BroadcastNotificationRepository extends JpaRepository<BroadcastNotification, Long> {
    List<BroadcastNotification> findAllByOrderByCreatedAtDesc();
}
