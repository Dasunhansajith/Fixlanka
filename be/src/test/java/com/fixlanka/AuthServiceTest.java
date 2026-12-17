package com.fixlanka;

import com.fixlanka.dto.AuthResponse;
import com.fixlanka.dto.LoginRequest;
import com.fixlanka.dto.RegisterRequest;
import com.fixlanka.dto.UpdateProfileRequest;
import com.fixlanka.entity.AuthProvider;
import com.fixlanka.service.AuthService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class AuthServiceTest {

    @Autowired
    private AuthService authService;

    @Test
    void registerAndLoginLocalUser() {
        AuthResponse registered = authService.register(
                new RegisterRequest(
                        "Test User",
                        "771234567",
                        "testuser@fixlanka.lk",
                        "secret123",
                        "secret123",
                        true
                )
        );

        assertNotNull(registered.token());
        assertFalse(registered.token().isBlank());
        assertEquals("testuser@fixlanka.lk", registered.user().email());
        assertEquals("+94771234567", registered.user().mobileNumber());
        assertEquals(AuthProvider.LOCAL, registered.user().provider());

        AuthResponse loggedIn = authService.login(
                new LoginRequest("testuser@fixlanka.lk", "secret123")
        );
        assertEquals(registered.user().id(), loggedIn.user().id());
        assertNotNull(loggedIn.token());
    }

    @Test
    void registerRejectsPasswordMismatch() {
        assertThrows(IllegalArgumentException.class, () ->
                authService.register(new RegisterRequest(
                        "Test User",
                        "0771234567",
                        "mismatch@fixlanka.lk",
                        "secret123",
                        "different123",
                        true
                ))
        );
    }

    @Test
    void loginRejectsWrongPassword() {
        authService.register(new RegisterRequest(
                "Test User",
                "771234567",
                "wrongpass@fixlanka.lk",
                "secret123",
                "secret123",
                true
        ));

        assertThrows(BadCredentialsException.class, () ->
                authService.login(new LoginRequest("wrongpass@fixlanka.lk", "wrongpass"))
        );
    }

    @Test
    void updateProfileSavesProvinceDistrictAndNic() {
        authService.register(new RegisterRequest(
                "Kamal Perera",
                "771234567",
                "kamal@fixlanka.lk",
                "secret123",
                "secret123",
                true
        ));

        String longAvatar = "data:image/jpeg;base64," + "A".repeat(4000);
        var updated = authService.updateProfile("kamal@fixlanka.lk", new UpdateProfileRequest(
                "Kamal S. Perera",
                "779876543",
                "Sabaragamuwa",
                "Ratnapura",
                "200322500456",
                longAvatar
        ));

        assertEquals("Kamal S. Perera", updated.fullName());
        assertEquals("+94779876543", updated.mobileNumber());
        assertEquals("Sabaragamuwa", updated.province());
        assertEquals("Ratnapura", updated.district());
        assertEquals("200322500456", updated.nicNumber());
        assertEquals(longAvatar, updated.avatarUrl());
    }
}
