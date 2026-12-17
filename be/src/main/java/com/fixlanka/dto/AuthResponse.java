package com.fixlanka.dto;

public record AuthResponse(
    String token,
    UserDto user
) {}
