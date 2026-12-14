package com.drkc.client.gui;

import com.drkc.client.feature.DRKCFeature;
import com.drkc.client.feature.DRKCFeatureRegistry;
import net.minecraft.client.gui.DrawContext;
import net.minecraft.client.gui.screen.Screen;
import net.minecraft.client.gui.widget.ButtonWidget;
import net.minecraft.text.Text;

/**
 * Main feature-list screen opened from Mod Menu.
 */
public final class DRKCScreen extends Screen {
    private final Screen parent;

    public DRKCScreen(Screen parent) {
        super(Text.translatable("screen.drkc.title"));
        this.parent = parent;
    }

    @Override
    protected void init() {
        int buttonY = 52;

        for (DRKCFeature feature : DRKCFeatureRegistry.getFeatures()) {
            addDrawableChild(
                ButtonWidget.builder(feature.getDisplayName(), button ->
                    client.setScreen(feature.createSettingsScreen(this))
                ).dimensions(width / 2 - 100, buttonY, 200, 20).build()
            );
            buttonY += 24;
        }

        addDrawableChild(
            ButtonWidget.builder(Text.translatable("gui.back"), button -> close())
                .dimensions(width / 2 - 100, height - 30, 200, 20)
                .build()
        );
    }

    @Override
    public void render(DrawContext context, int mouseX, int mouseY, float delta) {
        renderBackground(context, mouseX, mouseY, delta);

        context.drawCenteredTextWithShadow(
            textRenderer,
            title,
            width / 2,
            22,
            0xFFFFFF
        );

        if (!DRKCFeatureRegistry.hasFeatures()) {
            context.drawCenteredTextWithShadow(
                textRenderer,
                Text.translatable("screen.drkc.empty"),
                width / 2,
                height / 2 - 4,
                0xA0A0A0
            );
        }

        super.render(context, mouseX, mouseY, delta);
    }

    @Override
    public void close() {
        if (client != null) {
            client.setScreen(parent);
        }
    }
  }
      
