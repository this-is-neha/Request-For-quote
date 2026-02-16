import { items, permissions } from "@wix/data";
import { webMethod, Permissions } from "@wix/web-methods";
import { auth } from "@wix/essentials";
import { products } from "@wix/stores";
import "@wix/sdk";

export const submitQuote = webMethod(
  Permissions.Anyone,

  async (formData: any) => {
    try {
      console.log("submitQuote called with formData:", formData);

      let productDetails = null;
      if (formData.productId) {
        try {
          const productsQuery = await products
            .queryProducts()
            .eq("_id", formData.productId)
            .find();

          if (productsQuery.items.length > 0) {
            const product = productsQuery.items[0];
            const mainImage =
              product.media?.mainMedia?.image?.url ||
              product.media?.items?.[0]?.image?.url ||
              null;
            productDetails = {
              id: product._id,
              name: product.name || "Unknown Product",
              price: product.priceData?.price || 0,
              formattedPrice: product.priceData?.formatted?.price || "N/A",
              description: product.description || "",
              slug: product.slug || "",
              visible: product.visible || false,
              image: mainImage,
// improve
              allImages:
                product.media?.items
                  ?.map((item) => item.image?.url)
                  .filter(Boolean) || [],
            };

            console.log("Product details fetched:", productDetails.name);
          }
        } catch (error) {
          console.error("Product fetch error:", error);
        }
      }

      const elevatedInsert: any = auth.elevate(items.insert);
      const newItem = {
        ...formData,
        productDetails,
        productId: formData.productId,
        isFavorite: false,
        status: "Pending",
        _createdDate: new Date().toISOString(),
      };

      const result = await elevatedInsert(
        "@nehacodeyard9/request-for-quote/Quotes",
        newItem,
      );
      console.log(
        "Quote saved with product:",
        productDetails?.name || "no product",
      );

      return {
        success: true,
        insertedItem: result,
        productDetails,
      };
    } catch (error: any) {
      console.error("submitQuote error:", error);
      return { success: false, error: error.message };
    }
  },
);
export const getQuotes = webMethod(Permissions.Anyone, async () => {
  try {
    const elevatedQuery: any = auth.elevate(items.query);
    const result = await elevatedQuery(
      "@nehacodeyard9/request-for-quote/Quotes",
    ).find();
    if (!result) {
      console.log("failed");
    }
    console.log("CMS connect", result);
    return result;
  } catch (error) {
    console.error("CMS failed", error);
    throw error;
  }
});
export const deleteQuote = webMethod(
  Permissions.Anyone,
  async (itemId: string) => {
    try {
      console.log("deleteQuote called with itemId:", itemId);

      const elevatedRemove: any = auth.elevate(items.remove);

      await elevatedRemove("@nehacodeyard9/request-for-quote/Quotes", itemId);
      console.log("Item deleted successfully:", itemId);

      return { success: true };
    } catch (error: any) {
      console.error("deleteQuote error:", error);
      return { success: false, error: error.message };
    }
  },
);
export const updateQuote = webMethod(
  Permissions.Anyone,
  async (id: string, updates: any) => {
    try {
      console.log("updateQuote called with id:", id, "updates:", updates);

      const currentItem = await items.get(
        "@nehacodeyard9/request-for-quote/Quotes",
        id,
      );

      if (!currentItem) {
        console.error("Quote not found:", id);
        return { success: false, error: "Quote not found" };
      }

      const updatedItem = {
        ...currentItem,
        ...updates,
        _updatedDate: new Date().toISOString(),
      };

      console.log(" Updating item with:", updatedItem);

      const result = await items.update("Quotes", updatedItem);

      console.log(" Update result:", result);

      return { success: true, item: result };
    } catch (error: any) {
      console.error("updateQuote error:", error);
      return { success: false, error: error.message };
    }
  },
);
