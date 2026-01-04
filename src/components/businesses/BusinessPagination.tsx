import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Text } from 'react-native-paper';

interface BusinessPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const BusinessPagination: React.FC<BusinessPaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
}) => {
  if (totalPages <= 1) {
    return null;
  }

  // Show page numbers (limit to 5 pages for mobile)
  const maxVisiblePages = 5;
  let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
  let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

  if (endPage - startPage < maxVisiblePages - 1) {
    startPage = Math.max(1, endPage - maxVisiblePages + 1);
  }

  const pageNumbers = [];
  for (let i = startPage; i <= endPage; i++) {
    pageNumbers.push(i);
  }

  return (
    <View className="flex-row justify-center items-center gap-2 mt-6 flex-wrap">
      <TouchableOpacity
        onPress={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
        className={`px-4 py-2 rounded-lg border ${
          currentPage === 1 ? 'border-gray-200 opacity-50' : 'border-gray-300 bg-white'
        }`}
      >
        <Text className={currentPage === 1 ? 'text-gray-400' : 'text-gray-700'}>
          Previous
        </Text>
      </TouchableOpacity>

      {startPage > 1 && (
        <>
          <TouchableOpacity
            onPress={() => onPageChange(1)}
            className="px-3 py-2 rounded-lg border border-gray-300 bg-white"
          >
            <Text className="text-gray-700">1</Text>
          </TouchableOpacity>
          {startPage > 2 && <Text className="text-gray-400">...</Text>}
        </>
      )}

      {pageNumbers.map((pageNum) => (
        <TouchableOpacity
          key={pageNum}
          onPress={() => onPageChange(pageNum)}
          className={`px-3 py-2 rounded-lg ${
            currentPage === pageNum
              ? 'bg-primary border border-primary'
              : 'border border-gray-300 bg-white'
          }`}
        >
          <Text className={currentPage === pageNum ? 'text-white' : 'text-gray-700'}>
            {pageNum}
          </Text>
        </TouchableOpacity>
      ))}

      {endPage < totalPages && (
        <>
          {endPage < totalPages - 1 && <Text className="text-gray-400">...</Text>}
          <TouchableOpacity
            onPress={() => onPageChange(totalPages)}
            className="px-3 py-2 rounded-lg border border-gray-300 bg-white"
          >
            <Text className="text-gray-700">{totalPages}</Text>
          </TouchableOpacity>
        </>
      )}

      <TouchableOpacity
        onPress={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage === totalPages}
        className={`px-4 py-2 rounded-lg border ${
          currentPage === totalPages
            ? 'border-gray-200 opacity-50'
            : 'border-gray-300 bg-white'
        }`}
      >
        <Text className={currentPage === totalPages ? 'text-gray-400' : 'text-gray-700'}>
          Next
        </Text>
      </TouchableOpacity>
    </View>
  );
};

