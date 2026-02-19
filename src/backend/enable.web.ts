import { items } from "@wix/data";
import { webMethod, Permissions } from "@wix/web-methods";
import { auth } from "@wix/essentials";
import { productsV3 } from "@wix/stores";

export const loadProducts = webMethod(Permissions.Anyone, async () => {
  try {
    const result = await productsV3.queryProducts({});
    console.log("Products loaded:", result.products?.length || 0);
    return result.products;
  } catch (err: any) {
    console.error("Error loading products:", err);
    return { success: false, error: err.message };
  }
});
export const getProductStatus = webMethod(Permissions.Anyone, async () => {
  try {
    const elevatedQuery = auth.elevate(items.query);
    const result = await elevatedQuery(
      "@nehacodeyard9/request-for-quote/HidePrice",
    ).find();
    console.log("Resposne of status is", result);
    const map: Record<string, boolean> = {};
    result.items.forEach((item) => {
      map[item.productId] = item.enabled;
    });
    return { success: true, selections: map };
  } catch (err: any) {
    console.error("Hide Product error:", err);
    return { success: false, error: err.message };
  }
});
export const toggleProductSelection = webMethod(
  Permissions.Anyone,
  async (product: { id: string; name: string; enable: boolean }) => {
    const { id, name, enable } = product;
    console.log("Toggling product:", id, enable);

    try {
      const elevatedQuery = auth.elevate(items.query);
      const elevatedInsert = auth.elevate(items.insert);
      const elevatedUpdate = auth.elevate(items.update);

      const result = await elevatedQuery(
        "@nehacodeyard9/request-for-quote/ProductSelectionForQuote",
      )
        .eq("productId", id)
        .find();

      const existing = result.items.length > 0 ? result.items[0] : null;
      console.log("Existing record:", existing);

      if (enable) {
        if (existing) {
          const updatedObj = {
            ...existing,
            enabled: true,
            productName: name,
          };
          await elevatedUpdate(
            "@nehacodeyard9/request-for-quote/ProductSelectionForQuote",
            updatedObj,
          );
          console.log("Product updated to enabled:", id, updatedObj);
        } else {
          await elevatedInsert(
            "@nehacodeyard9/request-for-quote/ProductSelectionForQuote",
            {
              productId: id,
              productName: name,
              enabled: true,
            },
          );
          console.log("Product inserted and enabled:", id);
        }
      } else {
        if (existing) {
          const updatedObj = {
            ...existing,
            enabled: false,
          };
          await elevatedUpdate(
            "@nehacodeyard9/request-for-quote/ProductSelectionForQuote",
            updatedObj,
          );
          console.log("Product disabled:", id, updatedObj);
        } else {
          console.log("Product not found, nothing to disable:", id);
        }
      }

      return { success: true };
    } catch (error: any) {
      console.error("toggleProductSelection error:", error);
      return { success: false, error: error.message };
    }
  },
);
export const isProductEnabled = webMethod(
  Permissions.Anyone,
  async (productId: string) => {
    try {
      if (!productId) {
        return false;
      }

      const elevatedQuery = auth.elevate(items.query);
      const result = await elevatedQuery(
        "@nehacodeyard9/request-for-quote/ProductSelectionForQuote",
      )
        .eq("productId", productId)
        .find();

      console.log("result", result);
      if (result.items.length > 0) {
        return result.items[0].enabled === true;
      }

      return false;
    } catch (err: any) {
      console.error("isProductEnabled error:", err);
      return false;
    }
  },
);
export const getProductSelections = webMethod(Permissions.Anyone, async () => {
  try {
    const elevatedQuery = auth.elevate(items.query);
    const result = await elevatedQuery(
      "@nehacodeyard9/request-for-quote/ProductSelectionForQuote",
    ).find();

    const map: Record<string, boolean> = {};
    result.items.forEach((item) => {
      map[item.productId] = item.enabled;
    });
    return { success: true, selections: map };
  } catch (err: any) {
    console.error("getProductSelections error:", err);
    return { success: false, error: err.message };
  }
});
export const saveProducts = webMethod(
  Permissions.Anyone,
  async (product: { id: string; name: string; enable: boolean }) => {
    const { id, name, enable } = product;
    console.log("Id of the product is", id);
    try {
      const elevatedQuery = auth.elevate(items.query);
      const elevatedInsert = auth.elevate(items.insert);
      const elevatedUpdate = auth.elevate(items.update);
      const result = await elevatedQuery(
        "@nehacodeyard9/request-for-quote/HidePrice",
      )
        .eq("productId", id)
        .find();

      const existing = result.items.length > 0 ? result.items[0] : null;
      console.log("existing db is ", existing);
      if (enable) {
        if (existing) {
          const updatedObj = {
            ...existing,
            enabled: true,
            productName: name,
          };
          await elevatedUpdate(
            "@nehacodeyard9/request-for-quote/HidePrice",
            updatedObj,
          );
          console.log("Product  Status updated to enabled:", id, updatedObj);
        } else {
          await elevatedInsert("@nehacodeyard9/request-for-quote/HidePrice", {
            productId: id,
            productName: name,
            enabled: true,
          });
          console.log("Product Status inserted and enabled:", id);
        }
      } else {
        if (existing) {
          const updatedObj = {
            ...existing,
            enabled: false,
          };
          await elevatedUpdate(
            "@nehacodeyard9/request-for-quote/HidePrice",
            updatedObj,
          );
          console.log("Hide Price disabled in the product:", id, updatedObj);
        } else {
          console.log("Product not found, nothing to disable:", id);
        }
      }

      return { success: true };
    } catch (err) {
      console.log("Exception is ", err);
      return { success: false, error: err };
    }
  },
);
export const bulkToggleProductSelection = webMethod(
  Permissions.Anyone,
  async (payload: { products: { id: string; name: string }[]; enable: boolean }) => {
    const { products, enable } = payload;

    try {
      const elevatedQuery = auth.elevate(items.query);
      const elevatedInsert = auth.elevate(items.bulkInsert);
      const elevatedUpdate = auth.elevate(items.bulkUpdate);

      const productIds = products.map(p => p.id);

    
      const queryResult = await elevatedQuery(
        "@nehacodeyard9/request-for-quote/ProductSelectionForQuote"
      )
        .hasSome("productId", productIds)
        .find();

      const existingMap = new Map(
        queryResult.items.map(item => [item.productId, item])
      );

      const toInsert: any[] = [];
      const toUpdate: any[] = [];

      for (const product of products) {
        const existing = existingMap.get(product.id);

        if (existing) {
          toUpdate.push({
            ...existing,
            enabled: enable,
            productName: product.name,
          });
        } else if (enable) {
          
          toInsert.push({
            productId: product.id,
            productName: product.name,
            enabled: true,
          });
        }
      }
      if (toInsert.length) {
        await elevatedInsert(
          "@nehacodeyard9/request-for-quote/ProductSelectionForQuote",
          toInsert
        );
      }
      if (toUpdate.length) {
        await elevatedUpdate(
          "@nehacodeyard9/request-for-quote/ProductSelectionForQuote",
          toUpdate
        );
      }

      return {
        success: true,
        inserted: toInsert.length,
        updated: toUpdate.length,
      };
    } catch (error: any) {
      console.error("bulkToggleProductSelection error:", error);
      return { success: false, error: error.message };
    }
  }
);
export const bulkToggleHideSelection = webMethod(
  Permissions.Anyone,
  async (payload: { products: { id: string; name: string }[]; enable: boolean }) => {
    const { products, enable } = payload;

    try {
      const elevatedQuery = auth.elevate(items.query);
      const elevatedInsert = auth.elevate(items.bulkInsert);
      const elevatedUpdate = auth.elevate(items.bulkUpdate);

      const productIds = products.map(p => p.id);

    
      const queryResult = await elevatedQuery(
        "@nehacodeyard9/request-for-quote/HidePrice"
      )
        .hasSome("productId", productIds)
        .find();

      const existingMap = new Map(
        queryResult.items.map(item => [item.productId, item])
      );

      const toInsert: any[] = [];
      const toUpdate: any[] = [];

      for (const product of products) {
        const existing = existingMap.get(product.id);

        if (existing) {
          toUpdate.push({
            ...existing,
            enabled: enable,
            productName: product.name,
          });
        } else if (enable) {
          
          toInsert.push({
            productId: product.id,
            productName: product.name,
            enabled: true,
          });
        }
      }
      if (toInsert.length) {
        await elevatedInsert(
          "@nehacodeyard9/request-for-quote/HidePrice",
          toInsert
        );
      }
      if (toUpdate.length) {
        await elevatedUpdate(
          "@nehacodeyard9/request-for-quote/HidePrice",
          toUpdate
        );
      }

      return {
        success: true,
        inserted: toInsert.length,
        updated: toUpdate.length,
      };
    } catch (error: any) {
      console.error("bulkToggleHideSelection error:", error);
      return { success: false, error: error.message };
    }
  }
);
