package com.fixlanka.service;

import com.fixlanka.dto.*;
import com.fixlanka.entity.AuthProvider;
import com.fixlanka.entity.TechnicianApplication;
import com.fixlanka.entity.User;
import com.fixlanka.repository.TechnicianApplicationRepository;
import com.fixlanka.repository.UserRepository;
import com.fixlanka.security.JwtService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final TechnicianApplicationRepository applicationRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final RestClient restClient;
    private final String googleClientId;

    public AuthService(
            UserRepository userRepository,
            TechnicianApplicationRepository applicationRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            @Value("${app.google.client-id:}") String googleClientId) {
        this.userRepository = userRepository;
        this.applicationRepository = applicationRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.restClient = RestClient.create();
        this.googleClientId = googleClientId;
    }

    public AuthResponse register(RegisterRequest request) {
        if (!request.password().equals(request.confirmPassword())) {
            throw new IllegalArgumentException("Passwords do not match.");
        }
        if (!request.acceptTerms()) {
            throw new IllegalArgumentException("You must agree to the Terms & Privacy Policy.");
        }

        String normalizedMobile = normalizeSriLankaMobile(request.mobileNumber());
        String normalizedEmail = request.email().trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("An account with this email already exists.");
        }

        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setMobileNumber(normalizedMobile);
        user.setEmail(normalizedEmail);
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setAcceptedTerms(true);
        user.setProvider(AuthProvider.LOCAL);

        User saved = userRepository.save(user);
        return new AuthResponse(jwtService.generateToken(saved), UserDto.from(saved));
    }

    private String normalizeSriLankaMobile(String rawMobile) {
        String cleaned = rawMobile == null ? "" : rawMobile.replaceAll("[\\s\\-()]", "");
        if (cleaned.startsWith("+94")) {
            cleaned = cleaned.substring(3);
        } else if (cleaned.startsWith("94") && cleaned.length() == 11) {
            cleaned = cleaned.substring(2);
        } else if (cleaned.startsWith("0")) {
            cleaned = cleaned.substring(1);
        }
        if (!cleaned.matches("^[1-9]\\d{8}$")) {
            throw new IllegalArgumentException("Enter a valid 9-digit Sri Lankan mobile number (e.g., +94 771234567).");
        }
        return "+94" + cleaned;
    }

    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password."));

        if (user.getPassword() == null) {
            throw new BadCredentialsException("This account uses Google Sign-In. Please continue with Google.");
        }

        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new BadCredentialsException("Invalid email or password.");
        }

        user.setLastActiveAt(Instant.now());
        userRepository.save(user);

        return new AuthResponse(jwtService.generateToken(user), UserDto.from(user));
    }

    public AuthResponse authenticateWithGoogle(GoogleAuthRequest request) {
        Map<String, Object> tokenInfo;
        try {
            tokenInfo = restClient.get()
                    .uri("https://oauth2.googleapis.com/tokeninfo?id_token={idToken}", request.credential())
                    .retrieve()
                    .body(new ParameterizedTypeReference<>() {});
        } catch (Exception ex) {
            throw new BadCredentialsException("Unable to verify Google token.");
        }

        if (tokenInfo == null || tokenInfo.get("email") == null) {
            throw new BadCredentialsException("Invalid Google token.");
        }

        String emailVerified = String.valueOf(tokenInfo.get("email_verified"));
        if (!"true".equalsIgnoreCase(emailVerified)) {
            throw new BadCredentialsException("Google email is not verified.");
        }

        if (googleClientId != null && !googleClientId.isBlank()) {
            String aud = String.valueOf(tokenInfo.get("aud"));
            if (!googleClientId.equals(aud)) {
                throw new BadCredentialsException("Google token audience mismatch.");
            }
        }

        String email = String.valueOf(tokenInfo.get("email")).trim().toLowerCase();
        String name = tokenInfo.get("name") != null ? String.valueOf(tokenInfo.get("name")) : email;
        String sub = tokenInfo.get("sub") != null ? String.valueOf(tokenInfo.get("sub")) : null;
        String picture = tokenInfo.get("picture") != null ? String.valueOf(tokenInfo.get("picture")) : null;

        User user = userRepository.findByEmail(email).orElseGet(() -> {
            User newUser = new User();
            newUser.setEmail(email);
            newUser.setProvider(AuthProvider.GOOGLE);
            return newUser;
        });

        user.setFullName(name);
        user.setGoogleId(sub);
        user.setAvatarUrl(picture);
        user.setLastActiveAt(Instant.now());
        User saved = userRepository.save(user);

        return new AuthResponse(jwtService.generateToken(saved), UserDto.from(saved));
    }

    @Transactional
    public void markOffline(String email) {
        userRepository.findByEmail(email).ifPresent(user -> {
            user.setLastActiveAt(null);
            userRepository.save(user);
        });
    }

    public UserDto getCurrentUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
        return UserDto.from(user);
    }

    @Transactional
    public UserDto updateProfile(String email, UpdateProfileRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));

        user.setFullName(request.fullName().trim());

        if (request.mobileNumber() != null && !request.mobileNumber().isBlank()) {
            user.setMobileNumber(normalizeSriLankaMobile(request.mobileNumber()));
        } else {
            user.setMobileNumber(null);
        }

        user.setProvince(blankToNull(request.province()));
        user.setDistrict(blankToNull(request.district()));

        String nic = blankToNull(request.nicNumber());
        if (nic != null) {
            String cleanNic = nic.toUpperCase().replaceAll("\\s+", "");
            if (!cleanNic.matches("^([0-9]{9}[VX]|[0-9]{12})$")) {
                throw new IllegalArgumentException("Enter a valid Sri Lankan NIC number (9 digits + V/X or 12 digits).");
            }
            user.setNicNumber(cleanNic);
        } else {
            user.setNicNumber(null);
        }

        if (request.avatarUrl() != null) {
            user.setAvatarUrl(request.avatarUrl().isBlank() ? null : request.avatarUrl());
        }

        User savedUser = userRepository.save(user);

        List<TechnicianApplication> apps = applicationRepository.findAllByUser(savedUser);
        if (!apps.isEmpty()) {
            for (TechnicianApplication app : apps) {
                app.setFullName(savedUser.getFullName());
                if (savedUser.getMobileNumber() != null && !savedUser.getMobileNumber().isBlank()) {
                    app.setMobileNumber(savedUser.getMobileNumber());
                }
                if (savedUser.getNicNumber() != null && !savedUser.getNicNumber().isBlank()) {
                    app.setNicNumber(savedUser.getNicNumber());
                }
                if (savedUser.getProvince() != null && !savedUser.getProvince().isBlank()) {
                    app.setProvince(savedUser.getProvince());
                }
                if (savedUser.getDistrict() != null && !savedUser.getDistrict().isBlank()) {
                    app.setDistrict(savedUser.getDistrict());
                }
                if (request.avatarUrl() != null) {
                    app.setProfilePicture(savedUser.getAvatarUrl());
                }
            }
            applicationRepository.saveAll(apps);
        }

        return UserDto.from(savedUser);
    }

    public void changePassword(String email, ChangePasswordRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));

        if (user.getPassword() == null) {
            throw new IllegalArgumentException("Google Sign-In accounts do not use a local password.");
        }
        if (!passwordEncoder.matches(request.currentPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Current password is incorrect.");
        }
        if (!request.newPassword().equals(request.confirmPassword())) {
            throw new IllegalArgumentException("New passwords do not match.");
        }

        user.setPassword(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }

    private String blankToNull(String val) {
        if (val == null || val.isBlank()) return null;
        return val.trim();
    }
}
