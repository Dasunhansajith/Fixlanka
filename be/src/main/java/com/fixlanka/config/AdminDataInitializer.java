package com.fixlanka.config;

import com.fixlanka.entity.*;
import com.fixlanka.repository.ServiceJobRepository;
import com.fixlanka.repository.UserRepository;
import com.fixlanka.service.ServiceCategoryService;
import com.fixlanka.service.ServiceLocationService;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class AdminDataInitializer implements ApplicationRunner {

    private static final String ADMIN_EMAIL = "adminfixlanka@gmail.com";
    private static final String ADMIN_RAW_PASS = "fix123";

    private final UserRepository userRepository;
    private final ServiceJobRepository serviceJobRepository;
    private final PasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbcTemplate;
    private final ServiceCategoryService serviceCategoryService;
    private final ServiceLocationService serviceLocationService;

    public AdminDataInitializer(
            UserRepository userRepository,
            ServiceJobRepository serviceJobRepository,
            PasswordEncoder passwordEncoder,
            JdbcTemplate jdbcTemplate,
            ServiceCategoryService serviceCategoryService,
            ServiceLocationService serviceLocationService) {
        this.userRepository = userRepository;
        this.serviceJobRepository = serviceJobRepository;
        this.passwordEncoder = passwordEncoder;
        this.jdbcTemplate = jdbcTemplate;
        this.serviceCategoryService = serviceCategoryService;
        this.serviceLocationService = serviceLocationService;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        User admin = userRepository.findByEmail(ADMIN_EMAIL).orElseGet(User::new);
        admin.setFullName("FixLanka Super Admin");
        admin.setEmail(ADMIN_EMAIL);
        admin.setPassword(passwordEncoder.encode(ADMIN_RAW_PASS));
        admin.setMobileNumber("+94770000000");
        admin.setProvider(AuthProvider.LOCAL);
        admin.setRole(UserRole.ADMIN);
        admin.setAcceptedTerms(true);
        userRepository.save(admin);

        ensureDeclinedStatusAllowed();

        // Remove any previously seeded demo jobs (real customer requests always reference a customer)
        serviceJobRepository.deleteByCustomerIsNull();
        serviceCategoryService.seedDefaultsIfEmpty();
        serviceLocationService.seedDefaultsIfEmpty();
    }

    private void ensureDeclinedStatusAllowed() {
        try {
            jdbcTemplate.execute("ALTER TABLE service_jobs DROP CONSTRAINT IF EXISTS service_jobs_status_check");
            jdbcTemplate.execute(
                    "ALTER TABLE service_jobs ADD CONSTRAINT service_jobs_status_check " +
                    "CHECK (status IN ('OPEN', 'ACCEPTED', 'COMPLETED', 'DECLINED'))"
            );
        } catch (Exception ignored) {
            // Non-PostgreSQL test environments handle enum constraints cleanly
        }
    }
}
