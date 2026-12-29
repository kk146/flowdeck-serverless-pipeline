package com.kokilamishra.flowdeck;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;

@SpringBootApplication
@RestController
@RequestMapping("/api/jobs")
@CrossOrigin(origins = "*")
public class FlowDeckApplication {
    private final List<Map<String, Object>> runs = new CopyOnWriteArrayList<>();

    public static void main(String[] args) {
        SpringApplication.run(FlowDeckApplication.class, args);
    }

    @PostMapping("/run")
    public Map<String, Object> runPipeline(@RequestBody Map<String, Object> body) {
        String name = String.valueOf(body.getOrDefault("name", "etl-nightly"));
        @SuppressWarnings("unchecked")
        List<String> steps = (List<String>) body.getOrDefault("steps", List.of("extract", "validate", "transform", "load"));
        List<Map<String, Object>> log = new ArrayList<>();
        for (String step : steps) {
            log.add(Map.of("step", step, "status", "COMPLETED", "at", Instant.now().toString()));
        }
        Map<String, Object> run = Map.of("id", UUID.randomUUID().toString(), "pipeline", name, "status", "SUCCEEDED", "steps", log);
        runs.add(run);
        return run;
    }

    @GetMapping("/runs")
    public List<Map<String, Object>> list() { return runs; }
}
