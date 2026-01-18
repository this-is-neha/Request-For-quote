// import React, { type FC, useState, useEffect } from 'react';
// import ReactDOM from 'react-dom';
// import reactToWebComponent from 'react-to-webcomponent';
// import styles from './plugin.module.css';
// import { API_ENDPOINTS } from '../../../../config'; 

// type Props = {};

// const CustomElement: FC<Props> = () => {
//   const [isOpen, setIsOpen] = useState(false);
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [showSuccess, setShowSuccess] = useState(false);
//   const [formData, setFormData] = useState({
//     name: '',
//     country: '',
//     quantity: '',
//     company: '',
//     email: '',
//     phone: '',
//     message: '',
//   });
//   const [fieldConfig] = useState({
//     name: true,
//     country: true,
//     quantity: true,
//     company: true,
//     email: true,
//     phone: true,
//     message: true,
//   });
//   const [errors, setErrors] = useState<Record<string, string>>({});

//   useEffect(() => {
//     if (isOpen) {
//       document.body.style.overflow = 'hidden';
//     } else {
//       document.body.style.overflow = 'unset';
//     }
//     return () => {
//       document.body.style.overflow = 'unset';
//     };
//   }, [isOpen]);

//   const validateField = (field: string, value: string): string => {
//     if (field === 'email' && value) {
//       const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//       if (!emailRegex.test(value)) {
//         return 'Please enter a valid email address';
//       }
//     }
//     if (field === 'phone' && value) {
//       const phoneRegex = /^[\d\s\-\+\(\)]+$/;
//       if (!phoneRegex.test(value)) {
//         return 'Please enter a valid phone number';
//       }
//     }
//     if (field === 'quantity' && value) {
//       const num = parseInt(value);
//       if (isNaN(num) || num <= 0) {
//         return 'Quantity must be a positive number';
//       }
//     }
//     return '';
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setIsSubmitting(true);
//     setErrors({});

//     try {
//       console.log('=== FORM SUBMISSION STARTED ===');
//       console.log('Form data:', formData);

//       const newErrors: Record<string, string> = {};
      
//       if (fieldConfig.name && !formData.name.trim()) {
//         newErrors.name = 'Name is required';
//       }
//       if (fieldConfig.email && !formData.email.trim()) {
//         newErrors.email = 'Email is required';
//       }
//       if (fieldConfig.country && !formData.country) {
//         newErrors.country = 'Country is required';
//       }
//       if (fieldConfig.quantity && !formData.quantity) {
//         newErrors.quantity = 'Quantity is required';
//       }

//       if (formData.email) {
//         const emailError = validateField('email', formData.email);
//         if (emailError) newErrors.email = emailError;
//       }
//       if (formData.quantity) {
//         const quantityError = validateField('quantity', formData.quantity);
//         if (quantityError) newErrors.quantity = quantityError;
//       }

//       if (Object.keys(newErrors).length > 0) {
//         setErrors(newErrors);
//         setIsSubmitting(false);
//         console.log('❌ Validation errors:', newErrors);
//         return;
//       }

    
//       console.log('Calling API:', API_ENDPOINTS.submitQuote);
      
//       const response = await fetch(API_ENDPOINTS.submitQuote, {
//   method: 'POST',
//   headers: {
//     'Content-Type': 'application/json',
//   },
//   body: JSON.stringify(formData),  // This is fine
// });

//       console.log('Response status:', response.status);
      
//       const result = await response.json();
//       console.log('Response data:', result);

//       if (response.ok && result.success) {
//         console.log('Successfully submitted:', result);
//         setShowSuccess(true);
        
//         setTimeout(() => {
//           setIsOpen(false);
//           setShowSuccess(false);
//           setFormData({
//             name: '',
//             country: '',
//             quantity: '',
//             company: '',
//             email: '',
//             phone: '',
//             message: '',
//           });
//         }, 2000);
//       } else {
//         console.error(' Server returned error:', result);
//         setErrors({ submit: result.error || 'Failed to submit quote request' });
//       }
      
//     } catch (error: any) {
//       console.error(' ERROR:', error);
//       setErrors({ submit: 'Failed to submit. Please try again.' });
//     } finally {
//       setIsSubmitting(false);
//       console.log('=== FORM SUBMISSION ENDED ===');
//     }
//   };

//   // ... rest of your component code stays the same
//   const handleChange = (field: string, value: string) => {
//     setFormData({ ...formData, [field]: value });
//     if (errors[field]) {
//       const newErrors = { ...errors };
//       delete newErrors[field];
//       setErrors(newErrors);
//     }
//   };

//   const handleBlur = (field: string, value: string) => {
//     const error = validateField(field, value);
//     if (error) {
//       setErrors({ ...errors, [field]: error });
//     }
//   };

//   const countryOptions = [
//     'United States', 'United Kingdom', 'Canada', 'Australia', 'India',
//     'Germany', 'France', 'Japan', 'China', 'Brazil', 'Mexico',
//     'Spain', 'Italy', 'Netherlands', 'Singapore', 'South Korea',
//     'Switzerland', 'Sweden', 'Norway', 'Other',
//   ];

//   const SuccessMessage = () => (
//     <div className={styles.successContainer}>
//       <div className={styles.successIcon}>
//         <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
//           <circle cx="32" cy="32" r="30" stroke="#10b981" strokeWidth="4" fill="none" />
//           <path d="M20 32L28 40L44 24" stroke="#10b981" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
//         </svg>
//       </div>
//       <h3>Request Submitted!</h3>
//       <p>We'll get back to you shortly.</p>
//     </div>
//   );

//   const modalContent = isOpen ? (
//     <div className={styles.modalOverlay} onClick={() => !isSubmitting && setIsOpen(false)}>
//       <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
//         {showSuccess ? (
//           <SuccessMessage />
//         ) : (
//           <>
//             <div className={styles.modalHeader}>
//               <div>
//                 <h2>Request for Quote</h2>
//                 <p className={styles.subtitle}>Fill out the form below and we'll get back to you soon</p>
//               </div>
//               <button 
//                 className={styles.closeButton}
//                 onClick={() => setIsOpen(false)}
//                 disabled={isSubmitting}
//                 aria-label="Close"
//               >
//                 ×
//               </button>
//             </div>

//             <div className={styles.modalBody}>
//               <form onSubmit={handleSubmit} className={styles.form}>
//                 <div className={styles.formGrid}>
//                   {fieldConfig.name && (
//                     <div className={styles.formGroup}>
//                       <label>Name <span className={styles.required}>*</span></label>
//                       <input
//                         type="text"
//                         required
//                         value={formData.name}
//                         onChange={(e) => handleChange('name', e.target.value)}
//                         placeholder="John Doe"
//                         disabled={isSubmitting}
//                         className={errors.name ? styles.errorInput : ''}
//                       />
//                       {errors.name && <span className={styles.errorText}>{errors.name}</span>}
//                     </div>
//                   )}

//                   {fieldConfig.email && (
//                     <div className={styles.formGroup}>
//                       <label>Email <span className={styles.required}>*</span></label>
//                       <input
//                         type="email"
//                         required
//                         value={formData.email}
//                         onChange={(e) => handleChange('email', e.target.value)}
//                         onBlur={(e) => handleBlur('email', e.target.value)}
//                         placeholder="john@company.com"
//                         disabled={isSubmitting}
//                         className={errors.email ? styles.errorInput : ''}
//                       />
//                       {errors.email && <span className={styles.errorText}>{errors.email}</span>}
//                     </div>
//                   )}

//                   {fieldConfig.phone && (
//                     <div className={styles.formGroup}>
//                       <label>Phone</label>
//                       <input
//                         type="tel"
//                         value={formData.phone}
//                         onChange={(e) => handleChange('phone', e.target.value)}
//                         onBlur={(e) => handleBlur('phone', e.target.value)}
//                         placeholder="+1 (555) 123-4567"
//                         disabled={isSubmitting}
//                         className={errors.phone ? styles.errorInput : ''}
//                       />
//                       {errors.phone && <span className={styles.errorText}>{errors.phone}</span>}
//                     </div>
//                   )}

//                   {fieldConfig.company && (
//                     <div className={styles.formGroup}>
//                       <label>Company</label>
//                       <input
//                         type="text"
//                         value={formData.company}
//                         onChange={(e) => handleChange('company', e.target.value)}
//                         placeholder="Acme Inc."
//                         disabled={isSubmitting}
//                       />
//                     </div>
//                   )}

//                   {fieldConfig.country && (
//                     <div className={styles.formGroup}>
//                       <label>Country <span className={styles.required}>*</span></label>
//                       <select
//                         required
//                         value={formData.country}
//                         onChange={(e) => handleChange('country', e.target.value)}
//                         disabled={isSubmitting}
//                         className={errors.country ? styles.errorInput : ''}
//                       >
//                         <option value="">Select country</option>
//                         {countryOptions.map((country) => (
//                           <option key={country} value={country}>{country}</option>
//                         ))}
//                       </select>
//                       {errors.country && <span className={styles.errorText}>{errors.country}</span>}
//                     </div>
//                   )}

//                   {fieldConfig.quantity && (
//                     <div className={styles.formGroup}>
//                       <label>Quantity <span className={styles.required}>*</span></label>
//                       <input
//                         type="number"
//                         required
//                         min="1"
//                         value={formData.quantity}
//                         onChange={(e) => handleChange('quantity', e.target.value)}
//                         onBlur={(e) => handleBlur('quantity', e.target.value)}
//                         placeholder="100"
//                         disabled={isSubmitting}
//                         className={errors.quantity ? styles.errorInput : ''}
//                       />
//                       {errors.quantity && <span className={styles.errorText}>{errors.quantity}</span>}
//                     </div>
//                   )}
//                 </div>

//                 {fieldConfig.message && (
//                   <div className={styles.formGroup}>
//                     <label>Message</label>
//                     <textarea
//                       value={formData.message}
//                       onChange={(e) => handleChange('message', e.target.value)}
//                       placeholder="Tell us more about your requirements..."
//                       rows={4}
//                       disabled={isSubmitting}
//                     />
//                   </div>
//                 )}

//                 {errors.submit && (
//                   <div className={styles.errorBanner}>
//                     {errors.submit}
//                   </div>
//                 )}

//                 <div className={styles.formActions}>
//                   <button 
//                     type="button" 
//                     className={styles.cancelButton}
//                     onClick={() => setIsOpen(false)}
//                     disabled={isSubmitting}
//                   >
//                     Cancel
//                   </button>
//                   <button 
//                     type="submit" 
//                     className={styles.submitButton}
//                     disabled={isSubmitting}
//                   >
//                     {isSubmitting ? (
//                       <>
//                         <span className={styles.buttonSpinner}></span>
//                         Submitting...
//                       </>
//                     ) : (
//                       'Submit Request'
//                     )}
//                   </button>
//                 </div>
//               </form>
//             </div>
//           </>
//         )}
//       </div>
//     </div>
//   ) : null;

//   return (
//     <>
//       <div className={styles.root}>
//         <button 
//           className={styles.requestButton}
//           onClick={() => setIsOpen(true)}
//         >
//           <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
//             <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
//           </svg>
//           Request for Quote
//         </button>
//       </div>

//       {typeof document !== 'undefined' && modalContent && 
//         ReactDOM.createPortal(modalContent, document.body)
//       }
//     </>
//   );
// };

// const customElement = reactToWebComponent(
//   CustomElement,
//   React,
//   ReactDOM as any,
//   {
//     props: {},
//   }
// );

// export default customElement;

import React, { type FC, useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import reactToWebComponent from 'react-to-webcomponent';
import styles from './plugin.module.css';
import { API_ENDPOINTS } from '../../../../config';

type Props = {};

const CustomElement: FC<Props> = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    country: '',
    company: '',
    quantity: '',
    message: '',
  });
  const [fieldConfig] = useState({
    name: true,
    email: true,
    phone: true,
    country: true,
    company: true,
    quantity: true,
    message: true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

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
      const phoneRegex = /^[\d\s\-\+\(\)]+$/;
      if (!phoneRegex.test(value)) return 'Please enter a valid phone number';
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

    if (fieldConfig.name && !formData.name.trim()) newErrors.name = 'Name is required';
    if (fieldConfig.email && !formData.email.trim()) newErrors.email = 'Email is required';
    if (fieldConfig.phone && formData.phone) {
      const phoneError = validateField('phone', formData.phone);
      if (phoneError) newErrors.phone = phoneError;
    }
    if (fieldConfig.country && !formData.country) newErrors.country = 'Country is required';
    if (fieldConfig.quantity && !formData.quantity) newErrors.quantity = 'Quantity is required';
    if (formData.quantity) {
      const quantityError = validateField('quantity', formData.quantity);
      if (quantityError) newErrors.quantity = quantityError;
    }
    if (formData.email) {
      const emailError = validateField('email', formData.email);
      if (emailError) newErrors.email = emailError;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch(API_ENDPOINTS.submitQuote, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const result = await response.json();

      if (response.ok && result.success) {
        setShowSuccess(true);
        setTimeout(() => {
          setIsOpen(false);
          setShowSuccess(false);
          setFormData({
            name: '',
            email: '',
            phone: '',
            country: '',
            company: '',
            quantity: '',
            message: '',
          });
        }, 2000);
      } else {
        setErrors({ submit: result.error || 'Failed to submit quote request' });
      }
    } catch {
      setErrors({ submit: 'Failed to submit. Please try again.' });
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

  const modalContent = isOpen ? (
    <div className={styles.modalOverlay} onClick={() => !isSubmitting && setIsOpen(false)}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        {showSuccess ? (
          <SuccessMessage />
        ) : (
          <>
            <div className={styles.modalHeader}>
              <h2>Request for Quote</h2>
              <p className={styles.subtitle}>Fill out the form below and we'll get back to you soon</p>
              <button className={styles.closeButton} onClick={() => setIsOpen(false)} disabled={isSubmitting}>×</button>
            </div>

            <div className={styles.modalBody}>
              <form onSubmit={handleSubmit} className={styles.form}>
                {/* Name */}
                {fieldConfig.name && (
                  <div className={styles.formGroup}>
                    <label>Name *</label>
                    <input type="text" value={formData.name} onChange={(e) => handleChange('name', e.target.value)} disabled={isSubmitting} className={errors.name ? styles.errorInput : ''} />
                    {errors.name && <span className={styles.errorText}>{errors.name}</span>}
                  </div>
                )}
                {/* Email */}
                {fieldConfig.email && (
                  <div className={styles.formGroup}>
                    <label>Email *</label>
                    <input type="email" value={formData.email} onChange={(e) => handleChange('email', e.target.value)} onBlur={(e) => handleBlur('email', e.target.value)} disabled={isSubmitting} className={errors.email ? styles.errorInput : ''} />
                    {errors.email && <span className={styles.errorText}>{errors.email}</span>}
                  </div>
                )}
                {/* Phone */}
                {fieldConfig.phone && (
                  <div className={styles.formGroup}>
                    <label>Phone</label>
                    <input type="tel" value={formData.phone} onChange={(e) => handleChange('phone', e.target.value)} onBlur={(e) => handleBlur('phone', e.target.value)} disabled={isSubmitting} className={errors.phone ? styles.errorInput : ''} />
                    {errors.phone && <span className={styles.errorText}>{errors.phone}</span>}
                  </div>
                )}
                {/* Country */}
                {fieldConfig.country && (
                  <div className={styles.formGroup}>
                    <label>Country *</label>
                    <select value={formData.country} onChange={(e) => handleChange('country', e.target.value)} disabled={isSubmitting} className={errors.country ? styles.errorInput : ''}>
                      <option value="">Select country</option>
                      {countryOptions.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                    {errors.country && <span className={styles.errorText}>{errors.country}</span>}
                  </div>
                )}
                {/* Company */}
                {fieldConfig.company && (
                  <div className={styles.formGroup}>
                    <label>Company</label>
                    <input type="text" value={formData.company} onChange={(e) => handleChange('company', e.target.value)} disabled={isSubmitting} />
                  </div>
                )}
                {/* Quantity */}
                {fieldConfig.quantity && (
                  <div className={styles.formGroup}>
                    <label>Quantity *</label>
                    <input type="number" min={1} value={formData.quantity} onChange={(e) => handleChange('quantity', e.target.value)} onBlur={(e) => handleBlur('quantity', e.target.value)} disabled={isSubmitting} className={errors.quantity ? styles.errorInput : ''} />
                    {errors.quantity && <span className={styles.errorText}>{errors.quantity}</span>}
                  </div>
                )}
                {/* Message */}
                {fieldConfig.message && (
                  <div className={styles.formGroup}>
                    <label>Message</label>
                    <textarea value={formData.message} onChange={(e) => handleChange('message', e.target.value)} rows={4} disabled={isSubmitting} />
                  </div>
                )}

                {errors.submit && <div className={styles.errorBanner}>{errors.submit}</div>}

                <div className={styles.formActions}>
                  <button type="button" className={styles.cancelButton} onClick={() => setIsOpen(false)} disabled={isSubmitting}>Cancel</button>
                  <button type="submit" className={styles.submitButton} disabled={isSubmitting}>{isSubmitting ? 'Submitting...' : 'Submit Request'}</button>
                </div>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  ) : null;

  return (
    <>
      <div className={styles.root}>
        <button className={styles.requestButton} onClick={() => setIsOpen(true)}>Request for Quote</button>
      </div>
      {typeof document !== 'undefined' && modalContent && ReactDOM.createPortal(modalContent, document.body)}
    </>
  );
};

const customElement = reactToWebComponent(CustomElement, React, ReactDOM as any, { props: {} });
export default customElement;
