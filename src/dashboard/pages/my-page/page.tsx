import React, { type FC, useEffect, useState } from "react";
import {
  Page,
  WixDesignSystemProvider,
  Card,
  Box,
  Text,
  Button,
  FormField,
  Input,
  Dropdown,
  ToggleSwitch,
  Divider,
} from "@wix/design-system";
import "@wix/design-system/styles.global.css";

import { saveButtonCustomization, loadButtonCustomization } from "../../../backend/crud-quotes.web";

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

const QuoteButtonSettingsPage: FC = () => {
  const [form, setForm] = useState<ButtonForm>({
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

  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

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

  const fetchButtonCustomization = async () => {
    setIsLoading(true);
    try {
      const response = await loadButtonCustomization();
      if (response?.data) {
        setForm({
          ...form,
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

  useEffect(() => {
    fetchButtonCustomization();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const result = await saveButtonCustomization(form);
      if (result.success) {
        // optional success toast
      }
    } catch (err) {
      console.error("Save failed", err);
    } finally {
      setIsSaving(false);
    }
  };

  const resetToDefault = () => {
    setForm({
      labelText: "Request a Quote",
      fontSize: 16,
      fontWeight: "normal",
      textColor: "#ffffff",
      bgColor: "#007bff",
      bgColor2: "#0056b3",
      useGradient: false,
      gradientDirection: "to right",
      borderWidth: 0,
      borderColor: "#000000",
      borderRadius: 4,
      shadowColor: "#000000",
      shadowBlur: 0,
      shadowOffsetX: 0,
      shadowOffsetY: 0,
      icon: "none",
      iconPosition: "left",
      buttonWidth: "auto",
      buttonHeight: "auto",
    });
  };

  return (
    <WixDesignSystemProvider features={{ newColorsBranding: true }}>
      <Page>
        <Page.Header
          title="Quote Button Customization"
          subtitle="Design and customize your quote request button with live preview"
          actionsBar={
            <Box gap="SP2">
              <Button
                size="small"
                priority="secondary"
                onClick={fetchButtonCustomization}
                disabled={isLoading || isSaving}
              >
                Reload
              </Button>
              <Button
                size="small"
                priority="secondary"
                onClick={resetToDefault}
                disabled={isLoading || isSaving}
              >
                Reset to Default
              </Button>
            </Box>
          }
        />

        <Page.Content>
          <Box padding="SP5" direction="vertical" gap="SP5">

            <Card>
              <Box padding="SP6" direction="vertical" gap="SP4">
                <Box direction="vertical" gap="SP2">
                  <Text size="medium" weight="bold">
                    Live Preview
                  </Text>
                  <Text size="small" secondary>
                    See your changes in real-time
                  </Text>
                </Box>

                <Divider />

                {isLoading ? (
                  <Box padding="120px" align="center">
                    <Text secondary>Loading current design...</Text>
                  </Box>
                ) : (
                  <Box
                    backgroundColor="#f9fafb"
                    borderRadius="12px"
                    padding="80px"
                    align="center"
                    style={{
                      background: "linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)",
                    }}
                  >
                    <button
                      style={{
                        background: form.useGradient
                          ? `linear-gradient(${form.gradientDirection}, ${form.bgColor}, ${form.bgColor2})`
                          : form.bgColor,
                        color: form.textColor,
                        borderRadius: `${form.borderRadius}px`,
                        border: `${form.borderWidth}px solid ${form.borderColor}`,
                        fontSize: `${form.fontSize}px`,
                        fontWeight: form.fontWeight,
                        padding: "14px 40px",
                        boxShadow: `${form.shadowOffsetX}px ${form.shadowOffsetY}px ${form.shadowBlur}px ${form.shadowColor}`,
                        cursor: "pointer",
                        transition: "all 0.2s ease",
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        minWidth: "180px",
                        width: form.buttonWidth === "auto" ? "auto" : `${form.buttonWidth}px`,
                        height: form.buttonHeight === "auto" ? "auto" : `${form.buttonHeight}px`,
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "translateY(-2px)";
                        e.currentTarget.style.boxShadow = `${form.shadowOffsetX}px ${form.shadowOffsetY + 2}px ${form.shadowBlur + 4}px ${form.shadowColor}`;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.boxShadow = `${form.shadowOffsetX}px ${form.shadowOffsetY}px ${form.shadowBlur}px ${form.shadowColor}`;
                      }}
                    >
                      {form.icon !== "none" && form.iconPosition === "left" && getIcon(form.icon)}
                      {form.labelText}
                      {form.icon !== "none" && form.iconPosition === "right" && getIcon(form.icon)}
                    </button>
                  </Box>
                )}
              </Box>
            </Card>

           
            <Card>
              <Box padding="SP6" direction="vertical" gap="SP5">
                <Box direction="vertical" gap="SP2">
                  <Text size="medium" weight="bold">
                    Customization Options
                  </Text>
                  <Text size="small" secondary>
                    Adjust button appearance, colors, and styling
                  </Text>
                </Box>

                <Divider />

                <Box
                  direction="horizontal"
                  gap="SP5"
                  style={{
                    overflowX: "auto",
                    paddingBottom: "16px",
                  }}
                >
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                      gap: "40px",
                      width: "100%",
                    }}
                  >
                
                    <Box direction="vertical" gap="SP4">
                      <Box
                        padding="SP3"
                        backgroundColor="#f9fafb"
                        borderRadius="8px"
                      >
                        <Text weight="bold" size="small">
                          📝 Text & Typography
                        </Text>
                      </Box>
                      <FormField label="Button Label">
                        <Input
                          value={form.labelText}
                          onChange={(e) => setForm({ ...form, labelText: e.target.value })}
                          disabled={isLoading || isSaving}
                          placeholder="Enter button text"
                        />
                      </FormField>
                      <FormField label="Font Size">
                        <Input
                          type="number"
                          value={form.fontSize}
                          onChange={(e) => setForm({ ...form, fontSize: Number(e.target.value) })}
                          disabled={isLoading || isSaving}
                          suffix="px"
                        />
                      </FormField>
                      <FormField label="Font Weight">
                        <Dropdown
                          options={[
                            { id: "normal", value: "Normal" },
                            { id: "bold", value: "Bold" },
                          ]}
                          selectedId={form.fontWeight}
                          onSelect={(opt) => setForm({ ...form, fontWeight: opt.id as string })}
                          disabled={isLoading || isSaving}
                        />
                      </FormField>
                      <FormField label="Text Color">
                        <Input
                          type="color"
                          value={form.textColor}
                          onChange={(e) => setForm({ ...form, textColor: e.target.value })}
                          disabled={isLoading || isSaving}
                        />
                      </FormField>
                    </Box>

                  
                    <Box direction="vertical" gap="SP4">
                      <Box
                        padding="SP3"
                        backgroundColor="#f9fafb"
                        borderRadius="8px"
                      >
                        <Text weight="bold" size="small">
                          🎨 Background & Colors
                        </Text>
                      </Box>
                      <FormField label="Use Gradient">
                        <ToggleSwitch
                          checked={form.useGradient}
                          onChange={() => setForm({ ...form, useGradient: !form.useGradient })}
                          disabled={isLoading || isSaving}
                        />
                      </FormField>
                      <FormField label={form.useGradient ? "Gradient Color 1" : "Background Color"}>
                        <Input
                          type="color"
                          value={form.bgColor}
                          onChange={(e) => setForm({ ...form, bgColor: e.target.value })}
                          disabled={isLoading || isSaving}
                        />
                      </FormField>
                      {form.useGradient && (
                        <>
                          <FormField label="Gradient Color 2">
                            <Input
                              type="color"
                              value={form.bgColor2}
                              onChange={(e) => setForm({ ...form, bgColor2: e.target.value })}
                              disabled={isLoading || isSaving}
                            />
                          </FormField>
                          <FormField label="Gradient Direction">
                            <Dropdown
                              options={[
                                { id: "to right", value: "→ Left to Right" },
                                { id: "to left", value: "← Right to Left" },
                                { id: "to bottom", value: "↓ Top to Bottom" },
                                { id: "to top", value: "↑ Bottom to Top" },
                                { id: "to bottom right", value: "↘ Diagonal Right" },
                                { id: "to bottom left", value: "↙ Diagonal Left" },
                              ]}
                              selectedId={form.gradientDirection}
                              onSelect={(opt) => setForm({ ...form, gradientDirection: opt.id as string })}
                              disabled={isLoading || isSaving}
                            />
                          </FormField>
                        </>
                      )}
                    </Box>

                    <Box direction="vertical" gap="SP4">
                      <Box
                        padding="SP3"
                        backgroundColor="#f9fafb"
                        borderRadius="8px"
                      >
                        <Text weight="bold" size="small">
                          ⬜ Border & Shape
                        </Text>
                      </Box>
                      <FormField label="Border Width">
                        <Input
                          type="number"
                          value={form.borderWidth}
                          onChange={(e) => setForm({ ...form, borderWidth: Number(e.target.value) })}
                          disabled={isLoading || isSaving}
                          suffix="px"
                        />
                      </FormField>
                      <FormField label="Border Color">
                        <Input
                          type="color"
                          value={form.borderColor}
                          onChange={(e) => setForm({ ...form, borderColor: e.target.value })}
                          disabled={isLoading || isSaving}
                        />
                      </FormField>
                      <FormField label="Corner Radius">
                        <Input
                          type="number"
                          value={form.borderRadius}
                          onChange={(e) => setForm({ ...form, borderRadius: Number(e.target.value) })}
                          disabled={isLoading || isSaving}
                          suffix="px"
                        />
                      </FormField>
                    </Box>

                    <Box direction="vertical" gap="SP4">
                      <Box
                        padding="SP3"
                        backgroundColor="#f9fafb"
                        borderRadius="8px"
                      >
                        <Text weight="bold" size="small">
                          ✨ Icon & Graphics
                        </Text>
                      </Box>
                      <FormField label="Icon">
                        <Dropdown
                          options={[
                            { id: "none", value: "No Icon" },
                            { id: "arrow", value: "→ Arrow" },
                            { id: "check", value: "✓ Check" },
                            { id: "star", value: "★ Star" },
                            { id: "heart", value: "♥ Heart" },
                            { id: "mail", value: "✉ Mail" },
                            { id: "cart", value: "🛒 Cart" },
                            { id: "user", value: "👤 User" },
                          ]}
                          selectedId={form.icon}
                          onSelect={(opt) => setForm({ ...form, icon: opt.id as string })}
                          disabled={isLoading || isSaving}
                        />
                      </FormField>
                      {form.icon !== "none" && (
                        <FormField label="Icon Position">
                          <Dropdown
                            options={[
                              { id: "left", value: "Left Side" },
                              { id: "right", value: "Right Side" },
                            ]}
                            selectedId={form.iconPosition}
                            onSelect={(opt) => setForm({ ...form, iconPosition: opt.id as string })}
                            disabled={isLoading || isSaving}
                          />
                        </FormField>
                      )}
                    </Box>

                 
                    <Box direction="vertical" gap="SP4">
                      <Box
                        padding="SP3"
                        backgroundColor="#f9fafb"
                        borderRadius="8px"
                      >
                        <Text weight="bold" size="small">
                          📏 Size & Shadow
                        </Text>
                      </Box>
                      <FormField label="Width">
                        <Input
                          type="number"
                          placeholder="Auto"
                          value={form.buttonWidth === "auto" ? "" : form.buttonWidth}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              buttonWidth: e.target.value ? Number(e.target.value) : "auto",
                            })
                          }
                          disabled={isLoading || isSaving}
                          suffix="px"
                        />
                      </FormField>
                      <FormField label="Height">
                        <Input
                          type="number"
                          placeholder="Auto"
                          value={form.buttonHeight === "auto" ? "" : form.buttonHeight}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              buttonHeight: e.target.value ? Number(e.target.value) : "auto",
                            })
                          }
                          disabled={isLoading || isSaving}
                          suffix="px"
                        />
                      </FormField>
                      <FormField label="Shadow Color">
                        <Input
                          type="color"
                          value={form.shadowColor}
                          onChange={(e) => setForm({ ...form, shadowColor: e.target.value })}
                          disabled={isLoading || isSaving}
                        />
                      </FormField>
                      <FormField label="Shadow Blur">
                        <Input
                          type="number"
                          value={form.shadowBlur}
                          onChange={(e) => setForm({ ...form, shadowBlur: Number(e.target.value) })}
                          disabled={isLoading || isSaving}
                          suffix="px"
                        />
                      </FormField>
                    </Box>
                  </div>
                </Box>

                <Divider />

             
                <Box direction="horizontal" gap="SP3" align="right">
                  <Button priority="secondary" onClick={handleSave} disabled={isSaving || isLoading}>
                    {isSaving ? "Saving..." : "Save Changes"}
                  </Button>
                </Box>
              </Box>
            </Card>
          </Box>
        </Page.Content>
      </Page>
    </WixDesignSystemProvider>
  );
};

export default QuoteButtonSettingsPage;