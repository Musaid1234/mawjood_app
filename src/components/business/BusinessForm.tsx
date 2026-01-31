import React, { useState, useEffect, useImperativeHandle, forwardRef } from 'react';
import { View, ScrollView, Alert } from 'react-native';
import { Text } from '../common/Text';
import BasicInfoSection from './form/BasicInfoSection';
import ContactSection from './form/ContactSection';
import CRVerificationSection from './form/CRVerificationSection';
import LocationSection from './form/LocationSection';
import WorkingHoursSection from './form/WorkingHoursSection';
import ImageUploadSection from './form/ImageUploadSection';
import SEOSection from './form/SEOSection';
import { Category } from '../../services/category.service';

export interface BusinessFormData {
  name: string;
  slug: string;
  description: string;
  email: string;
  phoneCountryCode: string;
  phone: string;
  whatsappCountryCode: string;
  whatsapp: string;
  website: string;
  address: string;
  latitude: string;
  longitude: string;
  categoryId: string;
  countryId: string;
  regionId: string;
  cityId: string;
  crNumber: string;
  workingHours: {
    [key: string]: {
      open: string;
      close: string;
      isClosed: boolean;
    };
  };
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  logo: any;
  logoAlt: string;
  coverImage: any;
  coverImageAlt: string;
  images: any[];
  existingImages: any[];
  galleryImages: Array<{ url: string; alt?: string }>;
  existingLogo?: string;
  existingCoverImage?: string;
}

export interface BusinessFormErrors {
  [key: string]: string | undefined;
}

interface BusinessFormProps {
  initialValues?: Partial<BusinessFormData>;
  categories: Category[];
  onSubmit: (data: BusinessFormData) => Promise<void>;
  isSubmitting?: boolean;
  mode?: 'create' | 'edit';
}

export interface BusinessFormRef {
  submit: () => Promise<void>;
}

const defaultValues: BusinessFormData = {
  name: '',
  slug: '',
  description: '',
  email: '',
  phoneCountryCode: '+966',
  phone: '',
  whatsappCountryCode: '+966',
  whatsapp: '',
  website: '',
  address: '',
  latitude: '',
  longitude: '',
  categoryId: '',
  countryId: '',
  regionId: '',
  cityId: '',
  crNumber: '',
  workingHours: {
    monday: { open: '09:00', close: '18:00', isClosed: false },
    tuesday: { open: '09:00', close: '18:00', isClosed: false },
    wednesday: { open: '09:00', close: '18:00', isClosed: false },
    thursday: { open: '09:00', close: '18:00', isClosed: false },
    friday: { open: '09:00', close: '18:00', isClosed: false },
    saturday: { open: '09:00', close: '18:00', isClosed: false },
    sunday: { open: '09:00', close: '18:00', isClosed: false },
  },
  metaTitle: '',
  metaDescription: '',
  keywords: [],
  logo: null,
  logoAlt: '',
  coverImage: null,
  coverImageAlt: '',
  images: [],
  existingImages: [],
  galleryImages: [],
};

const BusinessForm = forwardRef<BusinessFormRef, BusinessFormProps>(({
  initialValues = {},
  categories,
  onSubmit,
  isSubmitting = false,
  mode = 'create',
}, ref) => {
  const [values, setValues] = useState<BusinessFormData>({
    ...defaultValues,
    ...initialValues,
  });
  const [errors, setErrors] = useState<BusinessFormErrors>({});
  const [touched, setTouched] = useState<{ [key: string]: boolean }>({});

  // Update values when initialValues change (for edit mode)
  useEffect(() => {
    if (initialValues && Object.keys(initialValues).length > 0) {
      setValues((prev) => ({ ...prev, ...initialValues }));
    }
  }, [initialValues]);

  const setFieldValue = (field: string, value: any) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setValues((prev) => ({
        ...prev,
        [parent]: {
          ...(prev[parent as keyof BusinessFormData] as any),
          [child]: value,
        },
      }));
    } else {
      setValues((prev) => ({ ...prev, [field]: value }));
    }
    // Clear error when field changes
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const setFieldError = (field: string, error: string | undefined) => {
    setErrors((prev) => ({ ...prev, [field]: error }));
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateField(field);
  };

  const validateField = (field: string): boolean => {
    const value = field.includes('.')
      ? field.split('.').reduce((obj, key) => obj?.[key], values as any)
      : values[field as keyof BusinessFormData];

    let error: string | undefined;

    switch (field) {
      case 'name':
        if (!value || (value as string).trim().length < 3) {
          error = 'Business name must be at least 3 characters';
        }
        break;
      case 'slug':
        if (!value || !/^[a-z0-9-]+$/.test(value as string)) {
          error = 'Slug can only contain lowercase letters, numbers, and hyphens';
        }
        break;
      case 'email':
        if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value as string)) {
          error = 'Invalid email address';
        }
        break;
      case 'phone':
        if (!value || (value as string).length < 9 || (value as string).length > 15) {
          error = 'Phone number must be 9-15 digits';
        }
        break;
      case 'whatsapp':
        if (value && ((value as string).length < 9 || (value as string).length > 15)) {
          error = 'WhatsApp number must be 9-15 digits';
        }
        break;
      case 'address':
        if (!value || (value as string).trim().length === 0) {
          error = 'Address is required';
        }
        break;
      case 'categoryId':
        if (!value) {
          error = 'Category is required';
        }
        break;
      case 'countryId':
        if (!value) {
          error = 'Country is required';
        }
        break;
      case 'regionId':
        if (!value) {
          error = 'Region is required';
        }
        break;
      case 'cityId':
        if (!value) {
          error = 'City is required';
        }
        break;
      case 'website':
        if (value && !/^https?:\/\/.+/.test(value as string)) {
          error = 'Invalid URL format';
        }
        break;
    }

    setFieldError(field, error);
    return !error;
  };

  const validateForm = (): boolean => {
    const fieldsToValidate = [
      'name',
      'slug',
      'email',
      'phone',
      'address',
      'categoryId',
      'countryId',
      'regionId',
      'cityId',
    ];

    let isValid = true;
    fieldsToValidate.forEach((field) => {
      if (!validateField(field)) {
        isValid = false;
      }
    });

    // Validate WhatsApp if country code is provided
    if (values.whatsappCountryCode && values.whatsapp) {
      if (!validateField('whatsapp')) {
        isValid = false;
      }
    }

    return isValid;
  };

  const handleSubmit = async () => {
    // Mark all fields as touched
    const allFields = Object.keys(values);
    const newTouched: { [key: string]: boolean } = {};
    allFields.forEach((field) => {
      newTouched[field] = true;
    });
    setTouched(newTouched);

    if (!validateForm()) {
      Alert.alert('Validation Error', 'Please fix the errors before submitting');
      return;
    }

    try {
      await onSubmit(values);
    } catch (error: any) {
      // Handle field-specific errors
      if (error?.response?.status === 409 && error?.response?.data?.message?.includes('slug')) {
        setFieldError('slug', 'This slug is already taken');
      }
      throw error;
    }
  };

  // Expose submit handler via ref
  useImperativeHandle(ref, () => ({
    submit: handleSubmit,
  }));

  const formContext = {
    values,
    errors,
    touched,
    setFieldValue,
    setFieldError,
    handleBlur,
    validateField,
    categories,
    mode,
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
      <View className="px-4 py-6 space-y-6">
        <BasicInfoSection {...formContext} />
        <ContactSection {...formContext} />
        <CRVerificationSection {...formContext} />
        <LocationSection {...formContext} />
        <WorkingHoursSection {...formContext} />
        <ImageUploadSection {...formContext} />
        <SEOSection {...formContext} />
      </View>
      
    </ScrollView>
  );
});

BusinessForm.displayName = 'BusinessForm';

export default BusinessForm;

