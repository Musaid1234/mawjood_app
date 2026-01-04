import React, { useState, useEffect, useMemo } from 'react';
import { View, Modal, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { Advertisement, advertisementService } from '../../../services/advertisement.service';
import { categoryService, Category } from '../../../services/category.service';
import { cityService, Region, Country, City } from '../../../services/city.service';
import AdTypeSelector, { AdType } from './AdTypeSelector';
import ImageUploadSection from './ImageUploadSection';
import CategoryLocationSection from './CategoryLocationSection';
import BasicFieldsSection from './BasicFieldsSection';
import Toast from 'react-native-toast-message';

export type LocationType = 'city' | 'region' | 'country' | 'global';

export interface AdvertisementFormData {
  adType: AdType;
  title: string;
  targetUrl: string;
  openInNewTab: boolean;
  categoryId: string;
  locationType: LocationType;
  selectedCityId: string;
  selectedRegionId: string;
  selectedCountryId: string;
  isActive: boolean;
  startsAt: Date | null;
  endsAt: Date | null;
  notes: string;
  imageFile: any | null;
  imagePreview: string | null;
  existingImageUrl: string | null;
}

interface AdvertisementFormModalProps {
  visible: boolean;
  mode: 'create' | 'edit';
  adId?: string;
  advertisement?: Advertisement | null;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AdvertisementFormModal({
  visible,
  mode,
  adId,
  advertisement,
  onClose,
  onSuccess,
}: AdvertisementFormModalProps) {
  const [adType, setAdType] = useState<AdType>(advertisement?.adType || 'TOP');
  const [title, setTitle] = useState(advertisement?.title || '');
  const [targetUrl, setTargetUrl] = useState(advertisement?.targetUrl || '');
  const [openInNewTab, setOpenInNewTab] = useState(advertisement?.openInNewTab ?? true);
  const [categoryId, setCategoryId] = useState<string>(advertisement?.categoryId || 'none');
  const [locationType, setLocationType] = useState<LocationType>(
    advertisement?.cityId ? 'city' : advertisement?.regionId ? 'region' : advertisement?.countryId ? 'country' : 'global'
  );
  const [selectedCityId, setSelectedCityId] = useState<string>(advertisement?.cityId || '');
  const [selectedRegionId, setSelectedRegionId] = useState<string>(advertisement?.regionId || '');
  const [selectedCountryId, setSelectedCountryId] = useState<string>(advertisement?.countryId || '');
  const [isActive, setIsActive] = useState(advertisement?.isActive ?? true);
  const [startsAt, setStartsAt] = useState<Date | null>(advertisement?.startsAt ? new Date(advertisement.startsAt) : null);
  const [endsAt, setEndsAt] = useState<Date | null>(advertisement?.endsAt ? new Date(advertisement.endsAt) : null);
  const [notes, setNotes] = useState(advertisement?.notes || '');
  const [imageFile, setImageFile] = useState<any | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(advertisement?.image || advertisement?.imageUrl || null);

  // Search states
  const [categorySearch, setCategorySearch] = useState('');
  const [countrySearch, setCountrySearch] = useState('');
  const [regionSearch, setRegionSearch] = useState('');
  const [citySearch, setCitySearch] = useState('');

  // Data states
  const [categories, setCategories] = useState<Category[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [availableRegions, setAvailableRegions] = useState<Region[]>([]);
  const [availableCities, setAvailableCities] = useState<City[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Update form when advertisement changes (for edit mode)
  useEffect(() => {
    if (advertisement && mode === 'edit') {
      setAdType(advertisement.adType || 'TOP');
      setTitle(advertisement.title || '');
      setTargetUrl(advertisement.targetUrl || '');
      setOpenInNewTab(advertisement.openInNewTab ?? true);
      setCategoryId(advertisement.categoryId || 'none');
      setLocationType(
        advertisement.cityId ? 'city' : advertisement.regionId ? 'region' : advertisement.countryId ? 'country' : 'global'
      );
      setSelectedCityId(advertisement.cityId || '');
      setSelectedRegionId(advertisement.regionId || '');
      setSelectedCountryId(advertisement.countryId || '');
      setIsActive(advertisement.isActive ?? true);
      setStartsAt(advertisement.startsAt ? new Date(advertisement.startsAt) : null);
      setEndsAt(advertisement.endsAt ? new Date(advertisement.endsAt) : null);
      setNotes(advertisement.notes || '');
      setExistingImageUrl(advertisement.image || advertisement.imageUrl || null);
    } else if (mode === 'create') {
      // Reset form for create mode
      setAdType('TOP');
      setTitle('');
      setTargetUrl('');
      setOpenInNewTab(true);
      setCategoryId('none');
      setLocationType('global');
      setSelectedCityId('');
      setSelectedRegionId('');
      setSelectedCountryId('');
      setIsActive(true);
      setStartsAt(null);
      setEndsAt(null);
      setNotes('');
      setImageFile(null);
      setImagePreview(null);
      setExistingImageUrl(null);
    }
  }, [advertisement, mode, visible]);

  // Fetch categories and countries
  useEffect(() => {
    if (visible) {
      const fetchData = async () => {
        try {
          setLoadingData(true);
          const [categoriesData, countriesData] = await Promise.all([
            categoryService.fetchCategories(1, 1000).then((categories) => {
              const allCategories: Category[] = [];
              categories.forEach((cat: Category) => {
                allCategories.push(cat);
                if (cat.subcategories && Array.isArray(cat.subcategories)) {
                  allCategories.push(...cat.subcategories);
                }
              });
              return allCategories;
            }).catch((error) => {
              console.error('Error fetching categories:', error);
              return [];
            }),
            cityService.fetchCountries().catch((error) => {
              console.error('Error fetching countries:', error);
              return [];
            }),
          ]);
          setCategories(categoriesData || []);
          setCountries(countriesData || []);
        } catch (error) {
          console.error('Error loading data:', error);
          Toast.show({ type: 'error', text1: 'Error', text2: 'Failed to load data' });
        } finally {
          setLoadingData(false);
        }
      };

      fetchData();
    } else {
      // Reset data when modal closes
      setCategories([]);
      setCountries([]);
      setAvailableRegions([]);
      setAvailableCities([]);
    }
  }, [visible]);

  // Fetch regions when country is selected
  useEffect(() => {
    if (selectedCountryId && (locationType === 'region' || locationType === 'city')) {
      cityService
        .fetchRegions(selectedCountryId)
        .then((regions) => {
          setAvailableRegions(regions || []);
        })
        .catch((error) => {
          console.error('Error fetching regions:', error);
          setAvailableRegions([]);
        });
    } else {
      setAvailableRegions([]);
    }
  }, [selectedCountryId, locationType]);

  // Fetch cities when region is selected
  useEffect(() => {
    if (selectedRegionId && locationType === 'city') {
      cityService
        .fetchCities(undefined, selectedRegionId)
        .then((cities) => {
          setAvailableCities(cities || []);
        })
        .catch((error) => {
          console.error('Error fetching cities:', error);
          setAvailableCities([]);
        });
    } else {
      setAvailableCities([]);
    }
  }, [selectedRegionId, locationType]);

  // Reset location fields when location type changes
  useEffect(() => {
    if (locationType === 'global') {
      setSelectedCityId('');
      setSelectedRegionId('');
      setSelectedCountryId('');
    } else if (locationType === 'country') {
      setSelectedCityId('');
      setSelectedRegionId('');
    } else if (locationType === 'region') {
      setSelectedCityId('');
    }
  }, [locationType]);

  // Clear category and location when switching to ad types that don't need them
  useEffect(() => {
    if (adType === 'HOMEPAGE' || adType === 'BUSINESS_LISTING' || adType === 'BLOG_LISTING' || adType === 'HERO_STRIP') {
      setCategoryId('none');
      setLocationType('global');
      setSelectedCityId('');
      setSelectedRegionId('');
      setSelectedCountryId('');
    }
  }, [adType]);

  // Filter options based on search
  const filteredCategories = useMemo(() => {
    if (!categorySearch) return categories;
    const searchLower = categorySearch.toLowerCase();
    return categories.filter(
      (cat) =>
        cat.name.toLowerCase().includes(searchLower) ||
        cat.slug.toLowerCase().includes(searchLower)
    );
  }, [categories, categorySearch]);

  const filteredCountries = useMemo(() => {
    if (!countrySearch) return countries;
    const searchLower = countrySearch.toLowerCase();
    return countries.filter(
      (country) =>
        country.name.toLowerCase().includes(searchLower) ||
        country.slug.toLowerCase().includes(searchLower)
    );
  }, [countries, countrySearch]);

  const filteredRegions = useMemo(() => {
    if (!regionSearch) return availableRegions;
    const searchLower = regionSearch.toLowerCase();
    return availableRegions.filter(
      (region) =>
        region.name.toLowerCase().includes(searchLower) ||
        region.slug.toLowerCase().includes(searchLower)
    );
  }, [availableRegions, regionSearch]);

  const filteredCities = useMemo(() => {
    if (!citySearch) return availableCities;
    const searchLower = citySearch.toLowerCase();
    return availableCities.filter(
      (city) =>
        city.name.toLowerCase().includes(searchLower) ||
        city.slug.toLowerCase().includes(searchLower)
    );
  }, [availableCities, citySearch]);

  const handleImageChange = (uri: string, file: any) => {
    setImageFile(file);
    setImagePreview(uri);
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!title.trim()) newErrors.title = 'Title is required';
    if (mode === 'create' && !imageFile && !existingImageUrl) {
      newErrors.image = 'Advertisement image is required';
    }
    if (!targetUrl.trim()) newErrors.targetUrl = 'Redirect URL is required';

    // Only validate location for CATEGORY, TOP, and FOOTER ad types
    if (adType === 'CATEGORY' || adType === 'TOP' || adType === 'FOOTER') {
      if (locationType === 'city' && !selectedCityId) {
        newErrors.location = 'Please select a city';
      } else if (locationType === 'region' && !selectedRegionId) {
        newErrors.location = 'Please select a region';
      } else if (locationType === 'country' && !selectedCountryId) {
        newErrors.location = 'Please select a country';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('targetUrl', targetUrl.trim());
      formData.append('openInNewTab', String(openInNewTab));
      formData.append('adType', adType);
      formData.append('isActive', String(isActive));

      if (startsAt) {
        formData.append('startsAt', startsAt.toISOString());
      }
      if (endsAt) {
        formData.append('endsAt', endsAt.toISOString());
      }
      if (notes.trim()) {
        formData.append('notes', notes.trim());
      }

      // Only add category and location for CATEGORY, TOP, and FOOTER ad types
      if (adType === 'CATEGORY' || adType === 'TOP' || adType === 'FOOTER') {
        if (categoryId && categoryId !== 'none') {
          formData.append('categoryId', categoryId);
        }

        // Add location based on selected location type
        if (locationType === 'city' && selectedCityId) {
          formData.append('cityId', selectedCityId);
        } else if (locationType === 'region' && selectedRegionId) {
          formData.append('regionId', selectedRegionId);
        } else if (locationType === 'country' && selectedCountryId) {
          formData.append('countryId', selectedCountryId);
        }
      }

      // Only append image if a new one was selected (or required for create)
      if (imageFile) {
        formData.append('image', {
          uri: imageFile.uri,
          type: imageFile.type || 'image/jpeg',
          name: imageFile.fileName || 'image.jpg',
        } as any);
      }

      if (mode === 'create') {
        await advertisementService.createAdvertisement(formData);
        Toast.show({ type: 'success', text1: 'Success', text2: 'Advertisement created successfully' });
      } else if (adId) {
        await advertisementService.updateAdvertisement(adId, formData);
        Toast.show({ type: 'success', text1: 'Success', text2: 'Advertisement updated successfully' });
      }

      onSuccess();
      onClose();
    } catch (error: any) {
      console.error(`Error ${mode === 'create' ? 'creating' : 'updating'} advertisement:`, error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error?.message || `Failed to ${mode === 'create' ? 'create' : 'update'} advertisement`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-white rounded-t-3xl max-h-[90%]">
          <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
            <Text className="text-xl font-bold text-gray-900">
              {mode === 'create' ? 'Create Advertisement' : 'Edit Advertisement'}
            </Text>
            <TouchableOpacity onPress={onClose} disabled={submitting}>
              <Icon name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>

          <ScrollView className="p-4" showsVerticalScrollIndicator={false}>
            <AdTypeSelector adType={adType} onAdTypeChange={setAdType} />

            <ImageUploadSection
              adType={adType}
              imagePreview={imagePreview}
              existingImageUrl={existingImageUrl}
              onImageChange={handleImageChange}
              submitting={submitting}
              error={errors.image}
              mode={mode}
            />

            {/* Only show Category & Location for CATEGORY, TOP, and FOOTER ad types */}
            {(adType === 'CATEGORY' || adType === 'TOP' || adType === 'FOOTER') && (
              <CategoryLocationSection
                categoryId={categoryId}
                onCategoryIdChange={(value) => {
                  setCategoryId(value);
                  setCategorySearch('');
                }}
                locationType={locationType}
                onLocationTypeChange={setLocationType}
                selectedCountryId={selectedCountryId}
                onSelectedCountryIdChange={(value) => {
                  setSelectedCountryId(value);
                  setSelectedRegionId('');
                  setSelectedCityId('');
                  setCountrySearch('');
                }}
                selectedRegionId={selectedRegionId}
                onSelectedRegionIdChange={(value) => {
                  setSelectedRegionId(value);
                  setSelectedCityId('');
                  setRegionSearch('');
                }}
                selectedCityId={selectedCityId}
                onSelectedCityIdChange={(value) => {
                  setSelectedCityId(value);
                  setCitySearch('');
                }}
                categorySearch={categorySearch}
                onCategorySearchChange={setCategorySearch}
                countrySearch={countrySearch}
                onCountrySearchChange={setCountrySearch}
                regionSearch={regionSearch}
                onRegionSearchChange={setRegionSearch}
                citySearch={citySearch}
                onCitySearchChange={setCitySearch}
                filteredCategories={filteredCategories}
                filteredCountries={filteredCountries}
                filteredRegions={filteredRegions}
                filteredCities={filteredCities}
                availableRegions={availableRegions}
                loadingData={loadingData}
                submitting={submitting}
                locationError={errors.location}
              />
            )}

            <BasicFieldsSection
              title={title}
              onTitleChange={setTitle}
              targetUrl={targetUrl}
              onTargetUrlChange={setTargetUrl}
              openInNewTab={openInNewTab}
              onOpenInNewTabChange={setOpenInNewTab}
              isActive={isActive}
              onIsActiveChange={setIsActive}
              startsAt={startsAt}
              onStartsAtChange={setStartsAt}
              endsAt={endsAt}
              onEndsAtChange={setEndsAt}
              notes={notes}
              onNotesChange={setNotes}
              submitting={submitting}
              errors={errors}
            />

            {/* Actions */}
            <View className="flex-row gap-3 mt-6 mb-4">
              <TouchableOpacity
                onPress={onClose}
                disabled={submitting}
                className="flex-1 border border-gray-200 rounded-lg py-3 items-center"
                style={{ opacity: submitting ? 0.5 : 1 }}
              >
                <Text className="text-gray-700 font-medium">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSubmit}
                disabled={submitting || !title.trim() || !targetUrl.trim()}
                className="flex-1 bg-[#1c4233] rounded-lg py-3 items-center"
                style={{ opacity: submitting || !title.trim() || !targetUrl.trim() ? 0.5 : 1 }}
              >
                {submitting ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text className="text-white font-medium">
                    {mode === 'create' ? 'Create Advertisement' : 'Update Advertisement'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

