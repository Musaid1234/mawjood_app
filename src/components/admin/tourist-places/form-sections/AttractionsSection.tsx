import React from 'react';
import { View, TextInput, TouchableOpacity, ScrollView, Image } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../../common/Text';
import { launchImageLibrary, ImagePickerResponse, MediaType } from 'react-native-image-picker';

interface Attraction {
  name: string;
  image: string;
  imagePreview?: string;
  imageUri?: string;
  rating: number;
  description: string;
  openTime: string;
  closeTime: string;
  order: number;
}

interface AttractionsSectionProps {
  attractions: Attraction[];
  onAttractionsChange: (attractions: Attraction[]) => void;
}

export default function AttractionsSection({ attractions, onAttractionsChange }: AttractionsSectionProps) {
  const addAttraction = () => {
    onAttractionsChange([
      ...attractions,
      {
        name: '',
        image: '',
        rating: 0,
        description: '',
        openTime: '',
        closeTime: '',
        order: attractions.length,
      },
    ]);
  };

  const removeAttraction = (index: number) => {
    onAttractionsChange(attractions.filter((_, i) => i !== index));
  };

  const updateAttraction = (index: number, field: keyof Attraction, value: any) => {
    const newAttractions = [...attractions];
    newAttractions[index] = { ...newAttractions[index], [field]: value };
    onAttractionsChange(newAttractions);
  };

  const pickImage = (index: number) => {
    launchImageLibrary(
      {
        mediaType: 'photo' as MediaType,
        quality: 0.8,
        selectionLimit: 1,
      },
      (response: ImagePickerResponse) => {
        if (response.didCancel || !response.assets || response.assets.length === 0) {
          return;
        }
        const uri = response.assets[0].uri;
        if (uri) {
          updateAttraction(index, 'imageUri', uri);
          updateAttraction(index, 'imagePreview', uri);
        }
      }
    );
  };

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4">
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-lg font-bold text-gray-900">Attractions</Text>
        <TouchableOpacity
          onPress={addAttraction}
          className="bg-[#1c4233] rounded-lg px-3 py-2"
        >
          <Icon name="plus" size={18} color="white" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {attractions.map((attraction, index) => (
          <View key={index} className="mb-4 p-3 bg-gray-50 rounded-lg">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="font-semibold text-gray-900">Attraction {index + 1}</Text>
              <TouchableOpacity
                onPress={() => removeAttraction(index)}
                className="bg-red-500 rounded-lg p-2"
              >
                <Icon name="delete" size={16} color="white" />
              </TouchableOpacity>
            </View>

            <View className="gap-3">
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-1">
                  Name <Text className="text-red-500">*</Text>
                </Text>
                <TextInput
                  className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-gray-900"
                  placeholder="Attraction name"
                  value={attraction.name}
                  onChangeText={(value) => updateAttraction(index, 'name', value)}
                />
              </View>

              <View>
                <Text className="text-sm font-medium text-gray-700 mb-1">Image</Text>
                {attraction.imageUri || attraction.image ? (
                  <View className="relative mb-2">
                    <Image
                      source={{ uri: attraction.imageUri || attraction.image }}
                      className="w-full h-32 rounded-lg"
                      resizeMode="cover"
                    />
                    <TouchableOpacity
                      onPress={() => {
                        updateAttraction(index, 'imageUri', '');
                        updateAttraction(index, 'image', '');
                      }}
                      className="absolute top-2 right-2 bg-red-500 rounded-full p-1"
                    >
                      <Icon name="close" size={14} color="white" />
                    </TouchableOpacity>
                  </View>
                ) : null}
                <TouchableOpacity
                  onPress={() => pickImage(index)}
                  className="border-2 border-dashed border-gray-300 rounded-lg p-3 items-center"
                >
                  <Icon name="image-plus" size={24} color="#6b7280" />
                  <Text className="text-sm text-gray-600 mt-1">Add Image</Text>
                </TouchableOpacity>
              </View>

              <View className="flex-row gap-2">
                <View className="flex-1">
                  <Text className="text-sm font-medium text-gray-700 mb-1">Open Time</Text>
                  <TextInput
                    className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-gray-900"
                    placeholder="09:00"
                    value={attraction.openTime}
                    onChangeText={(value) => updateAttraction(index, 'openTime', value)}
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-medium text-gray-700 mb-1">Close Time</Text>
                  <TextInput
                    className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-gray-900"
                    placeholder="18:00"
                    value={attraction.closeTime}
                    onChangeText={(value) => updateAttraction(index, 'closeTime', value)}
                  />
                </View>
              </View>

              <View>
                <Text className="text-sm font-medium text-gray-700 mb-1">Description</Text>
                <TextInput
                  className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-gray-900 min-h-[80px]"
                  placeholder="Attraction description"
                  multiline
                  textAlignVertical="top"
                  value={attraction.description}
                  onChangeText={(value) => updateAttraction(index, 'description', value)}
                />
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      {attractions.length === 0 && (
        <View className="py-8 items-center">
          <Icon name="star-outline" size={48} color="#d1d5db" />
          <Text className="text-gray-500 mt-3 text-center">No attractions added</Text>
          <Text className="text-xs text-gray-400 mt-1 text-center">Click the + button to add attractions</Text>
        </View>
      )}
    </View>
  );
}

