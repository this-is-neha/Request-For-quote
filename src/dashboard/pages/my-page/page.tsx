import React, { type FC, useState } from "react";
import { dashboard } from "@wix/dashboard";
import "../../../index.css"
import {
  saveButtonCustomization,
  loadButtonCustomization,
  saveFormCustomization,
  getFormCustomization,
  loadFieldConfig,
  saveFieldConfig,
} from "../../../backend/crud-quotes.web";


interface ButtonForm {
  labelText: string;
  fontSize: number;
  fontWeight: string;
  textColor: string;
  bgColor: string;
  bgColor2: string;
  useGradient: boolean;
  gradientDirection: string;
  borderRadius: number;
  borderWidth: number;
  borderColor: string;
  shadowColor: string;
  shadowBlur: number;
  shadowOffsetX: number;
  shadowOffsetY: number;
  icon: string;
  iconPosition: string;
  buttonWidth: number | "auto";
  buttonHeight: number | "auto";
}

interface FieldConfig {
  visible: boolean;
  width: "full" | "half";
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

type FieldVisibility = {
  name: boolean;
  email: boolean;
  phone: boolean;
  country: boolean;
  company: boolean;
  quantity: boolean;
  message: boolean;
};

const CombinedCustomizationPage: FC = () => {
  const [activeTab, setActiveTab] = useState<"button" | "form" | "fields">("button");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [buttonForm, setButtonForm] = useState<ButtonForm>({
    labelText: "Request Quote",
    fontSize: 15,
    fontWeight: "normal",
    textColor: "#ffffff",
    bgColor: "#0076ff",
    bgColor2: "#0073e6",
    useGradient: false,
    gradientDirection: "to right",
    borderRadius: 6,
    borderWidth: 0,
    borderColor: "#000000",
    shadowColor: "#00000040",
    shadowBlur: 6,
    shadowOffsetX: 0,
    shadowOffsetY: 3,
    icon: "none",
    iconPosition: "left",
    buttonWidth: "auto",
    buttonHeight: "auto",
  });

  const [formDesign, setFormDesign] = useState<FormDesign>({
    backgroundColor: "#ffffff",
    borderRadius: 8,
    borderColor: "#e0e0e0",
    padding: 40,
    formWidth: 650,
    titleText: "Request for Quote",
    titleColor: "#6366f1",
    titleFontSize: 32,
    labelColor: "#1f2937",
    labelFontSize: 13,
    inputBorderRadius: 4,
    inputBorderColor: "#d1d5db",
    inputHeight: 44,
    buttonBgColor: "#7c3aed",
    buttonTextColor: "#ffffff",
    buttonBorderRadius: 6,
    fields: {
      name: { visible: true, width: "half" },
      email: { visible: true, width: "half" },
      phone: { visible: true, width: "half" },
      country: { visible: true, width: "half" },
      company: { visible: true, width: "half" },
      quantity: { visible: true, width: "half" },
      message: { visible: true, width: "full" },
    },
  });

  const [fieldVisibility, setFieldVisibility] = useState<FieldVisibility>({
    name: true,
    email: true,
    phone: true,
    country: true,
    company: true,
    quantity: true,
    message: true,
  });

  
  const handleTabChange = async (tab: "button" | "form" | "fields") => {
    setActiveTab(tab);
    
  
    if (tab === "button" && buttonForm.labelText === "Request Quote") {
      await loadButtonData();
    } else if (tab === "form" && formDesign.titleText === "Request for Quote") {
      await loadFormData();
    } else if (tab === "fields") {
      await loadFieldData();
    }
  };

  const loadButtonData = async () => {
    setIsLoading(true);
    try {
      const response = await loadButtonCustomization();
      if (response?.data) {
        setButtonForm({
          ...buttonForm,
          ...response.data,
          buttonWidth: "auto",
          buttonHeight: "auto",
        });
      }
    } catch (err) {
      console.error("Failed to load button settings", err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadFormData = async () => {
    setIsLoading(true);
    try {
      const result = await getFormCustomization();
      if (result.success && result.data) {
        const validatedData: FormDesign = {
          ...formDesign,
          ...result.data,
          fields: {
            ...formDesign.fields,
            ...result.data.fields,
          },
        };
        setFormDesign(validatedData);
      }
    } catch (err) {
      console.error("Failed to load form settings", err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadFieldData = async () => {
    setIsLoading(true);
    try {
      const config = await loadFieldConfig();
      setFieldVisibility(config);
    } catch (error) {
      console.error("Failed to load field config:", error);
    } finally {
      setIsLoading(false);
    }
  };

 
  const handleSaveButton = async () => {
    setIsSaving(true);
    try {
      const result = await saveButtonCustomization(buttonForm);
      if (result.success) {
        alert("Button customization saved successfully!");
      }
    } catch (err) {
      console.error("Save failed", err);
      alert("Failed to save button customization");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveForm = async () => {
    setIsSaving(true);
    try {
      const result = await saveFormCustomization(formDesign);
      if (result.success) {
        alert("Form design saved successfully!");
      } else {
        throw new Error(result.error);
      }
    } catch (err) {
      console.error("Save failed", err);
      alert("Failed to save form design");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveFields = async () => {
    setIsSaving(true);
    try {
      const result = await saveFieldConfig(fieldVisibility);
      if (result.success) {
        alert("Field settings saved successfully!");
      } else {
        throw new Error(result.error);
      }
    } catch (error: any) {
      console.error("Save error:", error);
      alert(`Error: ${error.message}`);
    } finally {
      setIsSaving(false);
    }
  };


  const getIcon = (iconType: string) => {
    const icons: Record<string, string> = {
      arrow: "→",
      check: "✓",
      star: "★",
      heart: "♥",
      mail: "✉",
      cart: "🛒",
      user: "👤",
    };
    return icons[iconType] || "";
  };

  const fieldLabels: Record<keyof FormDesign["fields"], string> = {
    name: "Name",
    email: "Email",
    phone: "Phone",
    country: "Country",
    company: "Company",
    quantity: "Quantity",
    message: "Message",
  };

  const renderFormField = (key: keyof FormDesign["fields"], config: FieldConfig) => {
    const isTextarea = key === "message";
    const width = config.width === "full" ? "100%" : "calc(50% - 9px)";

    return (
      <div key={key} style={{ width, minWidth: config.width === "half" ? "200px" : undefined }}>
        <label
          style={{
            color: formDesign.labelColor,
            fontSize: `${formDesign.labelFontSize}px`,
            fontWeight: "500",
            display: "block",
            marginBottom: "6px",
          }}
        >
          {fieldLabels[key]}
        </label>
        {isTextarea ? (
          <textarea
            placeholder={`Enter your ${fieldLabels[key].toLowerCase()}`}
            rows={4}
            style={{
              background: "#ffffff",
              color: "#111827",
              borderRadius: `${formDesign.inputBorderRadius}px`,
              border: `1px solid ${formDesign.inputBorderColor}`,
              fontSize: 14,
              padding: "12px",
              outline: "none",
              width: "100%",
              fontFamily: "inherit",
              resize: "vertical",
              boxSizing: "border-box",
            }}
          />
        ) : key === "country" ? (
          <select
            style={{
              background: "#ffffff",
              color: "#111827",
              borderRadius: `${formDesign.inputBorderRadius}px`,
              border: `1px solid ${formDesign.inputBorderColor}`,
              fontSize: 14,
              height: `${formDesign.inputHeight}px`,
              padding: "0 12px",
              outline: "none",
              width: "100%",
              boxSizing: "border-box",
            }}
          >
            <option value="">Select country</option>
            <option value="us">United States</option>
            <option value="uk">United Kingdom</option>
            <option value="ca">Canada</option>
          </select>
        ) : (
          <input
            placeholder={`Enter your ${fieldLabels[key].toLowerCase()}`}
            type={key === "quantity" ? "number" : "text"}
            style={{
              background: "#ffffff",
              color: "#111827",
              borderRadius: `${formDesign.inputBorderRadius}px`,
              border: `1px solid ${formDesign.inputBorderColor}`,
              fontSize: 14,
              height: `${formDesign.inputHeight}px`,
              padding: "0 12px",
              outline: "none",
              width: "100%",
              boxSizing: "border-box",
            }}
          />
        )}
      </div>
    );
  };

  const visibleFieldCount = Object.values(fieldVisibility).filter(Boolean).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
    
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200/60 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => dashboard.navigate({ pageId: "YOUR_DASHBOARD_PAGE_ID" })}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <svg className="w-6 h-6 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
                  Quote System Customization
                </h1>
                <p className="text-slate-600 mt-1 text-sm">
                  Configure your button, form design, and field settings
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
      
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200/60 overflow-hidden mb-6">
          <div className="flex border-b border-slate-200">
            <button
              onClick={() => handleTabChange("button")}
              className={`flex-1 px-6 py-4 font-medium transition-all ${
                activeTab === "button"
                  ? "bg-blue-50 text-blue-600 border-b-2 border-blue-600"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              🎨 Button Customization
            </button>
            <button
              onClick={() => handleTabChange("form")}
              className={`flex-1 px-6 py-4 font-medium transition-all ${
                activeTab === "form"
                  ? "bg-blue-50 text-blue-600 border-b-2 border-blue-600"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              📝 Form Design
            </button>
            <button
              onClick={() => handleTabChange("fields")}
              className={`flex-1 px-6 py-4 font-medium transition-all ${
                activeTab === "fields"
                  ? "bg-blue-50 text-blue-600 border-b-2 border-blue-600"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              ⚙️ Field Settings
            </button>
          </div>
        </div>

       
        {isLoading ? (
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200/60 p-20 text-center">
            <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-600">Loading settings...</p>
          </div>
        ) : (
          <>
        
            {activeTab === "button" && (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl shadow-lg border border-slate-200/60 overflow-hidden">
                  <div className="p-8">
                    <h2 className="text-xl font-bold text-slate-900 mb-2">Live Preview</h2>
                    <p className="text-sm text-slate-600 mb-6">See your button changes in real-time</p>
                    <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl p-20 flex items-center justify-center">
                      <button
                        style={{
                          background: buttonForm.useGradient
                            ? `linear-gradient(${buttonForm.gradientDirection}, ${buttonForm.bgColor}, ${buttonForm.bgColor2})`
                            : buttonForm.bgColor,
                          color: buttonForm.textColor,
                          borderRadius: `${buttonForm.borderRadius}px`,
                          border: `${buttonForm.borderWidth}px solid ${buttonForm.borderColor}`,
                          fontSize: `${buttonForm.fontSize}px`,
                          fontWeight: buttonForm.fontWeight,
                          padding: "14px 40px",
                          boxShadow: `${buttonForm.shadowOffsetX}px ${buttonForm.shadowOffsetY}px ${buttonForm.shadowBlur}px ${buttonForm.shadowColor}`,
                          cursor: "pointer",
                          transition: "all 0.2s ease",
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          minWidth: "180px",
                          width: buttonForm.buttonWidth === "auto" ? "auto" : `${buttonForm.buttonWidth}px`,
                          height: buttonForm.buttonHeight === "auto" ? "auto" : `${buttonForm.buttonHeight}px`,
                        }}
                      >
                        {buttonForm.icon !== "none" && buttonForm.iconPosition === "left" && getIcon(buttonForm.icon)}
                        {buttonForm.labelText}
                        {buttonForm.icon !== "none" && buttonForm.iconPosition === "right" && getIcon(buttonForm.icon)}
                      </button>
                    </div>
                  </div>
                </div>

              
                <div className="bg-white rounded-2xl shadow-lg border border-slate-200/60 overflow-hidden">
                  <div className="p-8">
                    <h2 className="text-xl font-bold text-slate-900 mb-6">Customization Options</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                     
                      <div className="space-y-4">
                        <div className="bg-slate-50 rounded-lg p-3 mb-4">
                          <h3 className="font-semibold text-sm">📝 Text & Typography</h3>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">Button Label</label>
                          <input
                            type="text"
                            value={buttonForm.labelText}
                            onChange={(e) => setButtonForm({ ...buttonForm, labelText: e.target.value })}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            disabled={isSaving}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">Font Size (px)</label>
                          <input
                            type="number"
                            value={buttonForm.fontSize}
                            onChange={(e) => setButtonForm({ ...buttonForm, fontSize: Number(e.target.value) })}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            disabled={isSaving}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">Text Color</label>
                          <input
                            type="color"
                            value={buttonForm.textColor}
                            onChange={(e) => setButtonForm({ ...buttonForm, textColor: e.target.value })}
                            className="w-full h-10 rounded-lg cursor-pointer"
                            disabled={isSaving}
                          />
                        </div>
                      </div>

                     
                      <div className="space-y-4">
                        <div className="bg-slate-50 rounded-lg p-3 mb-4">
                          <h3 className="font-semibold text-sm">🎨 Background & Colors</h3>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={buttonForm.useGradient}
                            onChange={() => setButtonForm({ ...buttonForm, useGradient: !buttonForm.useGradient })}
                            className="w-4 h-4"
                            disabled={isSaving}
                          />
                          <label className="text-sm text-slate-700">Use Gradient</label>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">
                            {buttonForm.useGradient ? "Gradient Color 1" : "Background Color"}
                          </label>
                          <input
                            type="color"
                            value={buttonForm.bgColor}
                            onChange={(e) => setButtonForm({ ...buttonForm, bgColor: e.target.value })}
                            className="w-full h-10 rounded-lg cursor-pointer"
                            disabled={isSaving}
                          />
                        </div>
                        {buttonForm.useGradient && (
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Gradient Color 2</label>
                            <input
                              type="color"
                              value={buttonForm.bgColor2}
                              onChange={(e) => setButtonForm({ ...buttonForm, bgColor2: e.target.value })}
                              className="w-full h-10 rounded-lg cursor-pointer"
                              disabled={isSaving}
                            />
                          </div>
                        )}
                      </div>

                    
                      <div className="space-y-4">
                        <div className="bg-slate-50 rounded-lg p-3 mb-4">
                          <h3 className="font-semibold text-sm">⬜ Border & Shadow</h3>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">Border Radius (px)</label>
                          <input
                            type="number"
                            value={buttonForm.borderRadius}
                            onChange={(e) => setButtonForm({ ...buttonForm, borderRadius: Number(e.target.value) })}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            disabled={isSaving}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">Shadow Blur (px)</label>
                          <input
                            type="number"
                            value={buttonForm.shadowBlur}
                            onChange={(e) => setButtonForm({ ...buttonForm, shadowBlur: Number(e.target.value) })}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            disabled={isSaving}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 flex justify-end gap-4">
                      <button
                        onClick={handleSaveButton}
                        disabled={isSaving}
                        className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-xl font-medium shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40 hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isSaving ? "Saving..." : "Save Button Settings"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

         
            {activeTab === "form" && (
              <div className="space-y-6">
            
                <div className="bg-white rounded-2xl shadow-lg border border-slate-200/60 overflow-hidden">
                  <div className="p-8">
                    <h2 className="text-xl font-bold text-slate-900 mb-2">Live Preview</h2>
                    <p className="text-sm text-slate-600 mb-6">See your form design in real-time</p>
                    <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl p-20 flex items-center justify-center overflow-x-auto">
                      <div
                        style={{
                          backgroundColor: formDesign.backgroundColor,
                          borderRadius: `${formDesign.borderRadius}px`,
                          border: `2px solid ${formDesign.borderColor}`,
                          padding: `${formDesign.padding}px`,
                          width: `${formDesign.formWidth}px`,
                          maxWidth: "100%",
                          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                        }}
                      >
                        <h2
                          style={{
                            color: formDesign.titleColor,
                            fontSize: `${formDesign.titleFontSize}px`,
                            fontWeight: "bold",
                            marginBottom: "24px",
                            marginTop: 0,
                            textAlign: "center",
                          }}
                        >
                          {formDesign.titleText}
                        </h2>

                        <div style={{ display: "flex", flexWrap: "wrap", gap: "18px" }}>
                          {Object.entries(formDesign.fields)
                            .filter(([_, config]) => config.visible)
                            .map(([key, config]) => renderFormField(key as keyof FormDesign["fields"], config))}
                        </div>

                        <div style={{ display: "flex", justifyContent: "center", marginTop: "24px" }}>
                          <button
                            style={{
                              padding: "12px 32px",
                              borderRadius: `${formDesign.buttonBorderRadius}px`,
                              border: "none",
                              backgroundColor: formDesign.buttonBgColor,
                              color: formDesign.buttonTextColor,
                              cursor: "pointer",
                              fontWeight: 600,
                              fontSize: 15,
                            }}
                          >
                            Submit
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-lg border border-slate-200/60 overflow-hidden">
                  <div className="p-8">
                    <h2 className="text-xl font-bold text-slate-900 mb-6">Form Styling Options</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                   
                      <div className="space-y-4">
                        <div className="bg-slate-50 rounded-lg p-3 mb-4">
                          <h3 className="font-semibold text-sm">📦 Form Container</h3>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">Width (px)</label>
                          <input
                            type="number"
                            value={formDesign.formWidth}
                            onChange={(e) => setFormDesign({ ...formDesign, formWidth: Number(e.target.value) || 400 })}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            disabled={isSaving}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">Background Color</label>
                          <input
                            type="color"
                            value={formDesign.backgroundColor}
                            onChange={(e) => setFormDesign({ ...formDesign, backgroundColor: e.target.value })}
                            className="w-full h-10 rounded-lg cursor-pointer"
                            disabled={isSaving}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">Border Radius (px)</label>
                          <input
                            type="number"
                            value={formDesign.borderRadius}
                            onChange={(e) => setFormDesign({ ...formDesign, borderRadius: Number(e.target.value) })}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            disabled={isSaving}
                          />
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="bg-slate-50 rounded-lg p-3 mb-4">
                          <h3 className="font-semibold text-sm">📝 Title Styling</h3>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">Title Text</label>
                          <input
                            type="text"
                            value={formDesign.titleText}
                            onChange={(e) => setFormDesign({ ...formDesign, titleText: e.target.value })}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            disabled={isSaving}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">Title Color</label>
                          <input
                            type="color"
                            value={formDesign.titleColor}
                            onChange={(e) => setFormDesign({ ...formDesign, titleColor: e.target.value })}
                            className="w-full h-10 rounded-lg cursor-pointer"
                            disabled={isSaving}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">Font Size (px)</label>
                          <input
                            type="number"
                            value={formDesign.titleFontSize}
                            onChange={(e) => setFormDesign({ ...formDesign, titleFontSize: Number(e.target.value) })}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            disabled={isSaving}
                          />
                        </div>
                      </div>

                   
                      <div className="space-y-4">
                        <div className="bg-slate-50 rounded-lg p-3 mb-4">
                          <h3 className="font-semibold text-sm">✏️ Input Fields</h3>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">Border Radius (px)</label>
                          <input
                            type="number"
                            value={formDesign.inputBorderRadius}
                            onChange={(e) => setFormDesign({ ...formDesign, inputBorderRadius: Number(e.target.value) })}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            disabled={isSaving}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">Border Color</label>
                          <input
                            type="color"
                            value={formDesign.inputBorderColor}
                            onChange={(e) => setFormDesign({ ...formDesign, inputBorderColor: e.target.value })}
                            className="w-full h-10 rounded-lg cursor-pointer"
                            disabled={isSaving}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 flex justify-end gap-4">
                      <button
                        onClick={handleSaveForm}
                        disabled={isSaving}
                        className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-xl font-medium shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40 hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isSaving ? "Saving..." : "Save Form Design"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "fields" && (
              <div className="bg-white rounded-2xl shadow-lg border border-slate-200/60 overflow-hidden">
                <div className="p-8">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">Field Settings</h2>
                      <p className="text-sm text-slate-600 mt-1">Configure which fields to display in your form</p>
                    </div>
                    <div className="bg-blue-50 px-4 py-2 rounded-lg">
                      <span className="text-sm font-semibold text-blue-700">
                        Visible: {visibleFieldCount} / 7
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {Object.entries(fieldVisibility).map(([key, isVisible]) => (
                      <div
                        key={key}
                        className="border-2 border-slate-200 rounded-xl p-4 hover:border-blue-300 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-semibold text-slate-900 capitalize">{key}</h3>
                            <p className="text-sm text-slate-600">
                              {key === "message" ? "Text area for longer messages" : `${key.charAt(0).toUpperCase() + key.slice(1)} input field`}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-slate-500">{isVisible ? "Show" : "Hide"}</span>
                            <button
                              onClick={() =>
                                setFieldVisibility({
                                  ...fieldVisibility,
                                  [key]: !isVisible,
                                })
                              }
                              disabled={isSaving}
                              className={`relative w-14 h-8 rounded-full transition-all duration-300 ${
                                isVisible ? "bg-gradient-to-r from-blue-500 to-indigo-500" : "bg-slate-300"
                              }`}
                            >
                              <span
                                className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full shadow-md transition-transform duration-300 ${
                                  isVisible ? "translate-x-6" : "translate-x-0"
                                }`}
                              />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-8 flex justify-end gap-4">
                    <button
                      onClick={handleSaveFields}
                      disabled={isSaving}
                      className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-xl font-medium shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40 hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSaving ? "Saving..." : "Save Field Settings"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default CombinedCustomizationPage;