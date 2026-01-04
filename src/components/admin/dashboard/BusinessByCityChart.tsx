import React from 'react';
import { View, Dimensions } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { BarChart } from 'react-native-gifted-charts';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface BusinessByCityChartProps {
  data: Array<{
    cityId: string;
    cityName: string;
    count: number;
  }>;
}

export default function BusinessByCityChart({ data }: BusinessByCityChartProps) {
  if (!data || data.length === 0) {
    return (
      <View className="bg-white rounded-lg border border-gray-200 p-4">
        <Text className="text-lg font-bold text-gray-900 mb-4">Businesses by City (Top 10)</Text>
        <View className="h-[300px] items-center justify-center">
          <Icon name="chart-bar" size={48} color="#d1d5db" />
          <Text className="text-gray-500 mt-3 text-center">No city data available</Text>
        </View>
      </View>
    );
  }

  // Take top 10 cities
  const topCities = data.slice(0, 10);

  // Transform data for the chart
  const chartData = topCities.map((item) => ({
    value: item.count,
    label: item.cityName.length > 8 ? item.cityName.substring(0, 7) + '...' : item.cityName,
    frontColor: '#1c4233',
    labelTextStyle: { color: '#6b7280', fontSize: 9 },
  }));

  // Calculate max value for Y-axis
  const maxValue = Math.max(...topCities.map(d => d.count), 10);
  // Account for container padding (16*2 = 32) + card padding (16*2 = 32) = 64
  const chartWidth = SCREEN_WIDTH - 64;

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4 ">
      <Text className="text-lg font-bold text-gray-900 mb-4">Businesses by City (Top 10)</Text>
      <View className="h-[300px]">
        <BarChart
          data={chartData}
          width={chartWidth}
          height={280}
          barWidth={30}
          spacing={20}
          roundedTop
          roundedBottom
          hideRules
          xAxisThickness={0}
          yAxisThickness={0}
          yAxisTextStyle={{ color: '#9ca3af', fontSize: 10 }}
          xAxisLabelTextStyle={{ color: '#6b7280', fontSize: 9, width: 60 }}
          noOfSections={4}
          maxValue={maxValue}
          yAxisLabelWidth={35}
          showVerticalLines={false}
          frontColor="#1c4233"
          initialSpacing={0}
          endSpacing={0}
        />
      </View>
    </View>
  );
}

