package com.fixlanka.dto;

import jakarta.validation.constraints.NotNull;

public record LiveLocationRequest(
    @NotNull Double lat,
    @NotNull Double lng
) {}
