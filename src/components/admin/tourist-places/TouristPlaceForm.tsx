import React, { useState, useEffect } from 'react';
import { View, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Text } from '../../common/Text';
import { TouristPlace } from '../../../services/touristPlace.service';
import { cityService, City } from '../../../services/city.service';
import { categoryService, Category } from '../../../services/category.service';
import BasicInfoSection from './form-sections/BasicInfoSection';
import GallerySection from './form-sections/GallerySection';
import AboutSection from './form-sections/AboutSection';
import BestTimeToVisitSection from './form-sections/BestTimeToVisitSection';
import AttractionsSection from './form-sections/AttractionsSection';
import BusinessSectionsSection from './form-sections/BusinessSectionsSection';
import SEOSection from './form-sections/SEOSection';
import Toast from 'react-native-toast-message';

interface TouristPlaceFormProps {
  touristPlace?: TouristPlace | null;
  onSubmit: (formData: FormData) => Promise<void>;
  isSubmitting: boolean;
  onCancel?: () => void;
}

export default function TouristPlaceForm({ touristPlace, onSubmit, isSubmitting, onCancel }: TouristPlaceFormProps) {
  const isEditMode = !!touristPlace;
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [cityId, setCityId] = useState('');
  const [about, setAbout] = useState('');
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [galleryImages, setGalleryImages] = useState<Array<{ url?: string; uri?: string; preview?: string }>>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [attractions, setAttractions] = useState<Array<{
    name: string;
    image: string;
    imageUri?: string;
    imagePreview?: string;
    rating: number;
    description: string;
    openTime: string;
    closeTime: string;
    order: number;
  }>>([]);
  const [businessSections, setBusinessSections] = useState<Array<{
    title: string;
    categoryIds: string[];
    order: number;
  }>>([]);
  const [bestTimeToVisit, setBestTimeToVisit] = useState<{
    winter: { label: string; months: string; season: string; points: string[] };
    summer: { label: string; months: string; season: string; points: string[] };
    monsoon: { label: string; months: string; season: string; points: string[] };
  }>({
    winter: {
      label: 'Winter Season (Oct to Mar)',
      months: 'Oct to Mar',
      season: 'Peak Season',
      points: [],
    },
    summer: {
      label: 'Summer Season (Apr to Jun)',
      months: 'Apr to Jun',
      season: 'Moderate Season',
      points: [],
    },
    monsoon: {
      label: 'Monsoon Season (Jul to Sept)',
      months: 'Jul to Sept',
      season: 'Off Season',
      points: [],
    },
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loadingData, setLoadingData] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (isEditMode && touristPlace) {
      setTitle(touristPlace.title || '');
      setSlug(touristPlace.slug || '');
      setSubtitle(touristPlace.subtitle || '');
      const placeCityId = touristPlace.city?.id;
      if (placeCityId) {
        setCityId(placeCityId);
      }
      setAbout(touristPlace.about || '');
      setMetaTitle(touristPlace.metaTitle || '');
      setMetaDescription(touristPlace.metaDescription || '');
      setIsActive(touristPlace.isActive ?? true);

      const images = Array.isArray(touristPlace.galleryImages)
        ? touristPlace.galleryImages
        : touristPlace.galleryImages
          ? JSON.parse(touristPlace.galleryImages as any)
          : [];
      setGalleryImages(images.map((url: string) => ({ url })));

      const attractionsData = touristPlace.attractions || [];
      setAttractions(attractionsData.map((a: any) => ({
        name: a.name || '',
        image: a.image || '',
        rating: a.rating || 0,
        description: a.description || '',
        openTime: a.openTime || '',
        closeTime: a.closeTime || '',
        order: a.order || 0,
      })));

      const sectionsData = touristPlace.businessSections || [];
      setBusinessSections(sectionsData.map((s: any) => ({
        title: s.title || '',
        categoryIds: Array.isArray(s.categoryIds) ? s.categoryIds : (typeof s.categoryIds === 'string' ? JSON.parse(s.categoryIds) : []),
        order: s.order || 0,
      })));

      if (touristPlace.bestTimeToVisit) {
        setBestTimeToVisit({
          winter: touristPlace.bestTimeToVisit.winter || bestTimeToVisit.winter,
          summer: touristPlace.bestTimeToVisit.summer || bestTimeToVisit.summer,
          monsoon: touristPlace.bestTimeToVisit.monsoon || bestTimeToVisit.monsoon,
        });
      }
    }
  }, [touristPlace, isEditMode]);

  useEffect(() => {
    if (!isEditMode && title) {
      const generatedSlug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
      setSlug(generatedSlug);
    }
  }, [title, isEditMode]);

  const loadData = async () => {
    try {
      setLoadingData(true);
      const [citiesData, categoriesData] = await Promise.all([
        cityService.fetchCities(),
        categoryService.fetchCategories(1, 100),
      ]);
      setCities(citiesData);
      const allCategories: Category[] = [];
      categoriesData.forEach((cat) => {
        allCategories.push(cat);
        if (cat.subcategories) {
          allCategories.push(...cat.subcategories);
        }
      });
      setCategories(allCategories);
    } catch (error: any) {
      Toast.show({ type: 'error', text1: 'Error', text2: error.message || 'Failed to load data' });
    } finally {
      setLoadingData(false);
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!title.trim()) newErrors.title = 'Title is required';
    if (!slug.trim()) newErrors.slug = 'Slug is required';
    if (!cityId || cityId === 'all') newErrors.cityId = 'City is required';

    attractions.forEach((attraction, index) => {
      if (!attraction.name.trim()) {
        newErrors[`attraction_${index}_name`] = `Attraction ${index + 1} name is required`;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) {
      const errorMessages = Object.values(errors).filter((msg) => !msg.includes('attraction_'));
      if (errorMessages.length > 0) {
        Alert.alert('Validation Error', errorMessages.join('\n'));
      }
      return;
    }

    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('slug', slug.trim());
      if (subtitle) formData.append('subtitle', subtitle);
      formData.append('cityId', cityId);
      if (about) formData.append('about', about);
      if (metaTitle) formData.append('metaTitle', metaTitle);
      if (metaDescription) formData.append('metaDescription', metaDescription);
      formData.append('isActive', isActive.toString());

      const existingImageUrls = galleryImages.filter((img) => img.url && !img.uri).map((img) => img.url!);
      if (existingImageUrls.length > 0) {
        formData.append('galleryImages', JSON.stringify(existingImageUrls));
      }
      galleryImages.forEach((img) => {
        if (img.uri && !img.url) {
          formData.append('galleryImages', {
            uri: img.uri,
            type: 'image/jpeg',
            name: 'image.jpg',
          } as any);
        }
      });

      const attractionsWithImages = attractions.map((a, i) => {
        const { imageUri, imagePreview, ...attractionData } = a;
        return {
          ...attractionData,
          image: imageUri ? '' : a.image,
          order: i,
        };
      });
      attractions.forEach((attraction, index) => {
        if (attraction.imageUri) {
          formData.append('attractionImages', {
            uri: attraction.imageUri,
            type: 'image/jpeg',
            name: `attraction_${index}.jpg`,
          } as any);
        }
      });

      formData.append('bestTimeToVisit', JSON.stringify(bestTimeToVisit));
      formData.append('attractions', JSON.stringify(attractionsWithImages));
      formData.append('businessSections', JSON.stringify(businessSections.map((s, i) => ({
        ...s,
        categoryIds: JSON.stringify(s.categoryIds),
        order: i,
      }))));

      await onSubmit(formData);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save tourist place');
    }
  };

  if (loadingData) {
    return (
      <View className="flex-1 items-center justify-center py-12">
        <ActivityIndicator size="large" color="#1c4233" />
        <Text className="text-gray-600 mt-4">Loading data...</Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
      <View className="px-4 gap-4">
        <BasicInfoSection
          title={title}
          slug={slug}
          subtitle={subtitle}
          cityId={cityId}
          isActive={isActive}
          cities={cities}
          selectedCityName={touristPlace?.city?.name}
          onTitleChange={(value) => {
            setTitle(value);
            if (!isEditMode) {
              const generatedSlug = value
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-+|-+$/g, '');
              setSlug(generatedSlug);
            }
          }}
          onSlugChange={setSlug}
          onSubtitleChange={setSubtitle}
          onCityChange={setCityId}
          onActiveChange={setIsActive}
          isEditMode={isEditMode}
          errors={errors}
        />

        <GallerySection images={galleryImages} onImagesChange={setGalleryImages} />

        <AboutSection about={about} onAboutChange={setAbout} />

        <BestTimeToVisitSection
          bestTimeToVisit={bestTimeToVisit}
          onBestTimeToVisitChange={setBestTimeToVisit}
        />

        <AttractionsSection attractions={attractions} onAttractionsChange={setAttractions} />

        <BusinessSectionsSection
          businessSections={businessSections}
          categories={categories}
          onBusinessSectionsChange={setBusinessSections}
        />

        <SEOSection
          metaTitle={metaTitle}
          metaDescription={metaDescription}
          onMetaTitleChange={setMetaTitle}
          onMetaDescriptionChange={setMetaDescription}
          errors={errors}
        />

        {/* Submit Buttons */}
        <View className="flex-row gap-3">
          {onCancel && (
            <TouchableOpacity
              onPress={onCancel}
              className="flex-1 border border-gray-200 rounded-lg py-3 items-center"
            >
              <Text className="text-gray-700 font-medium">Cancel</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={handleSubmit}
            disabled={isSubmitting}
            className="flex-1 bg-[#1c4233] rounded-lg py-3 items-center"
          >
            {isSubmitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white font-medium">
                {isEditMode ? 'Update Tourist Place' : 'Create Tourist Place'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

