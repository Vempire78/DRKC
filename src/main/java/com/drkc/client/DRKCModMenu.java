package com.drkc.client;

import com.drkc.client.gui.DRKCScreen;
import com.terraformersmc.modmenu.api.ConfigScreenFactory;
import com.terraformersmc.modmenu.api.ModMenuApi;

/**
 * Connects the DRKC configuration screen to Mod Menu.
 */
public final class DRKCModMenu implements ModMenuApi {
    @Override
    public ConfigScreenFactory<?> getModConfigScreenFactory() {
        return DRKCScreen::new;
    }
}
