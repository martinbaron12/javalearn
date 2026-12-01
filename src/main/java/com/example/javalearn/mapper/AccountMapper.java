package com.example.javalearn.mapper;

import com.example.javalearn.dto.account.AccountResponseDTO;
import com.example.javalearn.dto.account.CreateOrUpdateAccountRequestDTO;
import com.example.javalearn.entity.Account;
import com.example.javalearn.entity.User;
import org.mapstruct.*;

@Mapper(componentModel = "spring")
public interface AccountMapper {

    @Mapping(source = "owner.id", target = "ownerId")
    AccountResponseDTO toAccountResponseDTO(Account account);

    @Mapping(target = "id", ignore = true)
    @Mapping(source = "owner", target = "owner")
    Account createOrUpdateAccountRequestToAccount(CreateOrUpdateAccountRequestDTO dto, User owner);

    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "owner", ignore = true)
    void updateAccountFromDTO(CreateOrUpdateAccountRequestDTO dto, @MappingTarget Account account);
}
