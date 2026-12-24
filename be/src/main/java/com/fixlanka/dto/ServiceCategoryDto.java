package com.fixlanka.dto;

import com.fixlanka.entity.ServiceCategory;

public record ServiceCategoryDto(
        Long id,
        String slug,
        String name,
        String iconKey,
        String iconData,
        boolean active,
        int sortOrder
) {
    public static ServiceCategoryDto from(ServiceCategory cat) {
        return new ServiceCategoryDto(
                cat.getId(),
                cat.getSlug(),
                cat.getName(),
                cat.getIconKey(),
                cat.getIconData(),
                cat.isActive(),
                cat.getSortOrder()
        );
    }
}
