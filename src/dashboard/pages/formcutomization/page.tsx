import React, { type FC, useState } from "react";
import {
  saveButtonCustomization,
  saveFieldConfig,
  saveFormCustomization,
} from "../../../backend/crud-quotes.web";
import "../../../index.css";
import { AArrowDown, Plus, BlendIcon, Star } from "lucide-react";
import { dashboard } from "@wix/dashboard";
import { applyPluginSettings } from "../../../backend/quotes.web";
const RequestQuoteSettings: FC = () => {
  interface FormFields {
    isExpandedByDefault: boolean;
    isCollapsed: boolean;
    showHeading: boolean;
    headingText: string;
    userDetails: {
      name: { enabled: boolean; required: true };
      email: { enabled: boolean; required: boolean };
      phone?: { enabled: boolean; required?: boolean };
      country?: { enabled: boolean; required?: boolean };
      company?: { enabled: boolean; required?: boolean };
      quantity?: { enabled: boolean; required?: boolean };
      message?: { enabled: boolean; required?: boolean };
    };
    submitButton: { text: string };
    customQuestions: Array<{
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
      options?: Array<{
        id: string;
        label: string;
        value: string;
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
          selectedId: IconId | null;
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
          selectedId: IconId | null;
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
        selectedId: IconId | null;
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
        selectedId: IconId | null;
        iconColor: string;
      };
    };
  }
  const[neww, setnew] = useState(false);
  const [handleave,setHandleSave] = useState(false);
  const [useDefaultStyle, setUseDefaultStyle] = useState(true);
  const [showOption, setShowOption] = useState(false);
  const [regular, setRegular] = useState(false);
  const [hover, setHover] = useState(false);
  const [enabelButton, setEnableButton] = useState(false);
  const [enableIcon, setEnableIcon] = useState(true);
  const [showFormFields, setShowFormFields] = useState(false);
  const [formStyling, setFormStyling] = useState(false);
  const [placement, setPlacement] = useState("");
  const [formFields, setFormFields] = useState<FormFields>({
    isExpandedByDefault: false,
    isCollapsed: false,
    showHeading: true,
    headingText: "Get a Quote",
    userDetails: {
      name: { enabled: true, required: true },
      email: { enabled: true, required: true },
      phone: { enabled: false },
      country: { enabled: false },
      company: { enabled: false },
      quantity: { enabled: false },
      message: { enabled: false },
    },
    submitButton: { text: "Submit" },
    customQuestions: [],
  });
  const [styling, setStyling] = useState<Styling>({
    FormStyling: {
      backgroundColor: "#ffffff",
      cornerRadius: 8,
      borderColor: "#e2e8f0",
      titleColor: "#1a202c",
      titleFontSize: 18,
    },

    FieldStyling: {
      labelColor: "#4a5568",
      labelFontSize: 14,
      inputBorderColor: "#cbd5e0",
      inputCornerRadius: 4,
    },

    FormButton: {
      buttonText: "Submit",
      regular: {
        buttonStyle: "filled",
        backgroundColor: "#3182ce",
        cornerRadius: 6,
        textColor: "#ffffff",
        borderColor: "#2b6cb0",
        icon: {
          enabled: true,
          selectedId: null,
          iconColor: "#ffffff",
        },
      },

      hover: {
        buttonStyle: "filled",
        backgroundColor: "#2b6cb0",
        cornerRadius: 6,
        textColor: "#ffffff",
        borderColor: "#2c5282",
        icon: {
          enabled: true,
          selectedId: null,
          iconColor: "#ffffff",
        },
      },
    },
  });
  const [buttonStyling, setButtonStyling] = useState<ButtonStyling>({
    regular: {
      buttonStyle: "filled",
      backgroundColor: "#2b6cb0",
      cornerRadius: 6,
      textColor: "#ffffff",
      borderColor: "#2c5282",
      icon: {
        enabled: true,
        selectedId: null,
        iconColor: "#ffffff",
      },
    },
    hover: {
      buttonStyle: "filled",
      backgroundColor: "#2b6cb0",
      cornerRadius: 6,
      textColor: "#ffffff",
      borderColor: "#2c5282",
      icon: {
        enabled: true,
        selectedId: null,
        iconColor: "#ffffff",
      },
    },
  });
  const updateQuestion = (
    index: number,
    updates: Partial<FormFields["customQuestions"][number]>,
  ) => {
    setFormFields((prev) => {
      const updatedQuestions = [...prev.customQuestions];
      updatedQuestions[index] = { ...updatedQuestions[index], ...updates };
      return { ...prev, customQuestions: updatedQuestions };
    });
  };
  const options = [
    {
      id: "Plus",
      label: "Plus",
      icon: Plus,
    },
    {
      id: "Down Arrow",
      label: "Down Arrow",
      icon: AArrowDown,
    },
    {
      id: "Blend Icon",
      label: "Blend Icon",
      icon: BlendIcon,
    },
  ];
  const handleSave = async () => {
    try {
      console.log("Saving data:", formFields);

      const response = await saveFieldConfig(formFields);
      localStorage.setItem("formfeildb", "true");
      console.log("Form fields set to true");
      console.log("Repsone is", response);
    } catch (error) {
      console.error("Failed to save:", error);
    }
  };
  const handleSaveFormStyling = async () => {
    try {
      console.log("Saving data: ", styling);

      const response = await saveFormCustomization(styling as any);
      localStorage.setItem("formstylingb", "true");
      console.log("Form styling set to true");
        setHandleSave(false);
      console.log("Resposne is ", response);
    } catch (exception) {
      console.log("Exceptionis ", exception);
    }
  };
  const handleSaveButtonStyling = async (e: any) => {
    try {
      console.log("Regular :", buttonStyling.regular);
      console.log("Hover is ", buttonStyling.hover);

      const response = await saveButtonCustomization(buttonStyling as any);
      localStorage.setItem("buttonstylingb", "true");
      console.log("Button styling set to true");

      console.log("Reponse is", response);
    } catch (exception) {
      console.log("Exception is ", exception);
    }
  };
  const handelSite = async () => {
    try {
      const pluginId = "0c388981-0e9a-47f3-8aff-a1267b4f7b67";
      console.log("Placement received is", placement);
      console.log("neha shah")
      const pluginPlacement = {
        appDefinitionId: "215238eb-22a5-4c36-9e7b-e7c08025e04e",
        widgetId: "6a25b678-53ec-4b37-a190-65fcd1ca1a63",
        slotId: placement,
      };
      const res = dashboard
        .addSitePlugin(pluginId, { placement: pluginPlacement })
        .then(() => {
          console.log("Plugin added successfully", res);
        })
        .catch((error: any) => {
          console.error("Error adding plugin:", error);
        });
      const resp = applyPluginSettings({
        placement,
      });
      const [response1, response2] = await Promise.all([res, resp]);

      console.log("Response from site plugin:", response1);
      console.log("Response from applyPluginSettings:", response2);

      return { success: true, data: res };
    } catch (exceptiopn) {
      console.log("exception is ", exceptiopn);
    }
  };

  return (
    <div className="bg-gray-50 px-4">
      <div className="mx-10 ">
        <h1 className="text-w2xl font-bold text-gray-900 mt-5 ">
          Request a Quote & Hide Pricing
        </h1>
        <p className="mt-2 text-gray-600">
          Request a quote to get customized pricing tailored to your needs.
        </p>
        <div className="mt-10 flex flex-col gap-10 lg:flex-row">
          <div className="w-full  space-y-1">
            <div className="rounded-lg border bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="font-medium text-gray-900">
                  Enable Default Styling
                </span>
                <label className="relative inline-flex cursor-pointer items-center">
                  <input
                    type="checkbox"
                    checked={useDefaultStyle}
                    className="sr-only peer"
                    onChange={(e) => setUseDefaultStyle(e.target.checked)}
                  />
                  <div className="h-5 w-10 rounded-full bg-gray-300 peer-checked:bg-green-500 after:absolute after:top-[2px] after:left-[2px] after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-all peer-checked:after:translate-x-5"></div>
                </label>
              </div>
            </div>
            <div className="rounded-lg  justify-between border bg-white p-4 text-gray-500">
              <button
                className="flex w-full items-center justify-between text-blue-800 font-medium text-xl"
                onClick={() => setShowOption(!showOption)}
              >
                Placement
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gray-200 text-xs text-gray-600">
                  i
                </span>
              </button>
              {showOption && (
                <div className="mt-4 space-y-2 pt-4">
                  <select
                    value={placement}
                    onChange={(e) => setPlacement(e.target.value)}
                    className="border p-2 rounded"
                  >
                    <option value="product-page-details-5">
                      product-page-details-5
                    </option>
                    <option value="product-page-details-6">
                      product-page-details-6
                    </option>
                    <option value="product-page-details-7">
                      product-page-details-7
                    </option>
                    <option value="product-page-details-8">
                      product-page-details-8
                    </option>
                    <option value="product-page-details-9">
                      product-page-details-9
                    </option>
                  </select>

                  <button
                    onClick={handelSite}
                    className="bg-blue-500 text-white px-4 py-2 rounded"
                  >
                    Submit
                  </button>
                </div>
              )}
            </div>
            <div className="rounded-lg border bg-white p-4 text-gray-500">
              <button
                className="flex w-full items-center justify-between text-blue-800 font-medium text-xl"
                onClick={() => setShowFormFields(!showFormFields)}
              >
                Form Fields
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gray-200 text-xs text-gray-600">
                  i
                </span>
              </button>
              {showFormFields && (
                <div className="mt-5 space-y-6 border-t  pt-5">
                  <div>
                    <div className="text-sm font-medium text-gray-900 mb-2">
                      Form Behavior
                    </div>
                    <div className="space-y-2">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={formFields.isExpandedByDefault ?? false}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setFormFields((prev) => ({
                              ...prev,
                              isExpandedByDefault: checked,
                              isCollapsed: checked ? false : prev.isCollapsed,
                            }));
                          }}
                          className="h-4 w-4 text-blue-600 rounded border-gray-300 "
                        />
                        <span className="text-sm text-gray-700">
                          Expanded by Default
                        </span>
                      </label>

                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={formFields.isCollapsed ?? false}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setFormFields((prev) => ({
                              ...prev,
                              isCollapsed: checked,
                              isExpandedByDefault: checked
                                ? false
                                : prev.isExpandedByDefault,
                            }));
                          }}
                          className="h-4 w-4 text-blue-600 rounded border-gray-300 "
                        />
                        <span className="text-sm text-gray-700">Collapsed</span>
                      </label>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-900">
                      Form Heading
                    </span>
                    <label className="relative   items-center">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={formFields.showHeading ?? false}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setFormFields((prev) => ({
                            ...prev,
                            showHeading: checked,
                          }));
                        }}
                      />
                      <div className="h-5 w-10 rounded-full bg-gray-300 peer-checked:bg-green-500 after:absolute after:top-[2px] after:left-[2px] after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-all peer-checked:after:translate-x-5"></div>
                    </label>
                  </div>
                  {formFields.showHeading && (
                    <input
                      type="text"
                      value={formFields.headingText ?? ""}
                      onChange={(e) => {
                        const value = e.target.value;
                        setFormFields((prev) => ({
                          ...prev,
                          headingText: value,
                        }));
                      }}
                      className="w-full rounded border border-gray-300 px-3 py-2 text-sm "
                      placeholder="Enter form heading..."
                    />
                  )}

                  <div>
                    <div className="text-sm font-medium text-gray-900 mb-2">
                      User Details
                    </div>
                    <div className="text-sm text-gray-700">
                      <div className="flex items-center gap-3  py-1">
                        <span>Name *</span>
                        <span className="text-gray-500 text-xs italic">
                          (always required)
                        </span>
                      </div>
                      <div className="flex items-center gap-3  py-1">
                        <span>Email *</span>
                        <span className="text-gray-500 text-xs italic">
                          (always required)
                        </span>
                      </div>

                      {(
                        [
                          "phone",
                          "country",
                          "company",
                          "quantity",
                          "message",
                        ] as const
                      ).map((field) => (
                        <label
                          key={field}
                          className="flex items-center gap-3  py-1"
                        >
                          <input
                            type="checkbox"
                            checked={
                              formFields.userDetails[field]?.enabled ?? false
                            }
                            onChange={(e) => {
                              const enabled = e.target.checked;
                              setFormFields((prev) => ({
                                ...prev,
                                userDetails: {
                                  ...prev.userDetails,
                                  [field]: {
                                    enabled,
                                    required: enabled
                                      ? (prev.userDetails[field]?.required ??
                                        false)
                                      : false,
                                  },
                                },
                              }));
                            }}
                            className="h-4 w-4 text-blue-600 rounded border-gray-300 "
                          />
                          <span className="capitalize">{field}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-900">
                        Add Custom Question
                      </span>
                      <label className="relative inline-flex cursor-pointer items-center">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={formFields.customQuestions.length > 0}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            if (
                              checked &&
                              formFields.customQuestions.length === 0
                            ) {
                              setFormFields((prev) => ({
                                ...prev,
                                customQuestions: [
                                  {
                                    id: crypto.randomUUID(),
                                    label: "What are you looking for?",
                                    required: true,
                                    answerType: "text",
                                  },
                                ],
                              }));
                            } else if (!checked) {
                              setFormFields((prev) => ({
                                ...prev,
                                customQuestions: [],
                              }));
                            }
                          }}
                        />
                        <div className="h-5 w-10 rounded-full bg-gray-300 peer-checked:bg-green-500 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-all peer-checked:after:translate-x-5"></div>
                      </label>
                    </div>

                    {formFields.customQuestions.map((question, index) => (
                      <div
                        key={question.id}
                        className="mb-4 p-3 border border-gray-200 rounded-lg bg-gray-50"
                      >
                        <div className="flex gap-2 mb-2">
                          <input
                            type="text"
                            value={question.label}
                            placeholder="Type your question...*"
                            className="flex-1 rounded border border-gray-300 px-3 py-2 text-sm"
                            onChange={(e) =>
                              updateQuestion(index, { label: e.target.value })
                            }
                          />

                          <select
                            value={question.answerType}
                            className="rounded border border-gray-300 text-xs px-2"
                            onChange={(e) => {
                              const newType = e.target
                                .value as FormFields["customQuestions"][number]["answerType"];
                              const updates: any = { answerType: newType };
                              if (
                                (newType === "checkboxes" ||
                                  newType === "radio") &&
                                !question.options
                              ) {
                                updates.options = [
                                  {
                                    id: crypto.randomUUID(),
                                    label: "Option 1",
                                    value: "option-1",
                                  },
                                ];
                              }

                              updateQuestion(index, updates);
                            }}
                          >
                            <option value="text">Text</option>
                            <option value="textarea">Textarea</option>
                            <option value="checkboxes">Checkboxes</option>
                            <option value="radio">Radio</option>
                          </select>

                          <button
                            onClick={() =>
                              setFormFields((prev) => ({
                                ...prev,
                                customQuestions: prev.customQuestions.filter(
                                  (_, i) => i !== index,
                                ),
                              }))
                            }
                            className="text-red-500 text-sm px-2"
                          >
                            ✕
                          </button>
                        </div>
                        {(question.answerType === "checkboxes" ||
                          question.answerType === "radio") && (
                          <div className="ml-4 space-y-2">
                            {question.options?.map((opt, optIndex) => (
                              <div
                                key={opt.id}
                                className="flex items-center gap-2"
                              >
                                <div className="w-2 h-2 rounded-full bg-gray-300"></div>
                                <input
                                  type="text"
                                  value={opt.label}
                                  placeholder={`Option ${optIndex + 1}`}
                                  className="flex text-sm border-b border-gray-300"
                                  onChange={(e) => {
                                    const newOpts = [
                                      ...(question.options || []),
                                    ];
                                    newOpts[optIndex].label = e.target.value;
                                    newOpts[optIndex].value = e.target.value
                                      .toLowerCase()
                                      .replace(/\s+/g, "-");
                                    updateQuestion(index, { options: newOpts });
                                  }}
                                />
                                <button
                                  onClick={() => {
                                    const newOpts = (
                                      question.options || []
                                    ).filter((_, i) => i !== optIndex);
                                    updateQuestion(index, { options: newOpts });
                                  }}
                                  className="text-gray-400 hover:text-red-500"
                                >
                                  ✕
                                </button>
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={() => {
                                const newOpts = [
                                  ...(question.options || []),
                                  {
                                    id: crypto.randomUUID(),
                                    label: "",
                                    value: "",
                                  },
                                ];
                                updateQuestion(index, { options: newOpts });
                              }}
                              className="text-xs text-blue-600 font-medium mt-1"
                            >
                              + Add Option
                            </button>
                          </div>
                        )}
                      </div>
                    ))}

                    {formFields.customQuestions.length > 0 && (
                      <div className="text-right mt-2">
                        <button
                          type="button"
                          onClick={() => {
                            setFormFields((prev) => ({
                              ...prev,
                              customQuestions: [
                                ...prev.customQuestions,
                                {
                                  id: crypto.randomUUID(),
                                  label: "",
                                  required: true,
                                  answerType: "text",
                                },
                              ],
                            }));
                          }}
                          className="text-sm text-blue-600 hover:underline font-medium"
                        >
                          + Add More Questions
                        </button>
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="text-sm font-medium text-gray-900 mb-2">
                      Form Button
                    </div>
                    <label className="block text-sm text-gray-700 mb-1">
                      Button Text
                    </label>
                    <input
                      type="text"
                      value={formFields.submitButton.text ?? "Submit"}
                      onChange={(e) => {
                        const value = e.target.value;
                        setFormFields((prev) => ({
                          ...prev,
                          submitButton: { text: value },
                        }));
                      }}
                      placeholder="Submit"
                      className="w-full max-w-xs rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none bg-white"
                    />
                  </div>

                  <div className="flex justify-end pt-4">
                    <button
                      onClick={handleSave}
                      className="bg-blue-600 text-white font-medium py-2.5 px-10 rounded-full hover:bg-blue-700 transition duration-150 ease-in-out shadow-sm"
                    >
                      Save
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-lg  justify-between border bg-white p-4 text-gray-500">
              <button
                className="flex w-full items-center justify-between text-blue-800 font-medium text-xl"
                onClick={() => setFormStyling(!formStyling)}
              >
                Form Styling
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gray-200 text-xs text-gray-600">
                  i
                </span>
              </button>
              {formStyling && (
                <div className="">
                  <div className="flex justify-between mt-4  space-x-20 mx-2">
                    <div>
                      <label className=" text-sm font-medium text-gray-900 mb-2">
                        Background Color
                      </label>
                      <div className="">
                        <input
                          type="color"
                          value={styling.FormStyling.backgroundColor}
                          onChange={(e) => {
                            const value = e.target.value;
                            setStyling((prev) => ({
                              ...prev,
                              FormStyling: {
                                ...prev.FormStyling,
                                backgroundColor: value,
                              },
                            }));
                          }}
                        />

                        <span className="hex-value">
                          {styling.FormStyling.backgroundColor.toUpperCase()}
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className=" text-sm font-medium text-gray-900 mb-2">
                        Corner Radius
                      </label>
                      <div className="">
                        <input
                          type="number"
                          min={0}
                          value={styling.FormStyling.cornerRadius ?? ""}
                          onChange={(e) => {
                            const value = Number(e.target.value);
                            setStyling((prev) => ({
                              ...prev,
                              FormStyling: {
                                ...prev.FormStyling,
                                cornerRadius: value,
                              },
                            }));
                          }}
                          className="text-blue-800 border border-gray-800 "
                        />
                      </div>
                    </div>
                  </div>

                  <div className="felx mt-4 justify-between">
                    <label className=" text-sm font-medium text-gray-900 mb-2">
                      Border Color
                    </label>
                    <div className="">
                      <input
                        type="color"
                        value={styling.FormStyling.borderColor ?? ""}
                        onChange={(e) => {
                          const value = e.target.value;
                          setStyling((prev) => ({
                            ...prev,
                            FormStyling: {
                              ...prev.FormStyling,
                              borderColor: value,
                            },
                          }));
                        }}
                        className="border border-gray-800"
                      />
                      <span className="hex-value">
                        {styling.FormStyling.borderColor.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  <div className="felx mt-4 justify-between">
                    <label className=" text-sm font-medium text-gray-900 mb-2">
                      Title Color
                    </label>
                    <div className="">
                      <input
                        type="color"
                        value={styling.FormStyling.titleColor ?? ""}
                        onChange={(e) => {
                          const value = e.target.value;
                          setStyling((prev) => ({
                            ...prev,
                            FormStyling: {
                              ...prev.FormStyling,
                              titleColor: value,
                            },
                          }));
                        }}
                        className="border border-gray-800"
                      />
                      <span className="hex-value">
                        {styling.FormStyling.titleColor.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  <div className="felx mt-4 justify-between">
                    <label className=" font-semibold text-black">
                      Title Font Size
                      <div className="">
                        <input
                          type="number"
                          min={0}
                          value={styling.FormStyling.titleFontSize ?? ""}
                          onChange={(e) => {
                            const value = Number(e.target.value);
                            setStyling((prev) => ({
                              ...prev,
                              FormStyling: {
                                ...prev.FormStyling,
                                titleFontSize: value,
                              },
                            }));
                          }}
                          className="border border-gray-800"
                        />
                      </div>
                    </label>
                  </div>
                  <hr className="border-gray-200 shadow mt-8" />
                  <div className=" justify-between mt-4  ">
                    <h1 className="text-blue-900  font-semibold text-xl">
                      Field Styling
                    </h1>
                    <div>
                      <div className="mt-4  ">
                        <label className=" text-sm font-medium text-gray-900 mb-2">
                          Label Style
                        </label>
                      </div>
                      <div className="flex mt-2">
                        <div>
                          <label className=" text-sm font-medium text-gray-900 mb-2">
                            Label Color
                          </label>
                          <div className="">
                            <input
                              type="color"
                              value={styling.FieldStyling.labelColor ?? ""}
                              onChange={(e) => {
                                const value = e.target.value;
                                setStyling((prev) => ({
                                  ...prev,
                                  FieldStyling: {
                                    ...prev.FieldStyling,
                                    labelColor: value,
                                  },
                                }));
                              }}
                              className="border border-gray-800"
                            />
                            <span className="hex-value">
                              {styling.FieldStyling.labelColor.toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <div className="mx-8">
                          <label className=" text-sm font-medium text-gray-900 mb-2">
                            Font Size
                          </label>
                          <div className="">
                            <input
                              type="number"
                              min={0}
                              value={styling.FieldStyling.labelFontSize}
                              onChange={(e) => {
                                const value = Number(e.target.value);
                                setStyling((prev) => ({
                                  ...prev,
                                  FieldStyling: {
                                    ...prev.FieldStyling,
                                    labelFontSize: value,
                                  },
                                }));
                              }}
                              className="text-blue-800  border border-gray-800 "
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                    <hr className="border-gray-200 shadow mt-8" />
                    <div>
                      <div className="mt-4  ">
                        <label className=" text-sm font-medium text-gray-900 mb-2">
                          Input Fields
                        </label>
                      </div>
                      <div className="flex mt-2">
                        <div>
                          <label className=" text-sm font-medium text-gray-900 mb-2">
                            Border Color
                          </label>
                          <div className="">
                            <input
                              type="color"
                              value={
                                styling.FieldStyling.inputBorderColor ?? ""
                              }
                              onChange={(e) => {
                                const value = e.target.value;
                                setStyling((prev) => ({
                                  ...prev,
                                  FieldStyling: {
                                    ...prev.FieldStyling,
                                    inputBorderColor: value,
                                  },
                                }));
                              }}
                              className="border border-gray-600"
                            />
                            <span className="hex-value">
                              {styling.FieldStyling.inputBorderColor.toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <div className="mx-8">
                          <label className=" text-sm font-medium text-gray-900 mb-2">
                            Corner Radiusss
                          </label>
                          <div className="">
                            <input
                              type="number"
                              min={0}
                              value={styling.FieldStyling.inputCornerRadius}
                              onChange={(e) => {
                                const value = Number(e.target.value);
                                setStyling((prev) => ({
                                  ...prev,
                                  FieldStyling: {
                                    ...prev.FieldStyling,
                                    inputCornerRadius: value,
                                  },
                                }));
                              }}
                              className="text-blue-800 border border-gray-800 "
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <hr className="border-gray-200 shadow mt-8" />
                  <div className=" justify-between mt-4  ">
                    <h1 className="text-blue-900  font-semibold text-xl">
                      Form Button
                    </h1>
                    <div>
                      <div className="flex-col">
                        <div>
                          <span className="text-black ">Button Text</span>
                        </div>
                        <input
                          type="text"
                          value={styling.FormButton.buttonText ?? null}
                          onChange={(e) => {
                            const value = e.target.value;
                            setStyling((prev) => ({
                              ...prev,
                              FormButton: {
                                ...prev.FormButton,
                                buttonText: value,
                              },
                            }));
                          }}
                          className="mx-2 border  border-gray-800 text-black p-2 mt-2 bg-gray-100"
                        />
                      </div>
                      <div>
                        <button
                          onClick={() => setRegular(!regular)}
                          className="text-xl font-semibold p-3 text-black"
                        >
                          Regular
                        </button>
                        {regular && (
                          <div className="flex-col mt-2  gap-5">
                            <div className="text-black font-m">
                              Button Style
                              {["Filled", "UnderLine", "Italic"].map(
                                (style) => (
                                  <label
                                    key={style}
                                    className="flex mt-4 items-center"
                                  >
                                    <input
                                      type="radio"
                                      name="form-button-regular"
                                      value={style.toLowerCase()}
                                      checked={
                                        styling.FormButton.regular
                                          .buttonStyle === style.toLowerCase()
                                      }
                                      onChange={() => {
                                        setStyling((prev) => ({
                                          ...prev,
                                          FormButton: {
                                            ...prev.FormButton,
                                            regular: {
                                              ...prev.FormButton.regular,
                                              buttonStyle:
                                                style.toLowerCase() as buttonStyleOptions,
                                            },
                                          },
                                        }));
                                      }}
                                    />

                                    <span>{style}</span>
                                  </label>
                                ),
                              )}
                            </div>

                            <div className="flex justify-between mt-4  space-x-20 mx-2">
                              <div>
                                <label className=" text-sm font-medium text-gray-900 mb-2">
                                  Background Color
                                </label>
                                <div className="">
                                  <input
                                    type="color"
                                    value={
                                      styling.FormButton.regular
                                        .backgroundColor ?? ""
                                    }
                                    onChange={(e) => {
                                      const value = e.target.value;
                                      setStyling((prev) => ({
                                        ...prev,
                                        FormButton: {
                                          ...prev.FormButton,
                                          regular: {
                                            ...prev.FormButton.regular,
                                            backgroundColor: value,
                                          },
                                        },
                                      }));
                                    }}
                                    className="border border-gray-800"
                                  />
                                  <span className="hex-value">
                                    {styling.FormButton.regular.backgroundColor.toUpperCase()}
                                  </span>
                                </div>
                              </div>

                              <div>
                                <label className=" text-sm font-medium text-gray-900 mb-2">
                                  Corner Radius
                                </label>
                                <div className="">
                                  <input
                                    type="number"
                                    min={0}
                                    value={
                                      styling.FormButton.regular.cornerRadius ??
                                      0
                                    }
                                    onChange={(e) => {
                                      const value = Number(e.target.value);
                                      setStyling((prev) => ({
                                        ...prev,
                                        FormButton: {
                                          ...prev.FormButton,
                                          regular: {
                                            ...prev.FormButton.regular,
                                            cornerRadius: value,
                                          },
                                        },
                                      }));
                                    }}
                                    className="border border-gray-800"
                                  />
                                </div>
                              </div>
                            </div>

                            <div className="mt-6 mx-2">
                              <div>
                                <label className=" text-sm font-medium text-gray-900 mb-2">
                                  Text Color
                                </label>
                                <div className="">
                                  <input
                                    type="color"
                                    value={
                                      styling.FormButton.regular.textColor ?? ""
                                    }
                                    onChange={(e) => {
                                      const value = e.target.value;
                                      setStyling((prev) => ({
                                        ...prev,
                                        FormButton: {
                                          ...prev.FormButton,
                                          regular: {
                                            ...prev.FormButton.regular,
                                            textColor: value,
                                          },
                                        },
                                      }));
                                    }}
                                    className="border border-gray-800"
                                  />
                                  <span className="hex-value">
                                    {styling.FormButton.regular.textColor.toUpperCase()}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="mt-6 mx-2">
                              <div>
                                <label className=" text-sm font-medium text-gray-900 mb-2">
                                  Border Color
                                </label>
                                <div className="">
                                  <input
                                    type="color"
                                    value={
                                      styling.FormButton.regular.borderColor
                                    }
                                    onChange={(e) => {
                                      const value = e.target.value;
                                      setStyling((prev) => ({
                                        ...prev,
                                        FormButton: {
                                          ...prev.FormButton,
                                          regular: {
                                            ...prev.FormButton.regular,
                                            borderColor: value,
                                          },
                                        },
                                      }));
                                    }}
                                    className="border border-gray-800"
                                  />

                                  <span className="hex-value">
                                    {styling.FormButton.regular.borderColor.toUpperCase()}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div>
                              <hr className="border-gray-200 shadow mt-8" />
                              <div className="flex space-x-60 text-black font-semibold mt-3">
                                <div className="text-black font-semibold">
                                  Icon
                                </div>
                                <div>
                                  <input
                                    type="checkbox"
                                    checked={
                                      styling.FormButton.regular.icon.enabled
                                    }
                                    onChange={(e) => {
                                      const checked = e.target.checked;
                                      setStyling((prev) => ({
                                        ...prev,
                                        FormButton: {
                                          ...prev.FormButton,
                                          regular: {
                                            ...prev.FormButton.regular,
                                            icon: {
                                              ...prev.FormButton.regular.icon,
                                              enabled: checked,
                                              selectedId: checked
                                                ? prev.FormButton.regular.icon
                                                    .selectedId
                                                : null,
                                            },
                                          },
                                        },
                                      }));
                                    }}
                                    className="border border-gray-800"
                                  />
                                </div>
                              </div>

                              {enableIcon && (
                                <div className=" flex-col ">
                                  <div className="text-black text-m font-semibold mt-3 ">
                                    Choose an icon
                                  </div>
                                  <div className="flex mt-3 gap-4">
                                    {options.map((opt) => (
                                      <label
                                        key={opt.id}
                                        className="cursor-pointer"
                                      >
                                        <input
                                          type="radio"
                                          name="regular-icon"
                                          value={opt.id}
                                          checked={
                                            styling.FormButton.regular.icon
                                              .selectedId === opt.id
                                          }
                                          onChange={() => {
                                            setStyling((prev) => ({
                                              ...prev,
                                              FormButton: {
                                                ...prev.FormButton,
                                                regular: {
                                                  ...prev.FormButton.regular,
                                                  icon: {
                                                    ...prev.FormButton.regular
                                                      .icon,
                                                    selectedId:
                                                      opt.id as IconId,
                                                  },
                                                },
                                              },
                                            }));
                                          }}
                                          className="hidden"
                                        />
                                        <div
                                          className={`flex flex-col items-center p-4 border-2 rounded-xl transition
         ${
           styling.FormButton.regular.icon.selectedId === opt.id
             ? "border-blue-600 bg-blue-50"
             : "border-gray-200 bg-white"
         }`}
                                        >
                                          <opt.icon
                                            size={24}
                                            className="text-gray-900"
                                          />
                                          <span className="text-xs mt-1">
                                            {opt.label}
                                          </span>
                                        </div>
                                      </label>
                                    ))}
                                  </div>

                                  <div className="mt-6 mx-2">
                                    <div>
                                      <label className=" text-sm flex font-medium text-gray-900 mb-2">
                                        Icon Color
                                      </label>
                                      <div className="">
                                        <input
                                          type="color"
                                          value={
                                            styling.FormButton.regular.icon
                                              .iconColor
                                          }
                                          onChange={(e) => {
                                            const value = e.target.value;
                                            setStyling((prev) => ({
                                              ...prev,
                                              FormButton: {
                                                ...prev.FormButton,
                                                regular: {
                                                  ...prev.FormButton.regular,
                                                  icon: {
                                                    ...prev.FormButton.regular
                                                      .icon,
                                                    iconColor: value,
                                                  },
                                                },
                                              },
                                            }));
                                          }}
                                          className="border border-gray-800"
                                        />
                                        <span className="hex-value">
                                          {styling.FormButton.regular.icon.iconColor.toUpperCase()}
                                        </span>
                                      </div>
                                    </div>
                                  </div>

                                  <div></div>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        <hr className="border-gray-200 shadow mt-2" />
                        <button
                          onClick={() => setHover(!hover)}
                          className="text-xl font-semibold p-3 text-black"
                        >
                          Hover
                        </button>
                        {hover && (
                          <div className="flex-col mt-2  gap-5">
                            <div className="text-black font-m">
                              Button Style
                              {["Filled", "UnderLined", "Italic"].map(
                                (style) => (
                                  <label
                                    key={style}
                                    className="flex mt-4 items-center"
                                  >
                                    <input
                                      type="checkbox"
                                      name="form-button-hover"
                                      value={style.toLowerCase()}
                                      checked={
                                        styling.FormButton.hover.buttonStyle ===
                                        style.toLowerCase()
                                      }
                                      onChange={(e) => {
                                        setStyling((prev) => ({
                                          ...prev,
                                          FormButton: {
                                            ...prev.FormButton,
                                            hover: {
                                              ...prev.FormButton.hover,
                                              buttonStyle:
                                                style.toLowerCase() as buttonStyleOptions,
                                            },
                                          },
                                        }));
                                      }}
                                      className="mx-2 border border-gray-800"
                                    />
                                    <span>{style}</span>
                                  </label>
                                ),
                              )}
                            </div>

                            <div className="flex justify-between mt-4  space-x-20 mx-2">
                              <div>
                                <label className=" text-sm font-medium text-gray-900 mb-2">
                                  Background Color
                                </label>
                                <div className="">
                                  <input
                                    type="color"
                                    value={
                                      styling.FormButton.hover
                                        .backgroundColor ?? ""
                                    }
                                    onChange={(e) => {
                                      const value = e.target.value;
                                      setStyling((prev) => ({
                                        ...prev,
                                        FormButton: {
                                          ...prev.FormButton,
                                          hover: {
                                            ...prev.FormButton.hover,
                                            backgroundColor: value,
                                          },
                                        },
                                      }));
                                    }}
                                    className="border border-gray-800"
                                  />
                                  <span className="hex-value">
                                    {styling.FormButton.hover.backgroundColor.toUpperCase()}
                                  </span>
                                </div>
                              </div>

                              <div>
                                <label className=" text-sm font-medium text-gray-900 mb-2">
                                  Corner Radius
                                </label>
                                <div className="">
                                  <input
                                    type="number"
                                    min={0}
                                    value={
                                      styling.FormButton.hover.cornerRadius ?? 0
                                    }
                                    onChange={(e) => {
                                      const value = Number(e.target.value);
                                      setStyling((prev) => ({
                                        ...prev,
                                        FormButton: {
                                          ...prev.FormButton,
                                          hover: {
                                            ...prev.FormButton.hover,
                                            cornerRadius: value,
                                          },
                                        },
                                      }));
                                    }}
                                    className="border border-gray-800"
                                  />
                                </div>
                              </div>
                            </div>

                            <div className="mt-6 mx-2">
                              <div>
                                <label className=" text-sm font-medium text-gray-900 mb-2">
                                  Text Color
                                </label>
                                <div className="">
                                  <input
                                    type="color"
                                    value={
                                      styling.FormButton.hover.textColor ?? ""
                                    }
                                    onChange={(e) => {
                                      const value = e.target.value;
                                      setStyling((prev) => ({
                                        ...prev,
                                        FormButton: {
                                          ...prev.FormButton,
                                          hover: {
                                            ...prev.FormButton.hover,
                                            textColor: value,
                                          },
                                        },
                                      }));
                                    }}
                                    className="border border-gray-800"
                                  />
                                  <span className="hex-value">
                                    {styling.FormButton.hover.textColor.toUpperCase()}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="mt-6 mx-2">
                              <div>
                                <label className=" text-sm font-medium text-gray-900 mb-2">
                                  Border Color
                                </label>
                                <div className="">
                                  <input
                                    type="color"
                                    value={styling.FormButton.hover.borderColor}
                                    onChange={(e) => {
                                      const value = e.target.value;
                                      setStyling((prev) => ({
                                        ...prev,
                                        FormButton: {
                                          ...prev.FormButton,
                                          hover: {
                                            ...prev.FormButton.hover,
                                            borderColor: value,
                                          },
                                        },
                                      }));
                                    }}
                                    className="border border-gray-800"
                                  />

                                  <span className="hex-value">
                                    {styling.FormButton.hover.borderColor.toUpperCase()}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div>
                              <hr className="border-gray-200 shadow mt-8" />
                              <div className="flex space-x-60 text-black font-semibold mt-3">
                                <div className="text-black font-semibold">
                                  Icon
                                </div>
                                <div>
                                  <input
                                    type="checkbox"
                                    checked={
                                      styling.FormButton.hover.icon.enabled
                                    }
                                    onChange={(e) => {
                                      const checked = e.target.checked;
                                      setStyling((prev) => ({
                                        ...prev,
                                        FormButton: {
                                          ...prev.FormButton,
                                          hover: {
                                            ...prev.FormButton.hover,
                                            icon: {
                                              ...prev.FormButton.hover.icon,
                                              enabled: checked,
                                              selectedId: checked
                                                ? prev.FormButton.hover.icon
                                                    .selectedId
                                                : null,
                                            },
                                          },
                                        },
                                      }));
                                    }}
                                    className="border border-gray-800"
                                  />
                                </div>
                              </div>

                              {enableIcon && (
                                <div className=" flex-col ">
                                  <div className="text-black text-m font-semibold mt-3 ">
                                    Choose an icon
                                  </div>
                                  <div className="flex mt-3">
                                    {options.map((options) => (
                                      <label
                                        key={options.id}
                                        className="space-x-8"
                                      >
                                        <input
                                          type="radio"
                                          name="buttonStyle"
                                          value={options.id}
                                          checked={
                                            styling.FormButton.hover.icon
                                              .selectedId === options.id
                                          }
                                          onChange={(e) =>
                                            setStyling((prev) => ({
                                              ...prev,
                                              FormButton: {
                                                ...prev.FormButton,
                                                hover: {
                                                  ...prev.FormButton.hover,
                                                  icon: {
                                                    ...prev.FormButton.hover
                                                      .icon,
                                                    selectedId:
                                                      options.id as IconId,
                                                  },
                                                },
                                              },
                                            }))
                                          }
                                          className="hidden "
                                        />
                                        <div
                                          className={`flex flex-col  justify-center p-4 border-2 rounded-xl transition
                                      ${
                                        styling.FormButton.hover.icon
                                          .selectedId === options.id
                                          ? "border-blue-600 bg-blue-50"
                                          : "border-gray-200 bg-white"
                                      }`}
                                        >
                                          <options.icon
                                            size={24}
                                            className="color-gray-900"
                                          />
                                        </div>
                                      </label>
                                    ))}
                                  </div>

                                  <div className="mt-6 mx-2">
                                    <div>
                                      <label className=" text-sm flex font-medium text-gray-900 mb-2">
                                        Icon Color
                                      </label>
                                      <div className="">
                                        <input
                                          type="color"
                                          value={
                                            styling.FormButton.hover.icon
                                              .iconColor
                                          }
                                          onChange={(e) => {
                                            const value = e.target.value;
                                            setStyling((prev) => ({
                                              ...prev,
                                              FormButton: {
                                                ...prev.FormButton,
                                                hover: {
                                                  ...prev.FormButton.hover,
                                                  icon: {
                                                    ...prev.FormButton.hover
                                                      .icon,
                                                    iconColor: value,
                                                  },
                                                },
                                              },
                                            }));
                                          }}
                                          className="border border-gray-800"
                                        />
                                        <span className="hex-value"></span>
                                      </div>
                                    </div>
                                  </div>

                                  <div></div>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        <hr className="border-gray-200 shadow" />
                      </div>
                    </div>

                    <button
                    disabled={handleave}
                      onClick={() => { 
                        setHandleSave(true);
                        handleSaveFormStyling();
                      }}
                      className="text-black p-4 rounded-xl bg-blue-600 mt-8 "
                 
                    >
              { handleave ? "Saved..." : "Save"  }
        
                    </button>
                    
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-lg  justify-between border bg-white p-4 text-gray-500">
              <button
                className="flex w-full items-center justify-between text-blue-800 font-medium text-xl"
                onClick={() => setEnableButton(!enabelButton)}
              >
                Button Styling
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gray-200 text-xs text-gray-600">
                  i
                </span>
              </button>
              {enabelButton && (
                <div>
                  <div>
                    <button
                      onClick={() => setRegular(!regular)}
                      className="text-xl font-semibold p-3 text-black"
                    >
                      Regular
                    </button>
                    {regular && (
                      <div className="flex-col mt-2  gap-5">
                        <div className="text-black font-m">
                          Button Style
                          {["Filled", "UnderLine", "Italic"].map((style) => (
                            <label
                              key={style}
                              className="flex mt-4 items-center"
                            >
                              <input
                                type="radio"
                                name="buttonStyle-r"
                                value={style.toLowerCase()}
                                checked={
                                  buttonStyling.regular.buttonStyle ===
                                  style.toLowerCase()
                                }
                                onChange={() => {
                                  setButtonStyling((prev) => ({
                                    ...prev,
                                    regular: {
                                      ...prev.regular,
                                      buttonStyle:
                                        style.toLowerCase() as buttonStyleOptions,
                                    },
                                  }));
                                }}
                              />

                              <span>{style}</span>
                            </label>
                          ))}
                        </div>

                        <div className="flex justify-between mt-4  space-x-20 mx-2">
                          <div>
                            <label className=" text-sm font-medium text-gray-900 mb-2">
                              Background Color
                            </label>
                            <div className="">
                              <input
                                type="color"
                                value={
                                  buttonStyling.regular.backgroundColor ?? ""
                                }
                                onChange={(e) => {
                                  const value = e.target.value;
                                  setButtonStyling((prev) => ({
                                    ...prev,
                                    regular: {
                                      ...prev.regular,
                                      backgroundColor: value,
                                    },
                                  }));
                                }}
                                className="border border-gray-800"
                              />
                              <span className="hex-value">
                                {buttonStyling.regular.backgroundColor.toUpperCase()}
                              </span>
                            </div>
                          </div>

                          <div>
                            <label className=" text-sm font-medium text-gray-900 mb-2">
                              Corner Radius
                            </label>
                            <div className="">
                              <input
                                type="number"
                                min={0}
                                value={buttonStyling.regular.cornerRadius ?? 0}
                                onChange={(e) => {
                                  const value = Number(e.target.value);
                                  setButtonStyling((prev) => ({
                                    ...prev,
                                    regular: {
                                      ...prev.regular,
                                      cornerRadius: value,
                                    },
                                  }));
                                }}
                                className="border border-gray-800"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="mt-6 mx-2">
                          <div>
                            <label className=" text-sm font-medium text-gray-900 mb-2">
                              Text Color
                            </label>
                            <div className="">
                              <input
                                type="color"
                                value={buttonStyling.regular.textColor ?? ""}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  setButtonStyling((prev) => ({
                                    ...prev,
                                    regular: {
                                      ...prev.regular,
                                      textColor: value,
                                    },
                                  }));
                                }}
                                className="border border-gray-800"
                              />
                              <span className="hex-value">
                                {buttonStyling.regular.textColor.toUpperCase()}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-6 mx-2">
                          <div>
                            <label className=" text-sm font-medium text-gray-900 mb-2">
                              Border Color
                            </label>
                            <div className="">
                              <input
                                type="color"
                                value={buttonStyling.regular.borderColor}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  setButtonStyling((prev) => ({
                                    ...prev,
                                    regular: {
                                      ...prev.regular,
                                      borderColor: value,
                                    },
                                  }));
                                }}
                                className="border border-gray-800"
                              />

                              <span className="hex-value">
                                {buttonStyling.regular.borderColor.toUpperCase()}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div>
                          <hr className="border-gray-200 shadow mt-8" />
                          <div className="flex space-x-60 text-black font-semibold mt-3">
                            <div className="text-black font-semibold">Icon</div>
                            <div>
                              <input
                                type="checkbox"
                                checked={buttonStyling.regular.icon.enabled}
                                onChange={(e) => {
                                  const checked = e.target.checked;
                                  setButtonStyling((prev) => ({
                                    ...prev,
                                    regular: {
                                      ...prev.regular,
                                      icon: {
                                        ...prev.regular.icon,
                                        enabled: checked,
                                        selectedId: checked
                                          ? prev.regular.icon.selectedId
                                          : null,
                                      },
                                    },
                                  }));
                                }}
                                className="border border-gray-800"
                              />
                            </div>
                          </div>

                          {enableIcon && (
                            <div className=" flex-col ">
                              <div className="text-black text-m font-semibold mt-3 ">
                                Choose an icon
                              </div>

                              <div className="flex mt-3">
                                {options.map((options) => (
                                  <label key={options.id} className="space-x-8">
                                    <input
                                      type="radio"
                                      name="buttonStyle"
                                      value={options.id}
                                      checked={
                                        buttonStyling.regular.icon
                                          .selectedId === options.id
                                      }
                                      onChange={(e) => {
                                        const value = e.target.value;
                                        setButtonStyling((prev) => ({
                                          ...prev,

                                          regular: {
                                            ...prev.regular,
                                            icon: {
                                              ...prev.regular.icon,
                                              selectedId: options.id as IconId,
                                            },
                                          },
                                        }));
                                      }}
                                      className="hidden "
                                    />

                                    <div
                                      className={`flex flex-col  justify-center p-4 border-2 rounded-xl transition
                                      ${
                                        buttonStyling.regular.icon
                                          .selectedId === options.id
                                          ? "border-blue-600 bg-blue-50"
                                          : "border-gray-200 bg-white"
                                      }`}
                                    >
                                      <options.icon
                                        size={24}
                                        className="color-gray-900"
                                      />
                                    </div>
                                  </label>
                                ))}
                              </div>

                              <div className="mt-6 mx-2">
                                <div>
                                  <label className=" text-sm flex font-medium text-gray-900 mb-2">
                                    Icon Color
                                  </label>
                                  <div className="">
                                    <input
                                      type="color"
                                      value={
                                        buttonStyling.regular.icon.iconColor
                                      }
                                      onChange={(e) => {
                                        const value = e.target.value;
                                        setButtonStyling((prev) => ({
                                          ...prev,

                                          regular: {
                                            ...prev.regular,
                                            icon: {
                                              ...prev.regular.icon,
                                              iconColor: value,
                                            },
                                          },
                                        }));
                                      }}
                                      className="border border-gray-800"
                                    />
                                    <span className="hex-value">
                                      {buttonStyling.regular.icon.iconColor.toUpperCase()}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <div></div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                    <hr className="border-gray-200 shadow mt-2" />
                    <button
                      onClick={() => setHover(!hover)}
                      className="text-xl font-semibold p-3 text-black"
                    >
                      Hover
                    </button>
                    {hover && (
                      <div className="flex-col mt-2  gap-5">
                        <div className="text-black font-m">
                          Button Style
                          {["Filled", "UnderLine", "Italic"].map((style) => (
                            <label
                              key={style}
                              className="flex mt-4 items-center"
                            >
                              <input
                                type="radio"
                                name="buttonStyle-h"
                                value={style.toLowerCase()}
                                checked={
                                  buttonStyling.hover.buttonStyle ===
                                  style.toLowerCase()
                                }
                                onChange={() => {
                                  setButtonStyling((prev) => ({
                                    ...prev,
                                    hover: {
                                      ...prev.hover,
                                      buttonStyle:
                                        style.toLowerCase() as buttonStyleOptions,
                                    },
                                  }));
                                }}
                              />

                              <span>{style}</span>
                            </label>
                          ))}
                        </div>
                        <div className="flex justify-between mt-4  space-x-20 mx-2">
                          <div>
                            <label className=" text-sm font-medium text-gray-900 mb-2">
                              Background Color
                            </label>
                            <div className="">
                              <input
                                type="color"
                                value={
                                  buttonStyling.hover.backgroundColor ?? ""
                                }
                                onChange={(e) => {
                                  const value = e.target.value;
                                  setButtonStyling((prev) => ({
                                    ...prev,
                                    hover: {
                                      ...prev.hover,
                                      backgroundColor: value,
                                    },
                                  }));
                                }}
                                className="border border-gray-800"
                              />
                              <span className="hex-value">
                                {buttonStyling.hover.backgroundColor.toUpperCase()}
                              </span>
                            </div>
                          </div>

                          <div>
                            <label className=" text-sm font-medium text-gray-900 mb-2">
                              Corner Radius
                            </label>
                            <div className="">
                              <input
                                type="number"
                                min={0}
                                value={buttonStyling.hover.cornerRadius ?? 0}
                                onChange={(e) => {
                                  const value = Number(e.target.value);
                                  setButtonStyling((prev) => ({
                                    ...prev,
                                    hover: {
                                      ...prev.hover,
                                      cornerRadius: value,
                                    },
                                  }));
                                }}
                                className="border border-gray-800"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="mt-6 mx-2">
                          <div>
                            <label className=" text-sm font-medium text-gray-900 mb-2">
                              Text Color
                            </label>
                            <div className="">
                              <input
                                type="color"
                                value={buttonStyling.hover.textColor ?? ""}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  setButtonStyling((prev) => ({
                                    ...prev,
                                    hover: {
                                      ...prev.hover,
                                      textColor: value,
                                    },
                                  }));
                                }}
                                className="border border-gray-800"
                              />
                              <span className="hex-value">
                                {buttonStyling.hover.textColor.toUpperCase()}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-6 mx-2">
                          <div>
                            <label className=" text-sm font-medium text-gray-900 mb-2">
                              Border Color
                            </label>
                            <div className="">
                              <input
                                type="color"
                                value={buttonStyling.hover.borderColor}
                                onChange={(e: any) => {
                                  const value = e.target.value;
                                  setButtonStyling((prev) => ({
                                    ...prev,
                                    hover: {
                                      ...prev.hover,
                                      borderColor: value,
                                    },
                                  }));
                                }}
                                className="border border-gray-800"
                              />

                              <span className="hex-value">
                                {buttonStyling.hover.borderColor.toUpperCase()}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div>
                          <hr className="border-gray-200 shadow mt-8" />
                          <div className="flex space-x-60 text-black font-semibold mt-3">
                            <div className="text-black font-semibold">Icon</div>
                            <div>
                              <input
                                type="checkbox"
                                checked={buttonStyling.hover.icon.enabled}
                                onChange={(e) => {
                                  const checked = e.target.checked;
                                  setButtonStyling((prev) => ({
                                    ...prev,
                                    hover: {
                                      ...prev.hover,
                                      icon: {
                                        ...prev.hover.icon,
                                        enabled: checked,
                                        selectedId: checked
                                          ? prev.hover.icon.selectedId
                                          : null,
                                      },
                                    },
                                  }));
                                }}
                                className="border border-gray-800"
                              />
                            </div>
                          </div>

                          {enableIcon && (
                            <div className=" flex-col ">
                              <div className="text-black text-m font-semibold mt-3 ">
                                Choose an icon
                              </div>
                              <div className="flex mt-3">
                                {options.map((options) => (
                                  <label key={options.id} className="space-x-8">
                                    <input
                                      type="radio"
                                      name="buttonStyle"
                                      value={options.id}
                                      checked={
                                        buttonStyling.hover.icon.selectedId ==
                                        options.id
                                      }
                                      onChange={(e) => {
                                        setButtonStyling((prev) => ({
                                          ...prev,
                                          hover: {
                                            ...prev.hover,
                                            icon: {
                                              ...prev.hover.icon,
                                              selectedId: options.id as IconId,
                                            },
                                          },
                                        }));
                                      }}
                                      className="hidden"
                                    />

                                    <div
                                      className={`flex flex-col  justify-center p-4 border-2 rounded-xl transition
                                      ${
                                        buttonStyling.hover.icon.selectedId ===
                                        options.id
                                          ? "border-blue-600 bg-blue-50"
                                          : "border-gray-200 bg-white"
                                      }`}
                                    >
                                      <options.icon
                                        size={24}
                                        className="color-gray-900"
                                      />
                                    </div>
                                  </label>
                                ))}
                              </div>

                              <div className="mt-6 mx-2">
                                <div>
                                  <label className=" text-sm flex font-medium text-gray-900 mb-2">
                                    Icon Color
                                  </label>
                                  <div className="">
                                    <input
                                      type="color"
                                      value={buttonStyling.hover.icon.iconColor}
                                      onChange={(e) => {
                                        const value = e.target.value;
                                        setButtonStyling((prev) => ({
                                          ...prev,

                                          hover: {
                                            ...prev.hover,
                                            icon: {
                                              ...prev.hover.icon,
                                              iconColor: value,
                                            },
                                          },
                                        }));
                                      }}
                                      className="border border-gray-800"
                                    />
                                    <span className="hex-value">
                                      {buttonStyling.hover.icon.iconColor.toUpperCase()}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <div></div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    <hr className="border-gray-200 shadow" />
                    <button
                      className="bg-blue-400 p-4 flex rounded-2xl text-xl"
                      onClick={handleSaveButtonStyling}
                    >
                      Save
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="w-full">
            <div className="rounded-lg border bg-white p-6  w-full">
              <div className="w-full bg-white flex justify-between items-center">
                <div className="text-black font-semibold text-2xl">
                  Preview in Product Page
                </div>
                <div className="text-gray-500 font-medium">Collapsed</div>
                <hr className="border-gray-200 shadow mt-8" />
              </div>
              <div className="mt-10  flex gap-x-10  rounded-lg ">
                <label className="text-m font-semibold">Home</label>
                <label className="text-m font-semibold">Shop</label>

                <label className="text-m font-semibold">Product</label>
              </div>
              <div className="flex ">
                <div className="">
                  <img
                    src=""
                    alt="name"
                    className="border-black border  bg-blue-100 w-60 h-60"
                  />
                </div>
                <div className="text-xl mx-8 font-semibold">
                  Product Name
                  <div className="flex gap-x-4 mt-2">
                    <Star size={14} fill="blue" />
                    <Star size={14} fill="blue" />
                    <Star size={14} fill="blue" />
                    <Star size={14} fill="gray" />
                    <Star size={14} fill="gray" />
                  </div>
                  <span className="text-sm  flex mt-2 text-gray-400">
                    SKU:12345
                  </span>
                  <span className="text-sm ">$12</span>
                  <span className="text-gray-400 flex mt-2   font-normal text-[16px]">
                    Choose where the Request for Quote would appear to match
                    your store layout . Choose the designsof your conponenets
                  </span>
                  <span className="text-m mt-8 ">
                    Size
                    <select
                      disabled
                      className="border flex border-gray-800 py-1 px-8 rounded bg-gray-100 text-black "
                    >
                      <option disabled selected hidden>
                        Size
                      </option>
                      <option>Small</option>
                      <option>Medium</option>
                      <option>Large</option>
                    </select>
                  </span>
                  <span className="text-m flex mt-4">Color</span>
                  <div className="mt-2 flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-red-500 border-2 border-gray-300"></div>
                    <div className="w-8 h-8 rounded-full bg-blue-600 border-2 border-gray-300"></div>
                    <div className="w-8 h-8 rounded-full bg-green-500 border-2 border-gray-300"></div>
                    <div className="w-8 h-8 rounded-full bg-yellow-400 border-2 border-gray-300"></div>
                    <div className="w-8 h-8 rounded-full bg-green-500 border-2 border-gray-300"></div>
                    <div className="w-8 h-8 rounded-full bg-yellow-400 border-2 border-gray-300"></div>
                  </div>
                  <span className="text-m mt-8 ">
                    Quantity
                    <select
                      disabled
                      className="border px-8 flex border-gray-800  justify-center py-1 px-8 rounded bg-gray-100 text-black "
                    >
                      <option disabled selected hidden>
                        1
                      </option>
                      <option>2</option>
                      <option>3</option>
                      <option>4</option>
                    </select>
                  </span>
                  <div className="mt-8 border border-gray-300 rounded-lg p-6 ">
                    {formFields.showHeading && (
                      <h3
                        className="font-semibold mb-4"
                        style={{
                          color: styling.FormStyling.titleColor,
                          fontSize: `${styling.FormStyling.titleFontSize}px`,
                        }}
                      >
                        {formFields.headingText}
                      </h3>
                    )}
                    <div className="space-y-4">
                      <div>
                        <label
                          className="mb-1"
                          style={{
                            color: styling.FieldStyling.labelColor,
                            fontSize: `${styling.FieldStyling.labelFontSize}px`,
                          }}
                        >
                          Name *
                        </label>
                        <input
                          type="text"
                          disabled
                          className="w-full px-3 py-2 bg-white "
                          style={{
                            borderColor: styling.FieldStyling.inputBorderColor,
                            borderWidth: "1px",
                            borderRadius: `${styling.FieldStyling.inputCornerRadius}px`,
                          }}
                          placeholder="Enter your name"
                        />
                      </div>

                      <div>
                        <label
                          className=" mb-1"
                          style={{
                            color: styling.FieldStyling.labelColor,
                            fontSize: `${styling.FieldStyling.labelFontSize}px`,
                          }}
                        >
                          Email *
                        </label>
                        <input
                          type="email"
                          disabled
                          className="w-full px-3 py-2 bg-white"
                          style={{
                            borderColor: styling.FieldStyling.inputBorderColor,
                            borderWidth: "1px",
                            borderRadius: `${styling.FieldStyling.inputCornerRadius}px`,
                          }}
                          placeholder="Enter your email"
                        />
                      </div>

                      {formFields.userDetails.phone?.enabled && (
                        <div>
                          <label
                            className=" mb-1"
                            style={{
                              color: styling.FieldStyling.labelColor,
                              fontSize: `${styling.FieldStyling.labelFontSize}px`,
                            }}
                          >
                            Phone{" "}
                            {formFields.userDetails.phone?.required && "*"}
                          </label>
                          <input
                            type="tel"
                            disabled
                            className="w-full px-3 py-2 bg-white"
                            style={{
                              borderColor:
                                styling.FieldStyling.inputBorderColor,
                              borderWidth: "1px",
                              borderRadius: `${styling.FieldStyling.inputCornerRadius}px`,
                            }}
                            placeholder="Enter your phone"
                          />
                        </div>
                      )}

                      {formFields.userDetails.country?.enabled && (
                        <div>
                          <label
                            className="mb-1"
                            style={{
                              color: styling.FieldStyling.labelColor,
                              fontSize: `${styling.FieldStyling.labelFontSize}px`,
                            }}
                          >
                            Country{" "}
                            {formFields.userDetails.country?.required && "*"}
                          </label>
                          <input
                            type="text"
                            disabled
                            className="w-full px-3 border py-2 bg-white"
                            style={{
                              borderColor:
                                styling.FieldStyling.inputBorderColor,

                              borderRadius: `${styling.FieldStyling.inputCornerRadius}px`,
                            }}
                            placeholder="Enter your country"
                          />
                        </div>
                      )}

                      {formFields.userDetails.company?.enabled && (
                        <div>
                          <label
                            className=" mb-1"
                            style={{
                              color: styling.FieldStyling.labelColor,
                              fontSize: `${styling.FieldStyling.labelFontSize}px`,
                            }}
                          >
                            Company{" "}
                            {formFields.userDetails.company?.required && "*"}
                          </label>
                          <input
                            type="text"
                            disabled
                            className="w-full px-3 border  py-2 bg-white"
                            style={{
                              borderColor:
                                styling.FieldStyling.inputBorderColor,

                              borderRadius: `${styling.FieldStyling.inputCornerRadius}px`,
                            }}
                            placeholder="Enter your company"
                          />
                        </div>
                      )}

                      {formFields.userDetails.quantity?.enabled && (
                        <div>
                          <label
                            className=" mb-1"
                            style={{
                              color: styling.FieldStyling.labelColor,
                              fontSize: `${styling.FieldStyling.labelFontSize}px`,
                            }}
                          >
                            Quantity{" "}
                            {formFields.userDetails.quantity?.required && "*"}
                          </label>
                          <input
                            type="number"
                            disabled
                            className="w-full px-3 border py-2 bg-white"
                            style={{
                              borderColor:
                                styling.FieldStyling.inputBorderColor,

                              borderRadius: `${styling.FieldStyling.inputCornerRadius}px`,
                            }}
                            placeholder="Enter quantity"
                          />
                        </div>
                      )}

                      {formFields.userDetails.message?.enabled && (
                        <div>
                          <label
                            className=" mb-1"
                            style={{
                              color: styling.FieldStyling.labelColor,
                              fontSize: `${styling.FieldStyling.labelFontSize}px`,
                            }}
                          >
                            Message{" "}
                            {formFields.userDetails.message?.required && "*"}
                          </label>
                          <textarea
                            disabled
                            rows={4}
                            className="w-full px-3   border py-2 bg-white"
                            style={{
                              borderColor:
                                styling.FieldStyling.inputBorderColor,
                              borderWidth: "1px",
                              borderRadius: `${styling.FieldStyling.inputCornerRadius}px`,
                            }}
                            placeholder="Enter your message"
                          />
                        </div>
                      )}

                      {formFields.customQuestions.map((question) => (
                        <div key={question.id}>
                          <label
                            className=" mb-1"
                            style={{
                              color: styling.FieldStyling.labelColor,
                              fontSize: `${styling.FieldStyling.labelFontSize}px`,
                            }}
                          >
                            {question.label} {question.required && "*"}
                          </label>

                          {question.answerType === "textarea" ? (
                            <textarea
                              disabled
                              rows={4}
                              className="w-full px-3 border py-2 bg-white"
                              style={{
                                borderColor:
                                  styling.FieldStyling.inputBorderColor,
                                borderWidth: "1px",
                                borderRadius: `${styling.FieldStyling.inputCornerRadius}px`,
                              }}
                            />
                          ) : question.answerType === "checkboxes" ? (
                            <div className="space-y-2">
                              {question.options?.map((opt) => (
                                <label
                                  key={opt.id}
                                  className="flex items-center gap-2"
                                >
                                  <input
                                    type="checkbox"
                                    disabled
                                    className="h-4 w-4"
                                  />
                                  <span className="text-sm">{opt.label}</span>
                                </label>
                              ))}
                            </div>
                          ) : question.answerType === "radio" ? (
                            <div className="space-y-2">
                              {question.options?.map((opt) => (
                                <label
                                  key={opt.id}
                                  className="flex items-center gap-2"
                                >
                                  <input
                                    type="radio"
                                    disabled
                                    name={question.id}
                                    className="h-4 w-4"
                                  />
                                  <span className="text-sm">{opt.label}</span>
                                </label>
                              ))}
                            </div>
                          ) : (
                            <input
                              type={question.answerType}
                              disabled
                              className="w-full px-3 py-2 border bg-white"
                              style={{
                                borderColor:
                                  styling.FieldStyling.inputBorderColor,

                                borderRadius: `${styling.FieldStyling.inputCornerRadius}px`,
                              }}
                            />
                          )}
                        </div>
                      ))}

                      <button
                        disabled
                        className="mt-4 px-6 py-3 font-medium "
                        style={{
                          backgroundColor:
                            styling.FormButton.regular.backgroundColor,
                          color: styling.FormButton.regular.textColor,
                          borderRadius: `${styling.FormButton.regular.cornerRadius}px`,
                          borderColor: styling.FormButton.regular.borderColor,
                        }}
                      >
                        {formFields.submitButton.text}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default RequestQuoteSettings;
