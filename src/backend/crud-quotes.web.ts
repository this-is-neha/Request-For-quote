import { items, permissions } from "@wix/data";
import { webMethod, Permissions } from "@wix/web-methods";
import { auth } from "@wix/essentials";
import { products } from "@wix/stores";
import { collections } from "@wix/data";
import { productsV3 } from "@wix/stores";
import { dashboard } from "@wix/dashboard";

interface FormFields {
  isExpandedByDefault: boolean;
  isCollapsed: boolean;
  showHeading: boolean;
  headingText: string;
  userDetails: {
    name: { required: boolean; value?: string };
    phone?: { enabled: boolean; required?: boolean; value?: string };
    email?: { enabled: boolean; required?: boolean; value?: string };
    country?: { enabled: boolean; required?: boolean; value?: string };
    company?: { enabled: boolean; required?: boolean; value?: string };
    quantity?: {
      enabled: boolean;
      requiredw?: boolean;
      value?: number | string;
    };
    message?: { enabled: boolean; required?: boolean; value?: string };
  };
  submitButton: { text: string };
  customQuestions?: Array<{
    id: string;
    label: string;
    required: boolean;
    answerType:
      | "text"
      | "textarea"
      | "number"
      | "email"
      | "tel"
      | "checkboxes"
      | "radio";
    value?: string | number | string[];
    checkboxOptions?: Array<{
      id: string;
      label: string;
      value: string;
      checked?: boolean;
    }>;
    radioOptions?: Array<{
      id: string;
      label: string;
      value: string;
      selected?: boolean;
    }>;
  }>;
}
type buttonStyleOptions = "filled" | "underline" | "italic";
type IconId = "Plus" | "Down Arrow" | "Blend Icon";
interface Styling {
  FormStyling: {
    backgroundColor: string;
    cornerRadius: number;
    borderColor: string;
    titleColor: string;
    titleFontSize: number;
  };
  FieldStyling: {
    labelColor: string;
    labelFontSize: number;
    inputBorderColor: string;
    inputCornerRadius: number;
  };
  FormButton: {
    buttonText: string;
    regular: {
      buttonStyle: buttonStyleOptions;
      backgroundColor: string;
      cornerRadius: number;
      textColor: string;
      borderColor: string;
      icon: {
        enabled: boolean;
        selectedId: IconId;
        iconColor: string;
      };
    };
    hover: {
      buttonStyle: buttonStyleOptions;
      backgroundColor: string;
      cornerRadius: number;
      textColor: string;
      borderColor: string;
      icon: {
        enabled: boolean;
        selectedId: IconId;
        iconColor: string;
      };
    };
  };
}
interface ButtonStyling {
  regular: {
    buttonStyle: buttonStyleOptions;
    backgroundColor: string;
    cornerRadius: number;
    textColor: string;
    borderColor: string;
    icon: {
      enabled: boolean;
      selectedId: IconId;
      iconColor: string;
    };
  };
  hover: {
    buttonStyle: buttonStyleOptions;
    backgroundColor: string;
    cornerRadius: number;
    textColor: string;
    borderColor: string;
    icon: {
      enabled: boolean;
      selectedId: IconId;
      iconColor: string;
    };
  };
}
interface FormDesign {
  backgroundColor: string;
  borderRadius: number;
  borderColor: string;
  padding: number;
  formWidth: number;
  titleText: string;
  titleColor: string;
  titleFontSize: number;
  labelColor: string;
  labelFontSize: number;
  inputBorderRadius: number;
  inputBorderColor: string;
  inputHeight: number;
  buttonBgColor: string;
  buttonTextColor: string;
  buttonBorderRadius: number;
  fields: {
    name: FieldConfig;
    email: FieldConfig;
    phone: FieldConfig;
    country: FieldConfig;
    company: FieldConfig;
    quantity: FieldConfig;
    message: FieldConfig;
  };
}
interface FieldConfig {
  visible: boolean;
  width: "full" | "half";
}
const pluginId = "d7b34091-4e4a-4889-ac16-de665d90e21f";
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

      const result = await elevatedInsert("@nehacodeyard9/request-for-quote/Quotes", newItem);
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
export const saveFormCustomization = webMethod(
  Permissions.Anyone,
  async (formData: Styling) => {
    try {
      const COLLECTION = "@nehacodeyard9/request-for-quote/QuoteDesignFormFieldConfig";
      const ID = "global";

      const elevatedGet = auth.elevate(items.get);
      const elevatedInsert = auth.elevate(items.insert);
      const elevatedUpdate = auth.elevate(items.update);

      try {
        await elevatedGet(COLLECTION, ID);

        await elevatedUpdate(COLLECTION, {
          _id: ID,
          config: formData,
        });

        console.log("Form config updated");
      } catch {
        await elevatedInsert(COLLECTION, {
          _id: ID,
          config: formData,
        });

        console.log(" Form config inserted");
      }

      return {
        success: true,
        message: "Form customization saved successfully",
      };
    } catch (error: any) {
      console.error("saveFormCustomization error:", error);
      return { success: false, error: error.message };
    }
  },
);
export const saveFieldConfig = webMethod(
  Permissions.Anyone,
  async (formFields: FormFields) => {
    try {
      const COLLECTION = "@nehacodeyard9/request-for-quote/QuoteFormFiledConfig";
      const ID = "global";

      const elevatedUpdate = auth.elevate(items.update);
      const elevatedInsert = auth.elevate(items.insert);

      try {
        await elevatedUpdate(COLLECTION, {
          _id: ID,
          config: formFields,
        });
      } catch (err: any) {
        if (err.message?.includes("does not exist")) {
          await elevatedInsert(COLLECTION, {
            _id: ID,
            config: formFields,
          });
        } else {
          throw err;
        }
      }

      return { success: true };
    } catch (error: any) {
      console.error("saveFieldConfig error:", error);
      return { success: false, error: error.message };
    }
  },
);
export const setPlace = webMethod(
  Permissions.Anyone, async (placement) => {
  try {
    const COLLECTION = "PluginSlotConfig";
    const ID = "global";

    console.log("placemt receeied is ", placement)
    const pluginPlacement = {
      appDefinitionId: "a0c68605-c2e7-4c8d-9ea1-767f9770e087",
      widgetId: "6a25b678-53ec-4b37-a190-65fcd1ca1a63",
      slotId: placement,
    };

 
    try {
      const elevatedUpdate = auth.elevate(items.update);
      const elevatedInsert = auth.elevate(items.insert);

      try {
      
        await elevatedUpdate(COLLECTION, {
          _id: ID,
          placement: pluginPlacement,
        });
        console.log("Placement updated in DB successfully");
      } catch (err: any) {
       
        if (err.message?.includes("does not exist")) {
          await elevatedInsert(COLLECTION, {
            _id: ID,
            placement: pluginPlacement,
          });
          console.log("Placement inserted in DB successfully");
        } else {
          throw err;
        }
      }
    } catch (dbError: any) {
      console.error("Error storing placement in DB:", dbError);
      throw dbError;
    }

  
    const res = await dashboard.addSitePlugin(pluginId, {
      placement: pluginPlacement,
    });
    console.log("Response from site plugin:", res);

    return { success: true, data: res };
  } catch (exception: any) {
    console.error("Error in setPlace:", exception);
    return { success: false, error: exception.message };
  }
});
export const saveButtonCustomization = webMethod(
  Permissions.Anyone,
  async (buttonData: ButtonStyling) => {
    try {
      console.log(" Saving button customization:", buttonData);

      const COLLECTION = "@nehacodeyard9/request-for-quote/ButtonStylingConfig";
      const ID = "global";

      const elevatedGet = auth.elevate(items.get);
      const elevatedInsert = auth.elevate(items.insert);
      const elevatedUpdate = auth.elevate(items.update);

      try {
        await elevatedGet(COLLECTION, ID);

        await elevatedUpdate(COLLECTION, {
          _id: ID,
          config: buttonData,
        });

        console.log(" Button config updated");
      } catch {
        await elevatedInsert(COLLECTION, {
          _id: ID,
          config: buttonData,
        });

        console.log(" Button config inserted");
      }

      return {
        success: true,
        message: "Button customization saved successfully",
      };
    } catch (error: any) {
      console.error(" saveButtonCustomization error:", error);
      return { success: false, error: error.message };
    }
  },
);
export const toggleProductSelection = webMethod(
  Permissions.Anyone,
  async (product: { id: string; name: string; enable: boolean }) => {
    const { id, name, enable } = product;
    console.log("Toggling product:", id, enable);

    try {
      const elevatedQuery = auth.elevate(items.query);
      const elevatedInsert = auth.elevate(items.insert);
      const elevatedUpdate = auth.elevate(items.update);
   

      const result = await elevatedQuery("@nehacodeyard9/request-for-quote/ProductSelectionForQuote")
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
          await elevatedUpdate("@nehacodeyard9/request-for-quote/ProductSelectionForQuote", updatedObj);
          console.log("Product updated to enabled:", id, updatedObj);
        } else {
          await elevatedInsert("@nehacodeyard9/request-for-quote/ProductSelectionForQuote", {
            productId: id,
            productName: name,
            enabled: true,
          });
          console.log("Product inserted and enabled:", id);
        }
      } else {
        if (existing) {
          const updatedObj = {
            ...existing,
            enabled: false,
          };
          await elevatedUpdate("@nehacodeyard9/request-for-quote/ProductSelectionForQuote", updatedObj);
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
export const saveProducts = webMethod(
  Permissions.Anyone,
  async (product: { id: string; name: string; enable: boolean }) => {
    const { id, name, enable } = product;
    console.log("Id of the product is", id);
    try {
      const elevatedQuery = auth.elevate(items.query);
      const elevatedInsert = auth.elevate(items.insert);
      const elevatedUpdate = auth.elevate(items.update);
      const result = await elevatedQuery("@nehacodeyard9/request-for-quote/HidePrice")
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
          await elevatedUpdate("@nehacodeyard9/request-for-quote/HidePrice", updatedObj);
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
          await elevatedUpdate("@nehacodeyard9/request-for-quote/HidePrice", updatedObj);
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
export const getQuotes = webMethod(Permissions.Anyone, async () => {
  try {
    const elevatedQuery: any = auth.elevate(items.query);
    const result = await elevatedQuery("@nehacodeyard9/request-for-quote/Quotes").find();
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

      const currentItem = await items.get("@nehacodeyard9/request-for-quote/Quotes", id);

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
export const getProductSelections = webMethod(Permissions.Anyone, async () => {
  try {
    const elevatedQuery = auth.elevate(items.query);
    const result = await elevatedQuery("@nehacodeyard9/request-for-quote/ProductSelectionForQuote").find();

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
export const getProductStatus = webMethod(Permissions.Anyone, async () => {
  try {
    const elevatedQuery = auth.elevate(items.query);
    const result = await elevatedQuery("@nehacodeyard9/request-for-quote/HidePrice").find();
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
export const isProductEnabled = webMethod(
  Permissions.Anyone,
  async (productId: string) => {
    try {
      if (!productId) {
        return false;
      }

      const elevatedQuery = auth.elevate(items.query);
      const result = await elevatedQuery("@nehacodeyard9/request-for-quote/ProductSelectionForQuote")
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
export const loadButtonCustomization = webMethod(
  Permissions.Anyone,
  async () => {
    try {
      console.log("Loading Button Customization");

      const elevatedGet = auth.elevate(items.get);
      const result = await elevatedGet(
        "@nehacodeyard9/request-for-quote/ButtonStylingConfig",
        "global",
      );

      if (result) {
        console.log("Loaded button customization from DB:", result);
        return result;
      }

      console.log("Config document exists but is empty");
      return null;
    } catch (exception) {
      console.log("EXception is ", exception);
    }
  },
);
export const loadFieldConfig = webMethod(Permissions.Anyone, async () => {
  try {
    console.log("Loading field config");

    const elevatedGet = auth.elevate(items.get);
    const result = await elevatedGet("@nehacodeyard9/request-for-quote/QuoteFormFiledConfig", "global");

    if (result?.config) {
      console.log("Loaded config from DB:", result.config);
      return result.config;
    }

    console.log("Config document exists but is empty");
    return null;
  } catch (error: any) {
    console.log("No global config found yet");
  }
});
export const getFormCustomization = webMethod(Permissions.Anyone, async () => {
  try {
    console.log(" Loading form customization");

    const COLLECTION = "@nehacodeyard9/request-for-quote/QuoteDesignFormFieldConfig";
    const ID = "global";

    const elevatedGet = auth.elevate(items.get);

    try {
      const result = await elevatedGet(COLLECTION, ID);
      console.log(" Form config loaded:", result);
      return {
        success: true,
        data: result?.config as FormDesign | null,
      };
    } catch {
      console.log("No existing form config found");
      return {
        success: true,
        data: null,
        message: "No saved configuration found",
      };
    }
  } catch (error: any) {
    console.error(" getFormCustomization error:", error);
    return { success: false, error: error.message };
  }
});



export const createPluginSlotCollection = webMethod(
  Permissions.Admin,
  async () => {
    try {
      const elevatedCreateCollection = auth.elevate(
        collections.createDataCollection,
      );

      const collection = await elevatedCreateCollection({
        _id: "PluginSlotConfig",
        displayName: "PluginSlotConfig",
        fields: [
          {
            key: "selectedSlot",
            type: collections.Type.OBJECT,
            displayName: "Selected Slot",
          },
        ],
        permissions: {
          insert: collections.Role.ADMIN,
          read: collections.Role.ANYONE,
          update: collections.Role.ADMIN,
          remove: collections.Role.ADMIN,
        },
      });

      console.log(
        "PluginSlotConfig collection created successfully",
        collection,
      );
      return { success: true, collection };
    } catch (error: any) {
      if (
        error.message?.includes("already exists") ||
        error.code === "DATA_COLLECTION_ALREADY_EXISTS"
      ) {
        console.log(
          "PluginSlotConfig collection already exists — skipping creation.",
        );
        return { success: true, alreadyExists: true };
      }

      console.error("Create PluginSlotConfig collection error:", error);
      return { success: false, message: error.message };
    }
  },
);