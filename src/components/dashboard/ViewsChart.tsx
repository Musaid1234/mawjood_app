import React from 'react';
import { View, Dimensions } from 'react-native';
import { Text } from '../common/Text';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { LineChart } from 'react-native-gifted-charts';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export interface ViewsTrend {
  date: string;
  count: number;
}

interface ViewsChartProps {
  data: ViewsTrend[];
}

export const ViewsChart: React.FC<ViewsChartProps> = ({ data }) => {
  // Transform data for the chart
  const chartData = data.map((item) => ({
    value: item.count,
    label: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    labelTextStyle: { color: '#6b7280', fontSize: 10 },
  }));

  if (data.length === 0) {
    return (
      <View className="bg-white rounded-xl p-4 shadow-md">
        <View className="flex-row items-center gap-2 mb-4">
          <Icon name="trending-up" size={20} color="#1c4233" />
          <Text className="text-lg font-bold text-gray-900">
            Views Trend (Last 7 Days)
          </Text>
        </View>
        <View className="h-[300px] items-center justify-center">
          <Icon name="chart-line" size={48} color="#d1d5db" />
          <Text className="text-gray-500 mt-3 text-center">
            No views data available
          </Text>
        </View>
      </View>
    );
  }

  // Calculate max value for Y-axis
  const maxValue = Math.max(...data.map(d => d.count), 10);
  const chartWidth = SCREEN_WIDTH - 64; // Account for padding

  return (
    <View className="bg-white rounded-xl pt-4 pb-10 px-6 shadow-sm border border-gray-100">
      <View className="flex-row items-center gap-2 mb-6">
        <Icon name="trending-up" size={18} color="#1b4332" />
        <Text className="text-sm font-semibold text-gray-800">
          Views Trend (Last 7 Days)
        </Text>
      </View>
      <View className="h-48">
        <LineChart
          data={chartData}
          width={chartWidth}
          height={192}
          color="#1b4033"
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
          startFillColor="#40916c"
          endFillColor="#40916c"
          startOpacity={0.1}
          endOpacity={0.1}
          spacing={chartWidth / (data.length + 1)}
          initialSpacing={20}
          endSpacing={20}
          noOfSections={4}
          maxValue={maxValue}
          yAxisLabelWidth={30}
          showVerticalLines={false}
          hideDataPoints={false}
          dataPointsColor="#153126"
          dataPointsRadius={3}
          textShiftY={-2}
          textShiftX={-5}
          textFontSize={10}
          textColor="#6b7280"
        />
      </View>
    </View>
  );
};

