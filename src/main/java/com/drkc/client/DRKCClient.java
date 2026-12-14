package com.drkc.client;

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
        LOGGER.info("DRKC initialized.");
    }
}
