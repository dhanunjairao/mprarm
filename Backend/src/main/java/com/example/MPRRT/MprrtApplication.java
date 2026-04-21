package com.example.MPRRT;

import java.time.LocalDateTime;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import com.example.MPRRT.entity.Sla;
import com.example.MPRRT.enums.SeverityLevel;
import com.example.MPRRT.repository.SlaRepository;

@SpringBootApplication
public class MprrtApplication implements CommandLineRunner {

	@Autowired
	private SlaRepository slaRepository;

	public static void main(String[] args) {
		SpringApplication.run(MprrtApplication.class, args);
	}

	@Override
	public void run(String... args) throws Exception {
		// Insert default SLAs if not present
		if (slaRepository.count() == 0) {
			Sla low = new Sla();
			low.setSeverityLevel(SeverityLevel.LOW);
			low.setResolutionTimeHours(168); // 7 days
			low.setCreatedAt(LocalDateTime.now());

			Sla medium = new Sla();
			medium.setSeverityLevel(SeverityLevel.MEDIUM);
			medium.setResolutionTimeHours(72); // 3 days
			medium.setCreatedAt(LocalDateTime.now());

			Sla high = new Sla();
			high.setSeverityLevel(SeverityLevel.HIGH);
			high.setResolutionTimeHours(24); // 24 hours
			high.setCreatedAt(LocalDateTime.now());

			Sla critical = new Sla();
			critical.setSeverityLevel(SeverityLevel.CRITICAL);
			critical.setResolutionTimeHours(8); // 8 hours
			critical.setCreatedAt(LocalDateTime.now());

			slaRepository.save(low);
			slaRepository.save(medium);
			slaRepository.save(high);
			slaRepository.save(critical);
		}
	}

}
