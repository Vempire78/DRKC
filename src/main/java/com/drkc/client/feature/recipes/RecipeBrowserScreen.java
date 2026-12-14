package com.drkc.client.feature.recipes;

import net.minecraft.client.gui.DrawContext;
import net.minecraft.client.gui.screen.Screen;
import net.minecraft.client.gui.screen.recipebook.RecipeResultCollection;
import net.minecraft.client.gui.widget.ButtonWidget;
import net.minecraft.client.gui.widget.TextFieldWidget;
import net.minecraft.recipe.RecipeDisplayEntry;
import net.minecraft.text.Text;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Small, on-demand browser for recipe display entries received by the client.
 * The browser only uses data exposed to the client by Minecraft.
 */
public final class RecipeBrowserScreen extends Screen {
    private static final int PAGE_SIZE = 6;

    private final Screen parent;
    private final List<RecipeDisplayEntry> allRecipes = new ArrayList<>();
    private final List<RecipeDisplayEntry> filteredRecipes = new ArrayList<>();
    private final List<ButtonWidget> recipeButtons = new ArrayList<>();

    private TextFieldWidget searchField;
    private RecipeDisplayEntry selectedRecipe;
    private int page;

    public RecipeBrowserScreen(Screen parent) {
        super(Text.literal("DRKC Recipes"));
        this.parent = parent;
    }

    @Override
    protected void init() {
        loadClientRecipes();

        searchField = new TextFieldWidget(
            textRenderer, width / 2 - 110, 38, 220, 20, Text.literal("Search recipes")
        );
        searchField.setMaxLength(64);
        searchField.setChangedListener(value -> {
            page = 0;
            updateFilteredRecipes();
            rebuildRecipeButtons();
        });
        addDrawableChild(searchField);

        addDrawableChild(
            ButtonWidget.builder(Text.literal("Previous"), button -> {
                if (page > 0) {
                    page--;
                    rebuildRecipeButtons();
                }
            }).dimensions(width / 2 - 110, height - 34, 70, 20).build()
        );

        addDrawableChild(
            ButtonWidget.builder(Text.literal("Next"), button -> {
                int lastPage = Math.max(0, (filteredRecipes.size() - 1) / PAGE_SIZE);
                if (page < lastPage) {
                    page++;
                    rebuildRecipeButtons();
                }
            }).dimensions(width / 2 + 40, height - 34, 70, 20).build()
        );

        addDrawableChild(
            ButtonWidget.builder(Text.literal("Done"), button -> close())
                .dimensions(width / 2 - 35, height - 34, 70, 20)
                .build()
        );

        updateFilteredRecipes();
        rebuildRecipeButtons();
    }

    private void loadClientRecipes() {
        allRecipes.clear();

        if (client == null || client.player == null) {
            return;
        }

        Set<Object> seen = new HashSet<>();
        for (RecipeResultCollection collection : client.player.getRecipeBook().getOrderedResults()) {
            for (RecipeDisplayEntry entry : collection.getAllRecipes()) {
                if (seen.add(entry.id())) {
                    allRecipes.add(entry);
                }
            }
        }
    }

    private void updateFilteredRecipes() {
        filteredRecipes.clear();
        String query = searchField == null
            ? ""
            : searchField.getText().trim().toLowerCase(java.util.Locale.ROOT);

        for (RecipeDisplayEntry recipe : allRecipes) {
            String searchable = recipe.display().result().toString();
            if (query.isEmpty() || searchable.toLowerCase(java.util.Locale.ROOT).contains(query)) {
                filteredRecipes.add(recipe);
            }
        }

        int lastPage = Math.max(0, (filteredRecipes.size() - 1) / PAGE_SIZE);
        page = Math.min(page, lastPage);
    }

    private void rebuildRecipeButtons() {
        for (ButtonWidget button : recipeButtons) {
            remove(button);
        }
        recipeButtons.clear();

        int start = page * PAGE_SIZE;
        int end = Math.min(start + PAGE_SIZE, filteredRecipes.size());

        for (int index = start; index < end; index++) {
            RecipeDisplayEntry recipe = filteredRecipes.get(index);
            ButtonWidget button = ButtonWidget.builder(
                Text.literal(recipe.display().result().toString()),
                pressed -> selectedRecipe = recipe
            ).dimensions(width / 2 - 110, 68 + (index - start) * 25, 220, 22).build();

            recipeButtons.add(button);
            addDrawableChild(button);
        }
    }

    @Override
    public void render(DrawContext context, int mouseX, int mouseY, float delta) {
        renderBackground(context, mouseX, mouseY, delta);

        context.drawCenteredTextWithShadow(textRenderer, title, width / 2, 16, 0xFFFFFF);
        context.drawTextWithShadow(
            textRenderer,
            Text.literal("Received recipe displays: " + filteredRecipes.size()
                + " / " + allRecipes.size()),
            width / 2 - 110, 54, 0xA0A0A0
        );

        if (filteredRecipes.isEmpty()) {
            String message = allRecipes.isEmpty()
                ? "No recipe displays have been sent to this client yet."
                : "No recipes match your search.";
            context.drawCenteredTextWithShadow(
                textRenderer, Text.literal(message), width / 2, height / 2, 0xA0A0A0
            );
        }

        if (selectedRecipe != null) {
            context.drawTextWithShadow(
                textRenderer,
                Text.literal("Selected: " + selectedRecipe.display().result()),
                width / 2 - 110, height - 58, 0xFFFFFF
            );
        }

        int totalPages = Math.max(1, (filteredRecipes.size() + PAGE_SIZE - 1) / PAGE_SIZE);
        context.drawCenteredTextWithShadow(
            textRenderer,
            Text.literal("Page " + (page + 1) + " / " + totalPages),
            width / 2, height - 58, 0xA0A0A0
        );

        super.render(context, mouseX, mouseY, delta);
    }

    @Override
    public void close() {
        if (client != null) {
            client.setScreen(parent);
        }
    }
}
