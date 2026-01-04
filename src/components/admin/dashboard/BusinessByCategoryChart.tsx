import React from 'react';
import { View, Dimensions } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { PieChart } from 'react-native-gifted-charts';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface BusinessByCategoryChartProps {
  data: Array<{
    categoryId: string;
    categoryName: string;
    count: number;
  }>;
}

const COLORS = [
  '#1c4233', // Primary green
  '#e74c3c', // Red
  '#3498db', // Blue
  '#f39c12', // Orange
  '#9b59b6', // Purple
  '#1abc9c', // Turquoise
  '#e67e22', // Carrot orange
  '#34495e', // Dark gray
  '#16a085', // Green sea
  '#d35400', // Pumpkin
];

export default function BusinessByCategoryChart({ data }: BusinessByCategoryChartProps) {
  // Only show top 5 categories to prevent legend overflow
  const topCategories = data.slice(0, 5);

  if (topCategories.length === 0) {
    return (
      <View className="bg-white rounded-lg border border-gray-200 p-4">
        <Text className="text-lg font-bold text-gray-900 mb-4">Businesses by Category (Top 5)</Text>
        <View className="h-[300px] items-center justify-center">
          <Icon name="chart-pie" size={48} color="#d1d5db" />
          <Text className="text-gray-500 mt-3 text-center">No category data available</Text>
        </View>
      </View>
    );
  }

  // Transform data for the chart
  const chartData = topCategories.map((item, index) => ({
    value: item.count,
    color: COLORS[index % COLORS.length],
    label: item.categoryName.length > 12 ? item.categoryName.substring(0, 11) + '...' : item.categoryName,
  }));

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4">
      <Text className="text-lg font-bold text-gray-900 mb-4">Businesses by Category (Top 5)</Text>
      <View className="h-[300px] items-center justify-center">
        <View className="relative items-center justify-center">
          <PieChart
            data={chartData}
            radius={90}
            focusOnPress
            showText
            textColor="#1c4233"
            textSize={12}
          />
          <View className="absolute items-center justify-center" style={{ width: 180, height: 180 }}>
            <Text className="text-2xl font-bold text-gray-900">
              {topCategories.reduce((sum, item) => sum + item.count, 0)}
            </Text>
            <Text className="text-xs text-gray-600">Total</Text>
          </View>
        </View>
      </View>
      {/* Legend */}
      <View className="mt-4 flex-row flex-wrap gap-3">
        {topCategories.map((item, index) => (
          <View key={item.categoryId} className="flex-row items-center gap-2">
            <View
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: COLORS[index % COLORS.length] }}
            />
            <Text className="text-xs text-gray-600">
              {item.categoryName.length > 15 
                ? item.categoryName.substring(0, 14) + '...' 
                : item.categoryName} ({item.count})
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

