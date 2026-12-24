package com.fixlanka.repository;

import com.fixlanka.entity.DisputeReport;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DisputeReportRepository extends JpaRepository<DisputeReport, Long> {
    List<DisputeReport> findAllByOrderByCreatedAtDesc();
    List<DisputeReport> findByReporterIdOrderByCreatedAtDesc(Long reporterId);
}
