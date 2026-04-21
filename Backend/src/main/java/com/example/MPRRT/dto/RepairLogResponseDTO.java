package com.example.MPRRT.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RepairLogResponseDTO {
    private Long id;
    private Long workOrderId;
    private String updateDescription;
    private Long updatedById;
    private LocalDateTime updatedAt;
}
