package com.drkc.client.feature.recipes;

import net.minecraft.client.gui.DrawContext;
import net.minecraft.client.gui.screen.Screen;
import net.minecraft.client.gui.widget.ButtonWidget;
import net.minecraft.client.gui.widget.TextFieldWidget;
import net.minecraft.item.ItemStack;
import net.minecraft.recipe.RecipeDisplayEntry;
import net.minecraft.client.gui.screen.recipebook.RecipeResultCollection;
import net.minecraft.text.Text;
import net.minecraft.util.context.ContextParameterMap;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Small, on-demand browser for recipe display entries received by the client.
 * The list is rebuilt only when the screen opens or the search text changes.
 */
public final class RecipeBrowserScreen extends Screen {
    private static final int PAGE_SIZE = 6;
    private static final ContextParameterMap EMPTY_CONTEXT =
        new ContextParameterMap(Map.of());

    private final Screen parent;
    private final List<RecipeView> allRecipes = new ArrayList<>();
    private final List<RecipeView> filteredRecipes = new ArrayList<>();
    private final List<ButtonWidget> recipeButtons = new ArrayList<>();

    private TextFieldWidget searchField;
    private RecipeView selectedRecipe;
    private int page;

    public RecipeBrowserScreen(Screen parent) {
        super(Text.literal("DRKC Recipes"));
        this.parent = parent;
    }

    @Override
    protected void init() {
        loadClientRecipes();

        searchField = new TextFieldWidget(
            textRenderer,
            width / 2 - 110,
            38,
            220,
            20,
            Text.literal("Search recipes")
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
                if (!seen.add(entry.id())) {
                    continue;
                }

                ItemStack result = ItemStack.EMPTY;
                try {
                    result = entry.display().result().getFirst(EMPTY_CONTEXT);
                } catch (RuntimeException ignored) {
                    // Some display types need extra context. Keep the entry
                    // available in the list even when no preview stack exists.
                }

                allRecipes.add(new RecipeView(entry, result));
            }
        }
    }

    private void updateFilteredRecipes() {
        filteredRecipes.clear();
        String query = searchField == null
            ? ""
            : searchField.getText().trim().toLowerCase(java.util.Locale.ROOT);

        for (RecipeView recipe : allRecipes) {
            String name = recipe.result().isEmpty()
                ? recipe.entry().display().result().toString()
                : recipe.result().getName().getString();

            if (query.isEmpty() || name.toLowerCase(java.util.Locale.ROOT).contains(query)) {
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
            RecipeView recipe = filteredRecipes.get(index);
            String label = recipe.result().isEmpty()
                ? "Recipe display"
                : recipe.result().getName().getString();

            ButtonWidget button = ButtonWidget.builder(
                Text.literal(label),
                pressed -> selectedRecipe = recipe
            ).dimensions(width / 2 - 110, 68 + (index - start) * 25, 220, 22).build();

            recipeButtons.add(button);
            addDrawableChild(button);
        }
    }

    @Override
    public void render(DrawContext context, int mouseX, int mouseY, float delta) {
        renderBackground(context, mouseX, mouseY, delta);

        context.drawCenteredTextWithShadow(
            textRenderer, title, width / 2, 16, 0xFFFFFF
        );

        context.drawTextWithShadow(
            textRenderer,
            Text.literal("Received recipe displays: " + filteredRecipes.size()
                + " / " + allRecipes.size()),
            width / 2 - 110,
            54,
            0xA0A0A0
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
            ItemStack result = selectedRecipe.result();
            int panelY = Math.min(height - 62, 68 + PAGE_SIZE * 25 + 2);

            if (!result.isEmpty()) {
                context.drawItem(result, width / 2 - 108, panelY);
                context.drawTextWithShadow(
                    textRenderer,
                    result.getName(),
                    width / 2 - 82,
                    panelY + 4,
                    0xFFFFFF
                );
            } else {
                context.drawTextWithShadow(
                    textRenderer,
                    Text.literal("Selected recipe display has no simple item preview."),
                    width / 2 - 108,
                    panelY + 4,
                    0xA0A0A0
                );
            }
        }

        int totalPages = Math.max(1, (filteredRecipes.size() + PAGE_SIZE - 1) / PAGE_SIZE);
        context.drawCenteredTextWithShadow(
            textRenderer,
            Text.literal("Page " + (page + 1) + " / " + totalPages),
            width / 2,
            height - 58,
            0xA0A0A0
        );

        super.render(context, mouseX, mouseY, delta);
    }

    @Override
    public void close() {
        if (client != null) {
            client.setScreen(parent);
        }
    }

    private record RecipeView(RecipeDisplayEntry entry, ItemStack result) {
    }
                  }
