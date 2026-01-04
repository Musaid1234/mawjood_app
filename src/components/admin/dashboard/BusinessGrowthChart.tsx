import React from 'react';
import { View, Dimensions } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text } from '../../common/Text';
import { LineChart } from 'react-native-gifted-charts';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface BusinessGrowthChartProps {
  data: Array<{
    month: string;
    year: number;
    count: number;
  }>;
}

export default function BusinessGrowthChart({ data }: BusinessGrowthChartProps) {
  // Safety check for data
  const safeData = Array.isArray(data) 
    ? data.filter(item => item && item.month && typeof item.count === 'number') 
    : [];

  if (safeData.length === 0) {
    return (
      <View className="bg-white rounded-lg border border-gray-200 p-4">
        <View className="flex-row items-center gap-2 mb-4">
          <Icon name="trending-up" size={20} color="#1c4233" />
          <Text className="text-lg font-bold text-gray-900">Business Growth (Last 6 Months)</Text>
        </View>
        <View className="h-[300px] items-center justify-center">
          <Icon name="chart-line" size={48} color="#d1d5db" />
          <Text className="text-gray-500 mt-3 text-center">No growth data available</Text>
        </View>
      </View>
    );
  }

  // Transform data for the chart
  const chartData = safeData.map((item) => ({
    value: item.count,
    label: item.month.length > 4 ? item.month.substring(0, 3) : item.month,
    labelTextStyle: { color: '#6b7280', fontSize: 10 },
  }));

  // Calculate max value for Y-axis
  const maxValue = Math.max(...safeData.map(d => d.count), 10);
  const chartWidth = SCREEN_WIDTH - 80; // Account for padding

  return (
    <View className="bg-white rounded-lg border border-gray-200 p-4">
      <View className="flex-row items-center gap-2 mb-4">
        <Icon name="trending-up" size={20} color="#1c4233" />
        <Text className="text-lg font-bold text-gray-900">Business Growth (Last 6 Months)</Text>
      </View>
      <View className="h-[300px]">
        <LineChart
          data={chartData}
          width={chartWidth}
          height={280}
          color="#1c4233"
          thickness={2}
          hideRules={false}
          rulesType="dashed"
          rulesColor="#e5e7eb"
          rulesThickness={1}
          yAxisColor="transparent"
          xAxisColor="transparent"
          hideYAxisText={false}
          yAxisTextStyle={{ color: '#9ca3af', fontSize: 10 }}
          xAxisLabelTextStyle={{ color: '#6b7280', fontSize: 10 }}
          curved={true}
          areaChart={true}
          startFillColor="#1c4233"
          endFillColor="#1c4233"
          startOpacity={0.1}
          endOpacity={0.1}
          spacing={chartWidth / (safeData.length + 1)}
          initialSpacing={20}
          endSpacing={20}
          noOfSections={4}
          maxValue={maxValue}
          yAxisLabelWidth={30}
          showVerticalLines={false}
          hideDataPoints={false}
          dataPointsColor="#1c4233"
          dataPointsRadius={4}
          textShiftY={-2}
          textShiftX={-5}
          textFontSize={10}
          textColor="#6b7280"
        />
      </View>
    </View>
  );
}

