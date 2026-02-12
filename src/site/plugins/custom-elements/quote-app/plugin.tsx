import React, { FC, useEffect, useState } from "react";
import ReactDOM from "react-dom";
import reactToWebComponent from "react-to-webcomponent";
import styles from "./plugin.module.css";
import "../../../../../../inquiry/src/index.css";
import { AArrowDown, Plus, BlendIcon, type LucideIcon } from "lucide-react";
import { plugins } from "@wix/site-plugins";
import { onSitePluginInit } from "./site";
import {
  submitQuote,
  loadFieldConfig,
  isProductEnabled,
  getFormCustomization,
  loadButtonCustomization,
  getProductStatus,
} from "../../../../backend/crud-quotes.web";

interface UserDetailField {
  enabled?: boolean;
  required?: boolean;
}

interface CustomQuestionOption {
  id: string;
  label: string;
  value: string;
}

interface CustomQuestion {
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
  options?: CustomQuestionOption[];
}

interface FormFields {
  isExpandedByDefault: boolean;
  isCollapsed: boolean;
  showHeading: boolean;
  headingText: string;
  userDetails: Record<string, UserDetailField>;
  submitButton: { text: string };
  customQuestions: CustomQuestion[];
}

type Props = { productId?: string };

const CustomElement: FC<Props> = ({ productId }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formConfig, setFormConfig] = useState<FormFields | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isProductAllowed, setIsProductAllowed] = useState(false);
  const [customFormStyle, setCustomFormStyle] = useState<any>(null);
  const [isLoadingStyle, setIsLoadingStyle] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [buttonHovered, setButtonHovered] = useState(false);
  const [buttonStyling, setButtonStyling] = useState<any>(null);
  const ICON_MAP: Record<string, LucideIcon> = {
    Plus,
    "Down Arrow": AArrowDown,
    "Blend Icon": BlendIcon,
  };
  useEffect(() => {
    const fetch = async () => {
      try {
        console.log("neha");
        const res = await onSitePluginInit();
        console.log("response form site  ", res);
      } catch (exception) {
        console.log("errr is ", exception);
      }
      fetch();
    };
  }, []);

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const config = await loadFieldConfig();
        console.log("Form config", config);
        setFormConfig(config);
      } catch (err) {
        console.error("Failed to load form config", err);
      }
    };
    fetchConfig();
  }, []);

  useEffect(() => {
    if (!productId) return;
    const checkProduct = async () => {
      try {
        const enabled = await isProductEnabled(productId);
        setIsProductAllowed(enabled);
      } catch {
        setIsProductAllowed(false);
      }
    };
    checkProduct();
  }, [productId]);
  useEffect(() => {
    const getButtonCustom = async () => {
      try {
        const response = await loadButtonCustomization();
        console.log("Buttin Custmization laoded", response);
         console.log("button styling is ", response?.config);
        setButtonStyling(response?.config);
      
      } catch (err) {
        console.log("Exeption is", err);
      }
    };
    getButtonCustom();
  }, []);

  useEffect(() => {
    const getFormCustom = async () => {
      try {
        const response = await getFormCustomization();
        setCustomFormStyle(response.data);
        console.log("response of form Custom is", response);
      } catch (exception) {
        console.log("exception is ", exception);
      } finally {
        setIsLoadingStyle(false);
      }
    };
    getFormCustom();
  }, []);

  useEffect(() => {
    if (formConfig?.isExpandedByDefault) {
      setIsOpen(true);
    }
  }, [formConfig]);

  if (productId && !(window as any)["priceHideCheckDone"]) {
    (window as any)["priceHideCheckDone"] = true;
    const checkAndHidePrice = async () => {
      try {
        console.log(
          "checkinf is teh hide price and cart in the product is enabled :",
          productId,
        );

        const response = await getProductStatus();
        console.log("Response for status:", response);

        const shouldHide =
          response?.success && response?.selections?.[productId] === true;

        if (shouldHide) {
          console.log(`hiding price and add to cart and buy now  ${productId}`);
          const priceSelectors = ['[class*="price"]'];

          priceSelectors.forEach((sel) => {
            document.querySelectorAll(sel).forEach((el) => {
              (el as HTMLElement).style.display = "none";
            });
          });
          const cartSelectors = [
            '[class*="add-to-cart"]',
            '[class*="buy-now"]',
          ];

          const applyHide = (selectors: any) => {
            selectors.forEach((sel: any) => {
              const elements = document.querySelectorAll(sel);
              elements.forEach((el) => {
                el.style.display = "none";
                el.style.visibility = "hidden";
              });
            });
          };
          applyHide(cartSelectors);
          setTimeout(() => {
            applyHide(cartSelectors);
            console.log("Retry hide for Add to Cart ");
          }, 1500);

          console.log("Hide commands for price and  buttons sent");
        } else {
          console.log("No hide needed all visible");
        }
      } catch (err) {
        console.error("Error during hide check:", err);
      }
    };
    checkAndHidePrice();
  }

  if (!isProductAllowed || !formConfig || isLoadingStyle || !customFormStyle) {
    return null;
  }
  const buttonRegular = buttonStyling?.regular;
  const buttonHover = buttonStyling?.hover;
  const buttonRegualrStyle: React.CSSProperties = {};
  const buttonHoverStyle: React.CSSProperties = {};

  switch (buttonRegular?.buttonStyle) {
    case "filled":
      buttonRegualrStyle.backgroundColor = buttonRegular?.backgroundColor;
      buttonRegualrStyle.borderColor = buttonRegular?.borderColor;
      buttonRegualrStyle.color = buttonRegular?.textColor;
      buttonRegualrStyle.borderRadius = buttonRegular?.cornerRadius;
      break;
    case "underline":
      buttonRegualrStyle.color = buttonRegular?.textColor;
      buttonRegualrStyle.textDecoration = "underline";
      buttonRegualrStyle.borderStyle = "none";

      break;
    case "italic":
      buttonRegualrStyle.color = buttonRegular?.textColor;
      buttonRegualrStyle.fontStyle = "italic";
      buttonRegualrStyle.borderStyle = "none";

      break;
  }
  if (buttonHovered && buttonHover) {
    switch (buttonHover.buttonStyle) {
      case "filled":
        buttonHoverStyle.backgroundColor = buttonHover.backgroundColor;
        buttonHoverStyle.borderColor = buttonHover.borderColor;
        buttonHoverStyle.color = buttonHover.textColor;
        buttonHoverStyle.borderRadius = buttonHover?.cornerRadius;
        break;
      case "underline":
        buttonHoverStyle.color = buttonHover.textColor;
        buttonHoverStyle.textDecoration = "underline";
        buttonRegualrStyle.borderStyle = "none";

        break;
      case "italic":
        buttonHoverStyle.color = buttonHover.textColor;
        buttonHoverStyle.fontStyle = "italic";
        buttonRegualrStyle.borderStyle = "none";

        break;
    }
  }
  const regular = customFormStyle?.FormButton?.regular;
  const buttonStyles: React.CSSProperties = {};
  const hoverStyles: React.CSSProperties = {};
  const hover = customFormStyle?.FormButton?.hover;
  switch (regular?.buttonStyle) {
    case "filled":
      buttonStyles.backgroundColor = regular?.backgroundColor;
      buttonStyles.borderColor = regular?.borderColor;
      buttonStyles.color = regular?.textColor;
      buttonStyles.borderRadius = regular.cornerRadius;
      break;
    case "underline":
      buttonStyles.color = regular?.textColor;
      buttonStyles.textDecoration = "underline";
      buttonRegualrStyle.borderStyle = "none";
      break;
    case "italic":
      buttonStyles.color = regular?.textColor;
      buttonStyles.fontStyle = "italic";
      buttonRegualrStyle.borderStyle = "none";
      break;
  }
  if (isHovered && hover) {
    switch (hover.buttonStyle) {
      case "filled":
        hoverStyles.backgroundColor = hover.backgroundColor;
        hoverStyles.borderColor = hover.borderColor;
        hoverStyles.color = hover.textColor;
        hoverStyles.borderRadius = hover.cornerRadius;
        break;
      case "underline":
        hoverStyles.color = hover.textColor;
        hoverStyles.borderColor = hover.borderColor;
        hoverStyles.textDecoration = "underline";
        break;
      case "italic":
        hoverStyles.color = hover.textColor;
        hoverStyles.borderColor = hover.borderColor;
        hoverStyles.fontStyle = "italic";
        break;
    }
  }

  const handleChange = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value });
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formConfig) return;
    try {
      setIsSubmitting(true);
      const response = await submitQuote({ ...formData, productId });
      console.log("response from submit is", response);
      setFormData({});
      setIsOpen(false);
    } catch {
      setErrors({ submit: "Submission failed" });
    } finally {
      setIsSubmitting(false);
    }
  };
  const renderField = (fieldName: string, rules: UserDetailField) => {
    if (!rules.enabled) return null;
    const type =
      fieldName === "name"
        ? "text"
        : fieldName === "email"
          ? "email"
          : fieldName === "phone"
            ? "tel"
            : fieldName === "quantity"
              ? "number"
              : fieldName === "message"
                ? "textarea"
                : "text";

    return (
      <div key={fieldName} className="flex p-2 ">
        <label
          style={{
            color: customFormStyle?.FieldStyling?.labelColor,
            fontSize: customFormStyle?.FieldStyling?.labelFontSize,
          }}
        >
          {fieldName} {rules.required && "*"}
        </label>
        {type === "textarea" ? (
          <textarea
            value={formData[fieldName] || ""}
            onChange={(e) => handleChange(fieldName, e.target.value)}
            style={{
              borderColor: customFormStyle?.FieldStyling?.inputBorderColor,
              borderRadius: customFormStyle?.FieldStyling?.inputCornerRadius,
            }}
            className="border  p-4 w-1/2 h-[40px] "
          />
        ) : (
          <input
            type={type}
            value={formData[fieldName] || ""}
            onChange={(e) => {
              let value = e.target.value;
              if (fieldName === "phone") value = value.replace(/\D/g, "");
              handleChange(fieldName, value);
            }}
            style={{
              borderColor: customFormStyle?.FieldStyling?.inputBorderColor,
              borderRadius: customFormStyle?.FieldStyling?.inputCornerRadius,
            }}
            className="border p-2 w-1/2"
          />
        )}
        {errors[fieldName] && (
          <div className={styles.errorText}>{errors[fieldName]}</div>
        )}
      </div>
    );
  };
  const renderCustomQuestion = (q: CustomQuestion) => {
    const value = formData[q.id];
    if (
      q.answerType === "text" ||
      q.answerType === "email" ||
      q.answerType === "number" ||
      q.answerType === "tel"
    ) {
      return (
        <div key={q.id} className="flex  items-center gap-x-6">
          <label
            style={{
              color: customFormStyle?.FieldStyling?.labelColor,
              fontSize: customFormStyle?.FieldStyling?.labelFontSize,
            }}
          >
            {q.label} {q.required && "*"}
          </label>
          <input
            type={q.answerType}
            value={value || ""}
            onChange={(e) => handleChange(q.id, e.target.value)}
            style={{
              borderColor: customFormStyle?.FieldStyling?.inputBorderColor,
              borderRadius: customFormStyle?.FieldStyling?.inputCornerRadius,
            }}
            className="border px-3 py-2 w-1/2"
          />
        </div>
      );
    }
    if (q.answerType === "textarea") {
      return (
        <div key={q.id} style={{ padding: 12 }}>
          <label
            style={{
              color: customFormStyle?.FieldStyling?.labelColor,
              fontSize: customFormStyle?.FieldStyling?.labelFontSize,
            }}
          >
            {q.label} {q.required && "*"}
          </label>
          <textarea
            value={value || ""}
            onChange={(e) => handleChange(q.id, e.target.value)}
            style={{
              borderColor: customFormStyle?.FieldStyling?.inputBorderColor,
              borderRadius: customFormStyle?.FieldStyling?.inputCornerRadius,
            }}
            className="border"
          />
        </div>
      );
    }

    if (q.answerType === "checkboxes" || q.answerType === "radio") {
      return (
        <div key={q.id} style={{ padding: 12 }}>
          <label
            style={{
              color: customFormStyle?.FieldStyling?.labelColor,
              fontSize: customFormStyle?.FieldStyling?.labelFontSize,
            }}
          >
            {q.label} {q.required && "*"}
          </label>
          {q.options?.map((opt) => (
            <div key={opt.id}>
              <input
                type={q.answerType === "checkboxes" ? "checkbox" : "radio"}
                name={q.id}
                checked={
                  q.answerType === "checkboxes"
                    ? Array.isArray(value) && value.includes(opt.value)
                    : value === opt.value
                }
                onChange={(e) => {
                  if (q.answerType === "checkboxes") {
                    const arr = Array.isArray(value) ? [...value] : [];
                    if (e.target.checked) arr.push(opt.value);
                    else arr.splice(arr.indexOf(opt.value), 1);
                    handleChange(q.id, arr);
                  } else {
                    handleChange(q.id, opt.value);
                  }
                }}
              />
              {opt.label}
            </div>
          ))}
        </div>
      );
    }

    return null;
  };

  const FormContent = (
    <form
      onSubmit={handleSubmit}
      className="p-6 border"
      style={{
        backgroundColor: customFormStyle?.FormStyling?.backgroundColor,
        borderColor: customFormStyle?.FormStyling?.borderColor,
        borderRadius: customFormStyle?.FormStyling?.cornerRadius,
      }}
    >
      {formConfig.showHeading && (
        <h2
          style={{
            color: customFormStyle?.FormStyling?.titleColor,
            fontSize: customFormStyle?.FormStyling?.titleFontSize,
          }}
        >
          {formConfig.headingText}
        </h2>
      )}

      {Object.entries(formConfig.userDetails).map(([f, r]) =>
        renderField(f, r),
      )}

      {formConfig.customQuestions.map(renderCustomQuestion)}

      {errors.submit && <div className={styles.errorText}>{errors.submit}</div>}

      <button
        type="submit"
        disabled={isSubmitting}
        style={{
          ...buttonStyles,
          ...hoverStyles,
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="inline-flex text-xl p-2   "
      >
        {customFormStyle.FormButton?.regular?.icon?.enabled &&
          (() => {
            const iconConfig = isHovered
              ? customFormStyle?.FormButton?.hover?.icon
              : customFormStyle?.FormButton?.regular?.icon;

            const Icon = ICON_MAP[iconConfig.selectedId];

            return Icon ? (
              <Icon size={18} style={{ color: iconConfig.iconColor }} />
            ) : null;
          })()}
        {isSubmitting
          ? "Submitting..."
          : customFormStyle?.FormButton?.buttonText || "Submit"}
      </button>
    </form>
  );

  return (
    <>
      {!formConfig.isExpandedByDefault && (
        <button
          className="text-blue-400  p-2 flex text-xl"
          onClick={() => setIsOpen(true)}
          style={{
            ...buttonHoverStyle,
            ...buttonRegualrStyle,
          }}
          onMouseEnter={() => setButtonHovered(true)}
          onMouseLeave={() => setButtonHovered(false)}
        >
          {buttonStyling.regular.icon.enabled &&
            (() => {
              const iconConfig = buttonHovered
                ? buttonStyling?.hover?.icon
                : buttonStyling?.regular?.icon;

              // if (!iconConfig?.enabled) return null;
              const Icon = ICON_MAP[iconConfig.selectedId];
              return Icon ? (
                <Icon size={18} style={{ color: iconConfig.iconColor }} />
              ) : null;
            })()}
          {formConfig.submitButton.text || "Request for Quote"}
        </button>
      )}
      {formConfig.isExpandedByDefault && FormContent}
      {!formConfig.isExpandedByDefault &&
        isOpen &&
        ReactDOM.createPortal(
          <div className={styles.modalOverlay} onClick={() => setIsOpen(false)}>
            <div
              className={styles.modalContent}
              onClick={(e) => e.stopPropagation()}
            >
              {FormContent}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
};

export default reactToWebComponent(CustomElement, React, ReactDOM as any, {
  props: ["productId"],
});
