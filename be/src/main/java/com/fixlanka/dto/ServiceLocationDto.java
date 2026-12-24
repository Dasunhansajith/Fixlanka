package com.fixlanka.dto;

import com.fixlanka.entity.ServiceLocation;

public record ServiceLocationDto(
        Long id,
        String province,
        String district,
        boolean active
) {
    public static ServiceLocationDto from(ServiceLocation loc) {
        return new ServiceLocationDto(
                loc.getId(),
                loc.getProvince(),
                loc.getDistrict(),
                loc.isActive()
        );
    }
}
