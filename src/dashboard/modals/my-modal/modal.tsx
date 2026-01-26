import React, { type FC, useState, useEffect } from 'react';  
import {
  WixDesignSystemProvider,
  Text,
  Box,
  CustomModalLayout,
  ToggleSwitch,
  Card,
} from '@wix/design-system';
import '@wix/design-system/styles.global.css';
import { dashboard } from '@wix/dashboard';
import { width, height, title } from './modal.json';
import { loadFieldConfig, saveFieldConfig } from '../../../backend/crud-quotes.web'; 

type FieldVisibility = {
  name: boolean;
  email: boolean;
  phone: boolean;
  country: boolean;
  company: boolean;
  quantity: boolean;
  message: boolean;
};

interface ModalProps {
  onClose?: () => void;
}

const Modal: FC<ModalProps> = ({ onClose }) => {
  const [fieldVisibility, setFieldVisibility] = useState<FieldVisibility>({
    name: true, country: true, quantity: true, company: true,
    email: true, phone: true, message: true,
  });
  const [loading, setLoading] = useState(true); 
  const [isSaving, setIsSaving] = useState(false); 
  useEffect(() => {
    loadFieldConfig()
      .then((config) => {
        console.log(' LOADED FROM DB:', config);  
        setFieldVisibility(config);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Failed to load config:', error);
        setLoading(false);
      });
  }, []);

  const toggleField = (field: keyof FieldVisibility) => {
    setFieldVisibility({
      ...fieldVisibility,
      [field]: !fieldVisibility[field],
    });
  };

  const handleCancel = () => {
    console.log('Modal closed');
    dashboard.closeModal();
  };

  const handleApply = async () => {
    setIsSaving(true); 
    try {
      console.log("🔧 Saving to DB:", fieldVisibility);
      const result = await saveFieldConfig(fieldVisibility);
      console.log(" Backend response:", result);
      
      if (result.success) {
        console.log(' Field config saved to database!');
        dashboard.showToast({ 
          message: 'Settings saved successfully', 
          type: 'success' 
        });
        dashboard.closeModal();
      } else {
        console.error('Save failed:', result.error);
        dashboard.showToast({ 
          message: `Failed to save: ${result.error}`, 
          type: 'error' 
        });
      }
    } catch (error: any) {
      console.error('Save error:', error);
      dashboard.showToast({ 
        message: `Error: ${error.message}`, 
        type: 'error' 
      });
    } finally {
      setIsSaving(false); 
    }
  };

  const fields = [
    { key: 'name' as keyof FieldVisibility, label: 'Name', description: 'Full name of the person' },
    { key: 'country' as keyof FieldVisibility, label: 'Country', description: 'Select country from dropdown' },
    { key: 'quantity' as keyof FieldVisibility, label: 'Quantity', description: 'Numeric quantity input' },
    { key: 'company' as keyof FieldVisibility, label: 'Company', description: 'Company or organization name' },
    { key: 'email' as keyof FieldVisibility, label: 'Email', description: 'Email address' },
    { key: 'phone' as keyof FieldVisibility, label: 'Phone', description: 'Contact phone number' },
    { key: 'message' as keyof FieldVisibility, label: 'Message', description: 'Text area for longer messages' },
  ] as { key: keyof FieldVisibility; label: string; description: string }[]; 

  const visibleCount = Object.values(fieldVisibility).filter(Boolean).length;

  if (loading) {
    return (
      <WixDesignSystemProvider features={{ newColorsBranding: true }}>
        <Box padding="SP6" align="center">
          <Text>Loading settings...</Text>
        </Box>
      </WixDesignSystemProvider>
    );
  }

  return (
    <WixDesignSystemProvider features={{ newColorsBranding: true }}>
      <CustomModalLayout
        width={width}
        maxHeight={height}
        primaryButtonText={isSaving ? "Applying..." : "Apply"}
        secondaryButtonText="Cancel"
        primaryButtonOnClick={handleApply}
        secondaryButtonOnClick={handleCancel}
        onCloseButtonClick={handleCancel}
        primaryButtonProps={{ disabled: isSaving }} 
        secondaryButtonProps={{ disabled: isSaving }}
        title={title}
        subtitle="Configure which fields to display in your form"
        content={
          <Box direction="vertical" gap="SP4" padding="SP3">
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

            <Box direction="vertical" gap="SP2">
              {fields.map((field) => {
                const isVisible = fieldVisibility[field.key];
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
                            onChange={() => toggleField(field.key)}
                            disabled={isSaving} // Disable toggles while saving
                          />
                        </Box>
                      </Box>
                    </Card.Content>
                  </Card>
                );
              })}
            </Box>

            <Box padding="SP2">
              <Text size="tiny" secondary>
                {isSaving 
                  ? 'Saving your settings...' 
                  : 'Selected fields will appear in your form'
                }
              </Text>
            </Box>
          </Box>
        }
      />
    </WixDesignSystemProvider>
  );
};

export default Modal;