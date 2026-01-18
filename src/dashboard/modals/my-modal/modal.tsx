import React, { type FC, useState } from 'react';
import { dashboard } from '@wix/dashboard';
import {
  WixDesignSystemProvider,
  Text,
  Box,
  CustomModalLayout,
  ToggleSwitch,
  Card,
} from '@wix/design-system';
import '@wix/design-system/styles.global.css';
import { width, height, title } from './modal.json';
import { API_ENDPOINTS } from '../../../config.js';
const Modal: FC = () => {
  const [fieldVisibility, setFieldVisibility] = useState({
    name: true,
    country: true,
    quantity: true,
    company: true,
    email: true,
    phone: true,
    message: true,
  });

//   const handleApply = async () => {
//   try {
//     console.log('Saving Field Visibility Settings:', fieldVisibility);
    
//     // Save to backend function
//     const response = await fetch('/_functions/saveFormConfig', {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json',
//       },
//       body: JSON.stringify(fieldVisibility),
//     });

//     if (response.ok) {
//       dashboard.showToast({
//         message: 'Settings saved successfully!',
//         type: 'success',
//       });
//       dashboard.closeModal();
//     } else {
//       dashboard.showToast({
//         message: 'Failed to save settings',
//         type: 'error',
//       });
//     }
//   } catch (error) {
//     console.error('Error saving settings:', error);
//     dashboard.showToast({
//       message: 'Error saving settings',
//       type: 'error',
//     });
//   }
// };
  

const handleApply = async () => {
  try {
    console.log('Saving Field Visibility Settings:', fieldVisibility);
    
    // Save to backend function
    const response = await fetch(API_ENDPOINTS.saveFormConfig, { // ← CHANGED THIS LINE
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(fieldVisibility),
    });

    if (response.ok) {
      dashboard.showToast({
        message: 'Settings saved successfully!',
        type: 'success',
      });
      dashboard.closeModal();
    } else {
      dashboard.showToast({
        message: 'Failed to save settings',
        type: 'error',
      });
    }
  } catch (error) {
    console.error('Error saving settings:', error);
    dashboard.showToast({
      message: 'Error saving settings',
      type: 'error',
    });
  }
};const toggleField = (field: keyof typeof fieldVisibility) => {
    setFieldVisibility({
      ...fieldVisibility,
      [field]: !fieldVisibility[field],
    });
  };

  const fields = [
    { key: 'name', label: 'Name', description: 'Full name of the person' },
    { key: 'country', label: 'Country', description: 'Select country from dropdown' },
    { key: 'quantity', label: 'Quantity', description: 'Numeric quantity input' },
    { key: 'company', label: 'Company', description: 'Company or organization name' },
    { key: 'email', label: 'Email', description: 'Email address' },
    { key: 'phone', label: 'Phone', description: 'Contact phone number' },
    { key: 'message', label: 'Message', description: 'Text area for longer messages' },
  ];

  const visibleCount = Object.values(fieldVisibility).filter(Boolean).length;

  return (
    <WixDesignSystemProvider features={{ newColorsBranding: true }}>
      <CustomModalLayout
        width={width}
        maxHeight={height}
        primaryButtonText="Apply"
        secondaryButtonText="Cancel"
        primaryButtonOnClick={handleApply}
        secondaryButtonOnClick={() => dashboard.closeModal()}
        title={title}
        subtitle="Configure which fields to display in your form"
        content={
          <Box direction="vertical" gap="SP4" padding="SP3">
            {/* Summary */}
            <Box 
              padding="SP3" 
              backgroundColor="B10"
              direction="horizontal"
              align="space-between"
            >
              <Text size="small" weight="bold">
                Visible Fields: {visibleCount} / {fields.length}
              </Text>
            </Box>

            {/* Field List */}
            <Box direction="vertical" gap="SP2">
              {fields.map((field) => {
                const isVisible = fieldVisibility[field.key as keyof typeof fieldVisibility];
                return (
                  <Card key={field.key}>
                    <Card.Content>
                      <Box 
                        direction="horizontal" 
                        align="space-between" 
                        verticalAlign="middle"
                        padding="SP3"
                      >
                        <Box direction="vertical" gap="SP1">
                          <Text size="medium" weight="normal">
                            {field.label}
                          </Text>
                          <Text size="tiny" secondary>
                            {field.description}
                          </Text>
                        </Box>
                        
                        <Box direction="horizontal" gap="SP2" align="center">
                          <Text size="tiny" secondary>
                            {isVisible ? 'Show' : 'Hide'}
                          </Text>
                          <ToggleSwitch
                            checked={isVisible}
                            onChange={() => toggleField(field.key as keyof typeof fieldVisibility)}
                          />
                        </Box>
                      </Box>
                    </Card.Content>
                  </Card>
                );
              })}
            </Box>

            {/* Info */}
            <Box padding="SP2">
              <Text size="tiny" secondary>
                Selected fields will appear in your form
              </Text>
            </Box>
          </Box>
        }
      />
    </WixDesignSystemProvider>
  );
};

export default Modal;