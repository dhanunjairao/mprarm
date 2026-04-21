package com.example.MPRRT.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RepairLogRequestDTO {
    @NotNull(message = "Work order ID is required")
    private Long workOrderId;

    @NotBlank(message = "Update description is required")
    private String updateDescription;

    @NotNull(message = "Updated by ID is required")
    private Long updatedById;
}
