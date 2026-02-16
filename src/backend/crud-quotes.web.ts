import { items, permissions } from "@wix/data";
import { webMethod, Permissions } from "@wix/web-methods";
import { auth } from "@wix/essentials";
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
export const setPlace = webMethod(Permissions.Anyone, async (placement) => {
  const pluginId = "0c388981-0e9a-47f3-8aff-a1267b4f7b67";
  console.log("Placement received is", placement);

  const pluginPlacement = {
    appDefinitionId: "a0c68605-c2e7-4c8d-9ea1-767f9770e087",
    widgetId: "6a25b678-53ec-4b37-a190-65fcd1ca1a63",
    slotId: placement,
  };

  const elevatedAddSitePlugin = auth.elevate(dashboard.addSitePlugin);
  const res = await elevatedAddSitePlugin(pluginId, {
    placement: pluginPlacement,
  })
    .then(() => {
      console.log("Plugin added successfully");
    })
    .catch((error) => {
      console.error("Error adding plugin:", error);
    });

  console.log("Response from site plugin:", res);

  return { success: true, data: res };
});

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
    const result = await elevatedGet(
      "@nehacodeyard9/request-for-quote/QuoteFormFiledConfig",
      "global",
    );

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

    const COLLECTION =
      "@nehacodeyard9/request-for-quote/QuoteDesignFormFieldConfig";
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
export const saveFormCustomization = webMethod(
  Permissions.Anyone,
  async (formData: Styling) => {
    try {
      const COLLECTION =
        "@nehacodeyard9/request-for-quote/QuoteDesignFormFieldConfig";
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
      const COLLECTION =
        "@nehacodeyard9/request-for-quote/QuoteFormFiledConfig";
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
