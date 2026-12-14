package com.drkc.client.feature;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Lightweight registry for features shown in the DRKC menu.
 */
public final class DRKCFeatureRegistry {
    private static final Map<String, DRKCFeature> FEATURES = new LinkedHashMap<>();

    private DRKCFeatureRegistry() {
    }

    public static void register(DRKCFeature feature) {
        if (feature == null) {
            throw new IllegalArgumentException("Feature cannot be null.");
        }

        String id = feature.getId();
        if (id == null || id.isBlank()) {
            throw new IllegalArgumentException("Feature ID cannot be blank.");
        }

        if (FEATURES.putIfAbsent(id, feature) != null) {
            throw new IllegalStateException("A DRKC feature is already registered with ID: " + id);
        }
    }

    public static boolean hasFeatures() {
        return !FEATURES.isEmpty();
    }

    public static List<DRKCFeature> getFeatures() {
        return Collections.unmodifiableList(new ArrayList<>(FEATURES.values()));
    }
}
