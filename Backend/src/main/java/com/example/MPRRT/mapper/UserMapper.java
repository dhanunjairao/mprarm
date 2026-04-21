package com.example.MPRRT.mapper;

import com.example.MPRRT.dto.UserRequestDTO;
import com.example.MPRRT.dto.UserResponseDTO;
import com.example.MPRRT.entity.User;

public final class UserMapper {

    private UserMapper() {
    }

    public static User toEntity(UserRequestDTO dto) {
        if (dto == null) {
            return null;
        }

        User entity = new User();
        entity.setName(dto.getName());
        entity.setEmail(dto.getEmail());
        entity.setPhoneNumber(dto.getPhoneNumber());
        entity.setPassword(dto.getPassword());
        entity.setRole(dto.getRole());
        return entity;
    }

    public static UserResponseDTO toResponseDTO(User entity) {
        if (entity == null) {
            return null;
        }

        UserResponseDTO dto = new UserResponseDTO();
        dto.setId(entity.getId());
        dto.setName(entity.getName());
        dto.setEmail(entity.getEmail());
        dto.setPhoneNumber(entity.getPhoneNumber());
        dto.setRole(entity.getRole());
        dto.setCreatedAt(entity.getCreatedAt());
        return dto;
    }
}