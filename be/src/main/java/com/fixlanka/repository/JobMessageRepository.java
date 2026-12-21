package com.fixlanka.repository;

import com.fixlanka.entity.JobMessage;
import com.fixlanka.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface JobMessageRepository extends JpaRepository<JobMessage, Long> {
    List<JobMessage> findAllByJobIdOrderByCreatedAtAsc(Long jobId);
    List<JobMessage> findAllByJobIdInOrderByCreatedAtAsc(List<Long> jobIds);
    void deleteBySender(User sender);
    void deleteByJobCustomer(User customer);
}
