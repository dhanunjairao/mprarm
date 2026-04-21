package com.example.MPRRT.dto;

import com.example.MPRRT.enums.WorkStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class WorkOrderResponseDTO {
    private Long id;
    private Long potholeReportId;
    private Long assignedToId;
    private Long assignedById;
    private LocalDateTime startDate;
    private LocalDateTime expectedCompletionDate;
    private LocalDateTime actualCompletionDate;
    private WorkStatus workStatus;
    private LocalDateTime createdAt;
}
