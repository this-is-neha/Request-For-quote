import { items, permissions } from "@wix/data";
import { webMethod, Permissions } from "@wix/web-methods";
import { auth } from "@wix/essentials";
import { products } from "@wix/stores";
import "@wix/sdk";
import { plugins } from "@wix/site-plugins";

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
export const applyPluginSettings = webMethod(
  Permissions.Anyone,
  async (settings: any) => {
    try {
      const COLLECTION = "@nehacodeyard9/request-for-quote/PluginSlotConfig";
      const ID = "global";
      const elevatedInsert = auth.elevate(items.insert);
      const elevatedUpdate = auth.elevate(items.update);
      const existingItem = await items.get(COLLECTION, ID);
      if (existingItem) {
        await elevatedUpdate(COLLECTION, {
          ...existingItem,
          ...settings,
        });
      } else {
        await elevatedInsert(COLLECTION, {
          ...settings,
          _id: ID,
        });
      }
      console.log("applyPluginSettings called with settings:", settings);
      return {
        success: true,
        insertedItem: settings,
      };
    } catch (exception) {
      console.log("error insetron ..", exception);
    }
  },
);

export const getpluginSettings = webMethod(Permissions.Anyone, async () => {
  try {
    const COLLECTION = "@nehacodeyard9/request-for-quote/PluginSlotConfig"; 
    const ID = "global";
    const elevatedGet = auth.elevate(items.get);
    const result = await elevatedGet(COLLECTION, ID);
    if (result) {
      console.log("Plugin settings fetched:", result);
      return {  success: true, settings: result };
    } else {
      console.log("No plugin settings found");
      return { success: false, error: "No settings found" };
    }   
    } catch (error: any) {  
      console.error("getpluginSettings error:", error);
      return { success: false, error: error.message };  
    }
});


export const checkStatus = webMethod(Permissions.Anyone, async ()  => {
    try {
   
        const elevatedFunction = auth.elevate(plugins.getPlacementStatus);
        
        
        const result = await elevatedFunction();
        
        console.log("Success! Data:", result);
        return result;
    } catch (err:any) {
      
        console.error("Still getting an error:", err.message);
    }
})
