import React, { type FC, useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import reactToWebComponent from 'react-to-webcomponent';
import styles from './plugin.module.css';
import { submitQuote, loadFieldConfig, getFormCustomization, isProductEnabled, loadButtonCustomization } from '../../../../backend/crud-quotes.web';

interface FormCustomization {
  backgroundColor: string;
  borderColor: string;
  borderRadius: number;
  buttonBgColor: string;
  buttonBorderRadius: number;
  buttonTextColor: string;
  fields: Record<string, { visible: boolean; width: string }>;
  formWidth: number;
  inputBorderColor: string;
  inputBorderRadius: number;
  inputHeight: number;
  labelColor: string;
  labelFontSize: number;
  padding: number;
  titleColor: string;
  titleFontSize: number;
  titleText: string;
}

type Props = {
  productId?: string;
};

const CustomElement: FC<Props> = ({ productId }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isLoadingConfig, setIsLoadingConfig] = useState(true);
  const [isProductAllowed, setIsProductAllowed] = useState(false);
  const [isCheckingProduct, setIsCheckingProduct] = useState(true); 
  const [buttonCustomization, setButtonCustomization] = useState<any>(null);
  const [formCustomization, setFormCustomization] = useState<FormCustomization | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [fieldVisibility, setFieldVisibility] = useState({
    name: true, email: true, phone: true, country: true,
    company: true, quantity: true, message: true
  });

  
  console.log("Received productId:", productId);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    country: '',
    company: '',
    quantity: '',
    message: '',
  });

  const getFormContainerStyle = (): React.CSSProperties => {
    if (!formCustomization) return {};
    return {
      backgroundColor: formCustomization.backgroundColor,
      borderRadius: `${formCustomization.borderRadius}px`,
      border: `2px solid ${formCustomization.borderColor}`,
      padding: `${formCustomization.padding}px`,
      width: `${formCustomization.formWidth}px`,
      maxWidth: "100%",
      boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
      boxSizing: 'border-box' as const
    };
  };




  const getInputStyle = (): React.CSSProperties => {
    if (!formCustomization) return {};
    return {
      border: `1px solid ${formCustomization.inputBorderColor}`,
      borderRadius: formCustomization.inputBorderRadius,
      height: formCustomization.inputHeight,
      padding: '0 12px',
      width: '100%',
      boxSizing: 'border-box' as const
    };
  };

  const getLabelStyle = (): React.CSSProperties => {
    if (!formCustomization) return {};
    return {
      color: formCustomization.labelColor,
      fontSize: formCustomization.labelFontSize,
      fontWeight: 500 as const,
      display: 'block',
      marginBottom: '6px'
    };
  };

  const getTitleStyle = (): React.CSSProperties => {
    if (!formCustomization) return {};
    return {
      color: formCustomization.titleColor,
      fontSize: `${formCustomization.titleFontSize}px`,
      fontWeight: "bold" as const
    };
  };

  const getSubmitButtonStyle = (): React.CSSProperties => {
    if (!formCustomization) return {};
    return {
      backgroundColor: formCustomization.buttonBgColor,
      color: formCustomization.buttonTextColor,
      borderRadius: formCustomization.buttonBorderRadius,
      padding: '12px 32px',
      border: 'none',
      fontWeight: 600 as const,
      fontSize: '15px',
      cursor: 'pointer',
      transition: 'all 0.2s ease'
    };
  };

  const getFieldStyle = (fieldWidth: string): React.CSSProperties => {
    if (!formCustomization) return {};
    return fieldWidth === 'full' ? 
      { width: '100%', marginBottom: '18px' } : 
      { flex: 1, marginBottom: '18px' };
  };

  const getIcon = (iconType: string) => {
    const icons: Record<string, string> = {
      arrow: '→',
      check: '✓',
      star: '★',
      heart: '♥',
      mail: '✉',
      cart: '🛒',
      user: '👤',
    };
    return icons[iconType] || '';
  };

  useEffect(() => {
    const fetchFrom = async () => {
      try {
        const response = await getFormCustomization();

        console.log("Response from form is ", response);
        if (response.success && response.data) {
          setFormCustomization(response.data);
        }
      } catch (exception: any) {
        console.log("The err is ", exception);
      }
      
    };
    fetchFrom();
  }, []);

  useEffect(() => {
    const button = async () => {
      try {
        const response = await loadButtonCustomization();
        console.log("Response from button is ", response);
        if (response && response.data) {
          setButtonCustomization(response.data);
        }
      } catch (err) {
        console.log("Err in button is ", err);
      }
    };
    button();
  }, []);

  useEffect(() => {
    const checkProduct = async () => {
      if (!productId) {
        setIsCheckingProduct(false);
        setIsProductAllowed(false);
        return;
      }
      try {
        setIsCheckingProduct(true);
        const enabled = await isProductEnabled(productId);
        console.log('Product enabled status:', enabled);
        setIsProductAllowed(enabled);
      } catch (error) {
        console.error('Failed to check product status:', error);
        setIsProductAllowed(false);
      } finally {
        setIsCheckingProduct(false);
      }
    };
    checkProduct();
  }, [productId]);

  useEffect(() => {
    const fetchConfig = async () => {
      setIsLoadingConfig(true); 
      try {
        const config = await loadFieldConfig();
        console.log('LOADED FROM DB:', config);
        setFieldVisibility(config);  
      } catch (error) {
        console.error('Failed to load config:', error);
      } finally {
        setIsLoadingConfig(false); 
      }
    };
    fetchConfig();
  }, []);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : 'unset';
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  const validateField = (field: string, value: string): string => {
    if (field === 'email' && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) return 'Please enter a valid email address';
    }
    if (field === 'phone' && value) {
      const cleanedPhone = value.replace(/[\s\-\(\)\+]/g, '');
      const phoneRegex = /^\d+$/;
      if (!phoneRegex.test(cleanedPhone)) {
        return 'Please enter a valid phone number (digits only)';
      }
      if (cleanedPhone.length < 7) {
        return 'Phone number must be at least 7 digits';
      }
      if (cleanedPhone.length > 15) {
        return 'Phone number cannot exceed 15 digits';
      }
    }
    if (field === 'quantity' && value) {
      const num = parseInt(value);
      if (isNaN(num) || num <= 0) return 'Quantity must be a positive number';
    }
    return '';
  };

  const handleChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      const newErrors = { ...errors };
      delete newErrors[field];
      setErrors(newErrors);
    }
  };

  const handleBlur = (field: string, value: string) => {
    const error = validateField(field, value);
    if (error) setErrors({ ...errors, [field]: error });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrors({});
    const newErrors: Record<string, string> = {};

    
    Object.keys(formData).forEach(field => {
      const fieldConfig = formCustomization?.fields[field];
      const isVisible = fieldVisibility[field as keyof typeof fieldVisibility];
      
      if (fieldConfig?.visible && isVisible) {
        if (!formData[field as keyof typeof formData]?.toString().trim()) {
          newErrors[field as string] = `${field.charAt(0).toUpperCase() + field.slice(1)} is required`;
        }
        const validationError = validateField(field, formData[field as keyof typeof formData] || '');
        if (validationError) {
          newErrors[field as string] = validationError;
        }
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setIsSubmitting(false);
      return;
    }

    try {
      console.log("Submitting quote for product:", productId);
      const result = await submitQuote({
        ...formData,
        productId,
      });
      console.log("Submit result:", result);

      if (result) {
        setShowSuccess(true);
        setTimeout(() => {
          setIsOpen(false);
          setShowSuccess(false);
          setFormData({
            name: "", email: "", phone: "", country: "", company: "", quantity: "", message: "",
          });
        }, 2000);
      }
    } catch (error: any) {
      console.error("Submit failed:", error);
      setErrors({ submit: "Failed to submit quote request" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const countryOptions = [
    'United States', 'United Kingdom', 'Canada', 'Australia', 'India',
    'Germany', 'France', 'Japan', 'China', 'Brazil', 'Mexico',
    'Spain', 'Italy', 'Netherlands', 'Singapore', 'South Korea',
    'Switzerland', 'Sweden', 'Norway', 'Other',
  ];

  const SuccessMessage = () => (
    <div className={styles.successContainer}>
      <div className={styles.successIcon}>
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="30" stroke="#10b981" strokeWidth="4" fill="none" />
          <path d="M20 32L28 40L44 24" stroke="#10b981" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <h3>Request Submitted!</h3>
      <p>We'll get back to you shortly.</p>
    </div>
  );

  if (isCheckingProduct) {
    return null;
  }

  if (!isProductAllowed) {
    return null;
  }

  const modalContent = isOpen ? (
    <div className={styles.modalOverlay} onClick={() => !isSubmitting && !isLoadingConfig && setIsOpen(false)}>
      <div 
        className={styles.modalContent} 
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: formCustomization?.formWidth || 950, width: '90%' }}
      >
        {showSuccess ? (
          <SuccessMessage />
        ) : (
          <>
            <div
              style={{
                background: "linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)",
                borderRadius: "12px",
                padding: "80px 20px",
                overflowX: "auto",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                minHeight: "600px"
              }}
            >
              <form 
                onSubmit={handleSubmit}
                style={{ width: "100%", maxWidth: formCustomization?.formWidth || 950 }}
              >
                {isLoadingConfig ? (
                  <div style={{
                    padding: "120px 20px",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    textAlign: "center" as const
                  }}>
                    <div className={styles.spinner}></div>
                    <p style={{ marginTop: "16px", color: "#6b7280", fontSize: "16px" }}>
                      Loading form...
                    </p>
                  </div>
                ) : (
                  <div style={getFormContainerStyle()}>
                  
                    <h2
                      style={{
                        ...getTitleStyle(),
                        marginBottom: "24px",
                        marginTop: 0,
                        textAlign: "center" as const,
                      }}
                    >
                      {formCustomization?.titleText || "Request for Quote"}
                    </h2>

                   
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap" as const,
                        gap: "18px",
                      }}
                    >
                      {Object.entries(formCustomization?.fields || {}).map(([fieldName, fieldConfig]) => {
                        const isVisible = fieldVisibility[fieldName as keyof typeof fieldVisibility];
                        
                        if (!fieldConfig.visible || !isVisible) return null;

                        const inputType = fieldName === 'email' ? 'email' : 
                                        fieldName === 'quantity' ? 'number' : 
                                        fieldName === 'country' ? 'select' : 
                                        fieldName === 'message' ? 'textarea' : 'text';
                        
                        const labelText = fieldName.charAt(0).toUpperCase() + fieldName.slice(1);
                        const isRequired = true; // You can make this dynamic too

                        return (
                          <div 
                            key={fieldName} 
                            style={getFieldStyle(fieldConfig.width)}
                          >
                            <label style={getLabelStyle()}>
                              {labelText} {isRequired && '*'}
                            </label>
                            
                            {inputType === 'select' ? (
                              <select 
                                value={formData.country || ''} 
                                onChange={(e) => handleChange('country', e.target.value)} 
                                onBlur={(e) => handleBlur('country', e.target.value)}
                                disabled={isSubmitting} 
                                className={errors.country ? styles.errorInput : ''}
                                style={getInputStyle()}
                              >
                                <option value="">Select {labelText.toLowerCase()}</option>
                                {countryOptions.map(c => (
                                  <option key={c} value={c}>{c}</option>
                                ))}
                              </select>
                            ) : inputType === 'textarea' ? (
                              <textarea 
                                value={formData[fieldName as keyof typeof formData] || ''} 
                                onChange={(e) => handleChange(fieldName, e.target.value)} 
                                rows={4} 
                                disabled={isSubmitting}
                                className={errors[fieldName as string] ? styles.errorInput : ''}
                                style={{
                                  ...getInputStyle(),
                                  minHeight: '120px',
                                  resize: 'vertical' as const,
                                  padding: '12px'
                                }}
                              />
                            ) : (
                              <input 
                                type={inputType}
                                min={inputType === 'number' ? 1 : undefined}
                                value={formData[fieldName as keyof typeof formData] || ''} 
                                onChange={(e) => handleChange(fieldName, e.target.value)} 
                                onBlur={(e) => handleBlur(fieldName, e.target.value)}
                                disabled={isSubmitting} 
                                className={errors[fieldName as string] ? styles.errorInput : ''}
                                style={getInputStyle()}
                              />
                            )}
                            
                            {errors[fieldName as string] && (
                              <span className={styles.errorText}>{errors[fieldName as string]}</span>
                            )}
                          </div>
                        );
                      })}
                    </div>

                   
                    {errors.submit && (
                      <div 
                        style={{
                          backgroundColor: '#fee2e2',
                          color: '#dc2626',
                          padding: '12px',
                          borderRadius: '8px',
                          margin: '20px 0',
                          textAlign: 'center' as const
                        }}
                      >
                        {errors.submit}
                      </div>
                    )}

                    
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        marginTop: "24px",
                      }}
                    >
                      <button 
                        type="submit"
                        disabled={isSubmitting}
                        style={{
                          ...getSubmitButtonStyle(),
                          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                        }}
                        onMouseEnter={(e) => {
                          if (!isSubmitting) {
                            e.currentTarget.style.transform = "translateY(-2px)";
                            e.currentTarget.style.boxShadow = "0 6px 16px rgba(0,0,0,0.15)";
                          }
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = "translateY(0)";
                          e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.1)";
                        }}
                      >
                        {isSubmitting ? 'Submitting...' : 'Submit Request'}
                      </button>
                    </div>
                  </div>
                )}
              </form>
            </div>

            
            <button 
              className={styles.closeButton} 
              onClick={() => setIsOpen(false)} 
              disabled={isSubmitting || isLoadingConfig}
              style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                background: 'none',
                border: 'none',
                fontSize: '24px',
                cursor: 'pointer',
                color: '#6b7280'
              }}
            >
              ×
            </button>
          </>
        )}
      </div>
    </div>
  ) : null;

  return (
    <>
      <div className={styles.root}>
        <button 
          className={!buttonCustomization ? styles.requestButton : ''}
          style={buttonCustomization ? {
            background: buttonCustomization.useGradient 
              ? `linear-gradient(${buttonCustomization.gradientDirection}, ${buttonCustomization.bgColor}, ${buttonCustomization.bgColor2})`
              : buttonCustomization.bgColor,
            color: buttonCustomization.textColor,
            borderRadius: `${buttonCustomization.borderRadius}px`,
            border: `${buttonCustomization.borderWidth}px solid ${buttonCustomization.borderColor}`,
            fontSize: `${buttonCustomization.fontSize}px`,
            fontWeight: buttonCustomization.fontWeight,
            padding: "14px 36px",
            boxShadow: `${buttonCustomization.shadowOffsetX}px ${buttonCustomization.shadowOffsetY}px ${buttonCustomization.shadowBlur}px ${buttonCustomization.shadowColor}`,
            cursor: "pointer",
            transition: "all 0.2s ease",
            width: buttonCustomization.buttonWidth === "auto" ? "auto" : `${buttonCustomization.buttonWidth}px`,
            height: buttonCustomization.buttonHeight === "auto" ? "auto" : `${buttonCustomization.buttonHeight}px`,
            display: "flex",
            alignItems: "center",
            gap: "8px",
            justifyContent: "center",
          } : {}}
          onClick={() => setIsOpen(true)}
        >
          {buttonCustomization && buttonCustomization.icon !== "none" && buttonCustomization.iconPosition === "left" && (
            <span>{getIcon(buttonCustomization.icon)}</span>
          )}
          {buttonCustomization?.labelText || 'Request for Quote'}
          {buttonCustomization && buttonCustomization.icon !== "none" && buttonCustomization.iconPosition === "right" && (
            <span>{getIcon(buttonCustomization.icon)}</span>
          )}
        </button>
      </div>
      {typeof document !== 'undefined' && modalContent && ReactDOM.createPortal(modalContent, document.body)}
    </>
  );
};

const customElement = reactToWebComponent(CustomElement, React, ReactDOM as any, { 
  props: ['productId'] 
});
export default customElement;

