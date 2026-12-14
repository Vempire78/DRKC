package com.drkc.client.feature;

import net.minecraft.client.gui.screen.Screen;
import net.minecraft.text.Text;

/**
 * Contract implemented by each DRKC feature.
 *
 * Each feature supplies its own settings screen, keeping feature configuration
 * separate from the main DRKC menu.
 */
public interface DRKCFeature {
    String getId();

    Text getDisplayName();

    Screen createSettingsScreen(Screen parent);
}
