
package com.voiceledger.backend.config;

import com.voiceledger.backend.entity.Product;
import com.voiceledger.backend.repository.ProductRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.util.Map;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner loadProducts(ProductRepository repository) {
        return args -> {

            Map<String, String> products = Map.ofEntries(
                Map.entry("Rice", "60"),
                Map.entry("Wheat", "40"),
                Map.entry("Dal", "120"),
                Map.entry("Sugar", "45"),

                Map.entry("Chana Dal", "85"),
                Map.entry("Moong Dal", "110"),
                Map.entry("Toor Dal", "130"),
                Map.entry("Urad Dal", "115"),
                Map.entry("Masoor Dal", "95"),

                Map.entry("Besan", "90"),
                Map.entry("Atta", "42"),
                Map.entry("Maida", "38"),
                Map.entry("Suji", "45"),
                Map.entry("Poha", "55"),

                Map.entry("Salt", "20"),
                Map.entry("Jaggery", "60"),
                Map.entry("Potato", "30"),
                Map.entry("Onion", "35"),
                Map.entry("Tomato", "40")
            );

            products.forEach((name, price) -> {
                if (repository.findByNameIgnoreCase(name).isEmpty()) {
                    repository.save(
                        new Product(name, new BigDecimal(price))
                    );
                }
            });
        };
    }
}
