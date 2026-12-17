package com.fixlanka.dto;

import java.util.List;
import java.util.Map;

public record AdminOverviewDto(
    long totalUsers,
    long totalCustomers,
    long totalTechnicians,
    long totalAdmins,
    long totalApplications,
    long pendingApplications,
    long approvedApplications,
    long rejectedApplications,
    Map<String, Long> categoryCounts,
    Map<String, Long> approvedCategoryCounts,
    Map<String, Long> provinceCounts,
    List<AdminUserDto> recentUsers,
    List<AdminApplicationDto> recentApplications
) {}
