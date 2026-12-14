package com.drkc.client;

import com.drkc.client.feature.DRKCFeatureRegistry;
import com.drkc.client.feature.recipes.RecipesFeature;
import net.fabricmc.api.ClientModInitializer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * Client entry point for DRKC.
 */
public final class DRKCClient implements ClientModInitializer {
    public static final String MOD_ID = "drkc";
    public static final Logger LOGGER = LoggerFactory.getLogger(MOD_ID);

    @Override
    public void onInitializeClient() {
        DRKCFeatureRegistry.register(new RecipesFeature());
        LOGGER.info("DRKC initialized.");
    }
}
