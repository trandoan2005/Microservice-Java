package com.tranvandoan.reviewservice.client;

import com.tranvandoan.reviewservice.dto.SportFieldDto;
import com.tranvandoan.reviewservice.dto.UserDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "core-service")
public interface CoreServiceClient {

    @GetMapping("/api/users/{id}")
    UserDto getUserById(@PathVariable("id") Long id);

    @GetMapping("/api/users/me")
    UserDto getCurrentUser(@org.springframework.web.bind.annotation.RequestHeader("Authorization") String token);

    @GetMapping("/api/fields/{id}")
    SportFieldDto getFieldById(@PathVariable("id") Long id);
}
