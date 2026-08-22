package com.example.javalearn.mapper;

import com.example.javalearn.dto.user.UserDTO;
import com.example.javalearn.entity.User;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface UserMapper {
    UserDTO toUserDTO(User user);
}
