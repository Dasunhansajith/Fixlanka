package com.fixlanka.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateServiceCategoryRequest(
        @NotBlank(message = "Category name is required.")
        @Size(max = 100, message = "Category name must be 100 characters or fewer.")
        String name,

        @Size(max = 2000000, message = "Category photo is too large.")
        String iconData,

        Boolean active
) {}
