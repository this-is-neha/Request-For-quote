// import React, { type FC, useEffect, useState } from "react";
// import {
//   Page,
//   WixDesignSystemProvider,
//   Card,
//   Box,
//   Text,
//   Button,
//   FormField,
//   Input,
//   Divider,
//   Dropdown,
// } from "@wix/design-system";
// import "@wix/design-system/styles.global.css";
// import {
//   saveFormCustomization,
//   getFormCustomization,
// } from "../../../backend/crud-quotes.web";

// interface FieldConfig {
//   visible: boolean;
//   width: "full" | "half";
// }

// interface FormDesign {
//   backgroundColor: string;
//   borderRadius: number;
//   borderColor: string;
//   padding: number;
//   formWidth: number;

//   titleText: string;
//   titleColor: string;
//   titleFontSize: number;

//   labelColor: string;
//   labelFontSize: number;

//   inputBorderRadius: number;
//   inputBorderColor: string;
//   inputHeight: number;

//   buttonBgColor: string;
//   buttonTextColor: string;
//   buttonBorderRadius: number;

//   fields: {
//     name: FieldConfig;
//     email: FieldConfig;
//     phone: FieldConfig;
//     country: FieldConfig;
//     company: FieldConfig;
//     quantity: FieldConfig;
//     message: FieldConfig;
//   };
// }

// const FormCustomizationPage: FC = () => {
//   const [form, setForm] = useState<FormDesign>({
//     backgroundColor: "#ffffff",
//     borderRadius: 8,
//     borderColor: "#e0e0e0",
//     padding: 40,
//     formWidth: 650,

//     titleText: "Request for Quote",
//     titleColor: "#6366f1",
//     titleFontSize: 32,

//     labelColor: "#1f2937",
//     labelFontSize: 13,

//     inputBorderRadius: 4,
//     inputBorderColor: "#d1d5db",
//     inputHeight: 44,

//     buttonBgColor: "#7c3aed",
//     buttonTextColor: "#ffffff",
//     buttonBorderRadius: 6,

//     fields: {
//       name: { visible: true, width: "half" },
//       email: { visible: true, width: "half" },
//       phone: { visible: true, width: "half" },
//       country: { visible: true, width: "half" },
//       company: { visible: true, width: "half" },
//       quantity: { visible: true, width: "half" },
//       message: { visible: true, width: "full" },
//     },
//   });

//   const [isSaving, setIsSaving] = useState(false);
//   const [isLoading, setIsLoading] = useState(false);

//   const fetchFormCustomization = async () => {
//     setIsLoading(true);
//     try {
//       const result = await getFormCustomization();
//       console.log("Response of from customization is ", result);
//       if (result.success && result.data) {
//         // Ensure all fields exist and have proper structure
//         const validatedData: FormDesign = {
//           ...form, // fallback
//           ...result.data,
//           fields: {
//             ...form.fields, // fallback
//             ...result.data.fields,
//           },
//         };
//         setForm(validatedData);
//       }
//     } catch (err) {
//       console.error("Failed to load form settings", err);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchFormCustomization();
//   }, []);

//   const handleSave = async () => {
//     setIsSaving(true);
//     try {
//       const result = await saveFormCustomization(form);
//       if (result.success) {
//         alert("Form design saved successfully!");
//         console.log("Saved to database");
//       } else {
//         throw new Error(result.error);
//       }
//     } catch (err) {
//       console.error("Save failed", err);
//       alert("Failed to save form design");
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   const resetToDefault = () => {
//     setForm({
//       backgroundColor: "#ffffff",
//       borderRadius: 8,
//       borderColor: "#e0e0e0",
//       padding: 40,
//       formWidth: 650,
//       titleText: "Request for Quote",
//       titleColor: "#6366f1",
//       titleFontSize: 32,
//       labelColor: "#1f2937",
//       labelFontSize: 13,
//       inputBorderRadius: 4,
//       inputBorderColor: "#d1d5db",
//       inputHeight: 44,
//       buttonBgColor: "#7c3aed",
//       buttonTextColor: "#ffffff",
//       buttonBorderRadius: 6,
//       fields: {
//         name: { visible: true, width: "half" },
//         email: { visible: true, width: "half" },
//         phone: { visible: true, width: "half" },
//         country: { visible: true, width: "half" },
//         company: { visible: true, width: "half" },
//         quantity: { visible: true, width: "half" },
//         message: { visible: true, width: "full" },
//       },
//     });
//   };

//   const fieldLabels: Record<keyof FormDesign["fields"], string> = {
//     name: "Name",
//     email: "Email",
//     phone: "Phone",
//     country: "Country",
//     company: "Company",
//     quantity: "Quantity",
//     message: "Message",
//   };

//   const renderField = (
//     key: keyof FormDesign["fields"],
//     config: FieldConfig,
//   ) => {
//     const isTextarea = key === "message";
//     const width = config.width === "full" ? "100%" : "calc(50% - 9px)";

//     return (
//       <div
//         key={key}
//         style={{
//           width,
//           minWidth: config.width === "half" ? "200px" : undefined,
//         }}
//       >
//         <label
//           style={{
//             color: form.labelColor,
//             fontSize: `${form.labelFontSize}px`,
//             fontWeight: "500",
//             display: "block",
//             marginBottom: "6px",
//           }}
//         >
//           {fieldLabels[key]}
//         </label>
//         {isTextarea ? (
//           <textarea
//             placeholder={`Enter your ${fieldLabels[key].toLowerCase()}`}
//             rows={4}
//             style={{
//               background: "#ffffff",
//               color: "#111827",
//               borderRadius: `${form.inputBorderRadius}px`,
//               border: `1px solid ${form.inputBorderColor}`,
//               fontSize: 14,
//               padding: "12px",
//               outline: "none",
//               width: "100%",
//               fontFamily: "inherit",
//               resize: "vertical",
//               boxSizing: "border-box",
//             }}
//           />
//         ) : key === "country" ? (
//           <select
//             style={{
//               background: "#ffffff",
//               color: "#111827",
//               borderRadius: `${form.inputBorderRadius}px`,
//               border: `1px solid ${form.inputBorderColor}`,
//               fontSize: 14,
//               height: `${form.inputHeight}px`,
//               padding: "0 12px",
//               outline: "none",
//               width: "100%",
//               boxSizing: "border-box",
//             }}
//           >
//             <option value="">Select country</option>
//             <option value="us">United States</option>
//             <option value="uk">United Kingdom</option>
//             <option value="ca">Canada</option>
//           </select>
//         ) : (
//           <input
//             placeholder={`Enter your ${fieldLabels[key].toLowerCase()}`}
//             type={key === "quantity" ? "number" : "text"}
//             style={{
//               background: "#ffffff",
//               color: "#111827",
//               borderRadius: `${form.inputBorderRadius}px`,
//               border: `1px solid ${form.inputBorderColor}`,
//               fontSize: 14,
//               height: `${form.inputHeight}px`,
//               padding: "0 12px",
//               outline: "none",
//               width: "100%",
//               boxSizing: "border-box",
//             }}
//           />
//         )}
//       </div>
//     );
//   };

//   return (
//     <WixDesignSystemProvider features={{ newColorsBranding: true }}>
//       <Page>
//         <Page.Header
//           title="Form Customization"
//           subtitle="Design and customize your contact form styling with live preview"
//           actionsBar={
//             <Box gap="SP2">
//               <Button
//                 size="small"
//                 priority="secondary"
//                 onClick={fetchFormCustomization}
//                 disabled={isLoading || isSaving}
//               >
//                 Reload
//               </Button>
//               <Button
//                 size="small"
//                 priority="secondary"
//                 onClick={resetToDefault}
//                 disabled={isLoading || isSaving}
//               >
//                 Reset to Default
//               </Button>
//             </Box>
//           }
//         />

//         <Page.Content>
//           <Box padding="SP5" direction="vertical" gap="SP5">
           
//             <Card>
//               <Box padding="SP6" direction="vertical" gap="SP4">
//                 <Box direction="vertical" gap="SP2">
//                   <Text size="medium" weight="bold">
//                     Live Preview
//                   </Text>
//                   <Text size="small" secondary>
//                     See your styling changes in real-time
//                   </Text>
//                 </Box>

//                 <Divider />

//                 {isLoading ? (
//                   <Box padding="120px" align="center">
//                     <Text secondary>Loading current design...</Text>
//                   </Box>
//                 ) : (
//                   <div
//                     style={{
//                       background:
//                         "linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)",
//                       borderRadius: "12px",
//                       padding: "80px 20px",
//                       overflowX: "auto",
//                       display: "flex",
//                       justifyContent: "center",
//                       alignItems: "center",
//                     }}
//                   >
//                     <div
//                       style={{
//                         backgroundColor: form.backgroundColor,
//                         borderRadius: `${form.borderRadius}px`,
//                         border: `2px solid ${form.borderColor}`,
//                         padding: `${form.padding}px`,
//                         width: `${form.formWidth}px`,
//                         maxWidth: "100%",
//                         boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
//                       }}
//                     >
//                       <h2
//                         style={{
//                           color: form.titleColor,
//                           fontSize: `${form.titleFontSize}px`,
//                           fontWeight: "bold",
//                           marginBottom: "24px",
//                           marginTop: 0,
//                           textAlign: "center",
//                         }}
//                       >
//                         {form.titleText}
//                       </h2>

//                       <div
//                         style={{
//                           display: "flex",
//                           flexWrap: "wrap",
//                           gap: "18px",
//                         }}
//                       >
//                         {Object.entries(form.fields)
//                           .filter(([_, config]) => config.visible)
//                           .map(([key, config]) =>
//                             renderField(
//                               key as keyof FormDesign["fields"],
//                               config,
//                             ),
//                           )}
//                       </div>

//                       <div
//                         style={{
//                           display: "flex",
//                           justifyContent: "center",
//                           marginTop: "24px",
//                         }}
//                       >
//                         <button
//                           style={{
//                             padding: "12px 32px",
//                             borderRadius: `${form.buttonBorderRadius}px`,
//                             border: "none",
//                             backgroundColor: form.buttonBgColor,
//                             color: form.buttonTextColor,
//                             cursor: "pointer",
//                             fontWeight: 600,
//                             fontSize: 15,
//                             transition: "all 0.2s ease",
//                           }}
//                           onMouseEnter={(e) => {
//                             e.currentTarget.style.transform =
//                               "translateY(-2px)";
//                             e.currentTarget.style.boxShadow =
//                               "0 6px 16px rgba(0,0,0,0.15)";
//                           }}
//                           onMouseLeave={(e) => {
//                             e.currentTarget.style.transform = "translateY(0)";
//                             e.currentTarget.style.boxShadow = "none";
//                           }}
//                         >
//                           Submit
//                         </button>
//                       </div>
//                     </div>
//                   </div>
//                 )}
//               </Box>
//             </Card>

         
//             <Card>
//               <Box padding="SP6" direction="vertical" gap="SP5">
//                 <Box direction="vertical" gap="SP2">
//                   <Text size="medium" weight="bold">
//                     Styling Options
//                   </Text>
//                   <Text size="small" secondary>
//                     Adjust form appearance, colors, and typography
//                   </Text>
//                 </Box>

//                 <Divider />

//                 <Box
//                   direction="horizontal"
//                   gap="SP5"
//                   style={{
//                     overflowX: "auto",
//                     paddingBottom: "16px",
//                   }}
//                 >
//                   <div
//                     style={{
//                       display: "grid",
//                       gridTemplateColumns:
//                         "repeat(auto-fit, minmax(280px, 1fr))",
//                       gap: "40px",
//                       width: "100%",
//                     }}
//                   >
                   
//                     <Box direction="vertical" gap="SP4">
//                       <Box
//                         padding="SP3"
//                         backgroundColor="#f9fafb"
//                         borderRadius="8px"
//                       >
//                         <Text weight="bold" size="small">
//                           📦 Form Container
//                         </Text>
//                       </Box>
//                       <FormField label="Width">
//                         <Input
//                           type="number"
//                           value={form.formWidth}
//                           onChange={(e) =>
//                             setForm({
//                               ...form,
//                               formWidth: Number(e.target.value) || 400,
//                             })
//                           }
//                           disabled={isLoading || isSaving}
//                           suffix="px"
//                         />
//                       </FormField>
//                       <FormField label="Background Color">
//                         <Input
//                           type="color"
//                           value={form.backgroundColor}
//                           onChange={(e) =>
//                             setForm({
//                               ...form,
//                               backgroundColor: e.target.value,
//                             })
//                           }
//                           disabled={isLoading || isSaving}
//                         />
//                       </FormField>
//                       <FormField label="Border Radius">
//                         <Input
//                           type="number"
//                           value={form.borderRadius}
//                           onChange={(e) =>
//                             setForm({
//                               ...form,
//                               borderRadius: Number(e.target.value),
//                             })
//                           }
//                           disabled={isLoading || isSaving}
//                           suffix="px"
//                         />
//                       </FormField>
//                       <FormField label="Border Color">
//                         <Input
//                           type="color"
//                           value={form.borderColor}
//                           onChange={(e) =>
//                             setForm({ ...form, borderColor: e.target.value })
//                           }
//                           disabled={isLoading || isSaving}
//                         />
//                       </FormField>
//                       <FormField label="Padding">
//                         <Input
//                           type="number"
//                           value={form.padding}
//                           onChange={(e) =>
//                             setForm({
//                               ...form,
//                               padding: Number(e.target.value),
//                             })
//                           }
//                           disabled={isLoading || isSaving}
//                           suffix="px"
//                         />
//                       </FormField>
//                     </Box>

//                     {/* Title */}
//                     <Box direction="vertical" gap="SP4">
//                       <Box
//                         padding="SP3"
//                         backgroundColor="#f9fafb"
//                         borderRadius="8px"
//                       >
//                         <Text weight="bold" size="small">
//                           📝 Title Styling
//                         </Text>
//                       </Box>
//                       <FormField label="Title Text">
//                         <Input
//                           value={form.titleText}
//                           onChange={(e) =>
//                             setForm({ ...form, titleText: e.target.value })
//                           }
//                           disabled={isLoading || isSaving}
//                           placeholder="Enter title"
//                         />
//                       </FormField>
//                       <FormField label="Title Color">
//                         <Input
//                           type="color"
//                           value={form.titleColor}
//                           onChange={(e) =>
//                             setForm({ ...form, titleColor: e.target.value })
//                           }
//                           disabled={isLoading || isSaving}
//                         />
//                       </FormField>
//                       <FormField label="Title Font Size">
//                         <Input
//                           type="number"
//                           value={form.titleFontSize}
//                           onChange={(e) =>
//                             setForm({
//                               ...form,
//                               titleFontSize: Number(e.target.value),
//                             })
//                           }
//                           disabled={isLoading || isSaving}
//                           suffix="px"
//                         />
//                       </FormField>
//                     </Box>

                    
//                     <Box direction="vertical" gap="SP4">
//                       <Box
//                         padding="SP3"
//                         backgroundColor="#f9fafb"
//                         borderRadius="8px"
//                       >
//                         <Text weight="bold" size="small">
//                           🏷️ Field Labels
//                         </Text>
//                       </Box>
//                       <FormField label="Label Color">
//                         <Input
//                           type="color"
//                           value={form.labelColor}
//                           onChange={(e) =>
//                             setForm({ ...form, labelColor: e.target.value })
//                           }
//                           disabled={isLoading || isSaving}
//                         />
//                       </FormField>
//                       <FormField label="Label Font Size">
//                         <Input
//                           type="number"
//                           value={form.labelFontSize}
//                           onChange={(e) =>
//                             setForm({
//                               ...form,
//                               labelFontSize: Number(e.target.value),
//                             })
//                           }
//                           disabled={isLoading || isSaving}
//                           suffix="px"
//                         />
//                       </FormField>
//                     </Box>

                  
//                     <Box direction="vertical" gap="SP4">
//                       <Box
//                         padding="SP3"
//                         backgroundColor="#f9fafb"
//                         borderRadius="8px"
//                       >
//                         <Text weight="bold" size="small">
//                           ✏️ Input Fields
//                         </Text>
//                       </Box>
//                       <FormField label="Border Radius">
//                         <Input
//                           type="number"
//                           value={form.inputBorderRadius}
//                           onChange={(e) =>
//                             setForm({
//                               ...form,
//                               inputBorderRadius: Number(e.target.value),
//                             })
//                           }
//                           disabled={isLoading || isSaving}
//                           suffix="px"
//                         />
//                       </FormField>
//                       <FormField label="Border Color">
//                         <Input
//                           type="color"
//                           value={form.inputBorderColor}
//                           onChange={(e) =>
//                             setForm({
//                               ...form,
//                               inputBorderColor: e.target.value,
//                             })
//                           }
//                           disabled={isLoading || isSaving}
//                         />
//                       </FormField>
//                       <FormField label="Input Height">
//                         <Input
//                           type="number"
//                           value={form.inputHeight}
//                           onChange={(e) =>
//                             setForm({
//                               ...form,
//                               inputHeight: Number(e.target.value),
//                             })
//                           }
//                           disabled={isLoading || isSaving}
//                           suffix="px"
//                         />
//                       </FormField>
//                     </Box>

                
//                     <Box direction="vertical" gap="SP4">
//                       <Box
//                         padding="SP3"
//                         backgroundColor="#f9fafb"
//                         borderRadius="8px"
//                       >
//                         <Text weight="bold" size="small">
//                           🔘 Submit Button
//                         </Text>
//                       </Box>
//                       <FormField label="Background Color">
//                         <Input
//                           type="color"
//                           value={form.buttonBgColor}
//                           onChange={(e) =>
//                             setForm({ ...form, buttonBgColor: e.target.value })
//                           }
//                           disabled={isLoading || isSaving}
//                         />
//                       </FormField>
//                       <FormField label="Text Color">
//                         <Input
//                           type="color"
//                           value={form.buttonTextColor}
//                           onChange={(e) =>
//                             setForm({
//                               ...form,
//                               buttonTextColor: e.target.value,
//                             })
//                           }
//                           disabled={isLoading || isSaving}
//                         />
//                       </FormField>
//                       <FormField label="Border Radius">
//                         <Input
//                           type="number"
//                           value={form.buttonBorderRadius}
//                           onChange={(e) =>
//                             setForm({
//                               ...form,
//                               buttonBorderRadius: Number(e.target.value),
//                             })
//                           }
//                           disabled={isLoading || isSaving}
//                           suffix="px"
//                         />
//                       </FormField>
//                     </Box>

                   
//                     <Box direction="vertical" gap="SP4">
//                       <Box
//                         padding="SP3"
//                         backgroundColor="#f9fafb"
//                         borderRadius="8px"
//                       >
//                         <Text weight="bold" size="small">
//                           📐 Field Layout
//                         </Text>
//                       </Box>

//                       {Object.entries(form.fields).map(([key, config]) => (
//                         <Box key={key} direction="vertical" gap="SP2">
//                           <Text size="small" weight="normal">
//                             {fieldLabels[key as keyof FormDesign["fields"]]}
//                           </Text>
                          
                       
//                           <Box direction="horizontal" gap="SP2" align="center">
//                             <input
//                               type="checkbox"
//                               id={`visible-${key}`}
//                               checked={config.visible}
//                               onChange={(e) =>
//                                 setForm({
//                                   ...form,
//                                   fields: {
//                                     ...form.fields,
//                                     [key]: { ...config, visible: e.target.checked },
//                                   },
//                                 })
//                               }
//                               disabled={isLoading || isSaving}
//                               style={{ margin: 0 }}
//                             />
//                             <label 
//                               htmlFor={`visible-${key}`} 
//                               style={{ 
//                                 fontSize: '13px', 
//                                 margin: 0,
//                                 cursor: isLoading || isSaving ? 'not-allowed' : 'pointer'
//                               }}
//                             >
//                               Show field
//                             </label>
//                           </Box>
                          
                       
//                           <Dropdown
//                             placeholder="Select width"
//                             options={[
//                               { id: "half", value: "Half Width (50%)" },
//                               { id: "full", value: "Full Width (100%)" },
//                             ]}
//                             selectedId={config.width}
//                             onSelect={(option) =>
//                               setForm({
//                                 ...form,
//                                 fields: {
//                                   ...form.fields,
//                                   [key]: {
//                                     ...config,
//                                     width: option.id as "half" | "full",
//                                   },
//                                 },
//                               })
//                             }
//                             disabled={isLoading || isSaving}
//                           />
//                         </Box>
//                       ))}
//                     </Box>
//                   </div>
//                 </Box>

//                 <Divider />

//                 <Box direction="horizontal" gap="SP3" align="right">
//                   <Button
//                     priority="secondary"
//                     onClick={handleSave}
//                     disabled={isSaving || isLoading}
//                   >
//                     {isSaving ? "Saving..." : "Save Changes"}
//                   </Button>
//                 </Box>
//               </Box>
//             </Card>
//           </Box>
//         </Page.Content>
//       </Page>
//     </WixDesignSystemProvider>
//   );
// };

// export default FormCustomizationPage;



import React, { useState, useEffect } from 'react';
import { savePluginSlot, getPluginSlot } from '../../../backend/crud-quotes.web'; 


const availableSlots = [

  { id: 'product-page-above-fold',          position: 'product-page', label: 'Top of Page (Above Fold / Hero)' },
  { id: 'product-page-title-below',         position: 'product-page', label: 'Below Product Title' },
  { id: 'product-page-price-below',         position: 'product-page', label: 'Below Price' },
  { id: 'product-page-description-below',   position: 'product-page', label: 'Below Description' },
  { id: 'product-page-add-to-cart-below',   position: 'product-page', label: 'Below Add to Cart / Buy Now Buttons' },
  { id: 'product-page-bottom',              position: 'product-page', label: 'Bottom of Entire Product Page' },

  
  { id: 'product-page-details-4',           position: 'product-page', label: 'Details Section 4 (near color/size/options)' },
  { id: 'product-page-details-5',           position: 'product-page', label: 'Details Section 5 (near custom text field)' },
  { id: 'product-page-details-6',           position: 'product-page', label: 'Details Section 6 (near subscriptions)' },
  { id: 'product-page-details-7',           position: 'product-page', label: 'Details Section 7 (near quantity & stock info)' },
  { id: 'product-page-details-8',           position: 'product-page', label: 'Details Section 8 (near Add to Cart area)' },
  { id: 'product-page-details-9',           position: 'product-page', label: 'Details Section 9 (bottom of details block)' },
];

const DashboardPage: React.FC = () => {
  const [selectedSlot, setSelectedSlot] = useState<{
    id: string;
    position: string;
    label: string;
  } | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  
  useEffect(() => {
    const fetchCurrentSlot = async () => {
      try {
        const response = await getPluginSlot();
        if (response.success && response.data) {
         
          const found = availableSlots.find(s => s.id === response.data.id);
          setSelectedSlot(found || availableSlots[0]); 
        } else {
          setSelectedSlot(availableSlots[0]);
        }
      } catch (err) {
        console.error('Failed to load current slot:', err);
        setMessage({ text: 'Failed to load current position', type: 'error' });
        setSelectedSlot(availableSlots[0]);
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentSlot();
  }, []);


  const handleSlotChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = e.target.value;
    const newSlot = availableSlots.find(slot => slot.id === selectedId);

    if (!newSlot) return;

    setSelectedSlot(newSlot);
    await saveNewSlot(newSlot);
  };

  
  const handleSave = () => {
    if (selectedSlot) {
      saveNewSlot(selectedSlot);
    }
  };

  const saveNewSlot = async (slot: { id: string; position: string; label: string }) => {
    setSaving(true);
    setMessage(null);

    try {
      const response = await savePluginSlot({ selectedSlot: slot });
      console.log("resposne form slot is ", response)
      if (response.success) {
        setMessage({ 
          text: response.message || 'Position updated successfully! Refresh your product page to see the change.', 
          type: 'success' 
        });
      } else {
        setMessage({ 
          text: response.error || 'Failed to update plugin position', 
          type: 'error' 
        });
      }
    } catch (err: any) {
      console.error('Save error:', err);
      setMessage({ 
        text: err.message || 'Something went wrong. Please try again.', 
        type: 'error' 
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div style={{ padding: '40px', textAlign: 'center' }}>Loading current plugin position...</div>;
  }

  return (
    <div style={{ 
      padding: '24px', 
      maxWidth: '700px', 
      margin: '0 auto', 
      fontFamily: 'system-ui, sans-serif' 
    }}>
      <h1 style={{ marginBottom: '8px' }}>Quote App Position</h1>
      <p style={{ color: '#555', marginBottom: '24px' }}>
        Choose where your Quote app should appear on the product page.
      </p>

      <div style={{ marginBottom: '16px' }}>
        <label 
          htmlFor="slot-select" 
          style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}
        >
          Select Plugin Position:
        </label>
        <select
          id="slot-select"
          value={selectedSlot?.id || ''}
          onChange={handleSlotChange}
          disabled={saving}
          style={{
            width: '100%',
            padding: '12px',
            fontSize: '16px',
            border: '1px solid #ccc',
            borderRadius: '6px',
            backgroundColor: saving ? '#f5f5f5' : 'white',
          }}
        >
          {availableSlots.map(slot => (
            <option key={slot.id} value={slot.id}>
              {slot.label}
            </option>
          ))}
        </select>
      </div>

     
      <button
        onClick={handleSave}
        disabled={saving || !selectedSlot}
        style={{
          padding: '12px 24px',
          backgroundColor: saving ? '#aaa' : '#0066cc',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: saving ? 'not-allowed' : 'pointer',
          fontSize: '16px',
        }}
      >
        {saving ? 'Saving...' : 'Save Position'}
      </button>
     

      {message && (
        <div
          style={{
            marginTop: '24px',
            padding: '16px',
            borderRadius: '8px',
            backgroundColor: message.type === 'success' ? '#e6ffed' : '#ffebee',
            color: message.type === 'success' ? '#006400' : '#c62828',
            border: `1px solid ${message.type === 'success' ? '#a5d6a7' : '#ef9a9a'}`,
          }}
        >
          {message.text}
        </div>
      )}

      <div style={{ 
        marginTop: '32px', 
        fontSize: '14px', 
        color: '#666', 
        lineHeight: 1.5 
      }}>
        <strong>Note:</strong> After changing the position, refresh the product page in the Wix Editor or on your live site to see the update. Some slots may behave slightly differently depending on your product page layout (New vs Classic).
      </div>
    </div>
  );
};

export default DashboardPage;