package com.drkc.client.feature.recipes;

import com.drkc.client.feature.DRKCFeature;
import net.minecraft.client.gui.screen.Screen;
import net.minecraft.text.Text;

/**
 * Lightweight client-side recipe browser feature.
 *
 * The client can only display recipe data that Minecraft has made available
 * to it. It does not attempt to inspect a remote server's private recipe data.
 */
public final class RecipesFeature implements DRKCFeature {
    @Override
    public String getId() {
        return "recipes";
    }

    @Override
    public Text getDisplayName() {
        return Text.literal("Recipes");
    }

    @Override
    public Screen createSettingsScreen(Screen parent) {
        return new RecipeBrowserScreen(parent);
    }
}
