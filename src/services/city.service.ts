import axiosInstance from '../lib/axios';
import { API_ENDPOINTS } from '../config/api.config';

export interface Country {
  id: string;
  name: string;
  slug: string;
  code?: string | null;
}

export interface Region {
  id: string;
  name: string;
  slug: string;
  countryId: string;
  country?: Country;
}

export interface City {
  id: string;
  name: string;
  slug: string;
  regionId: string;
  region?: Region;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface UnifiedLocationSearchResult {
  countries: Country[];
  regions: Region[];
  cities: City[];
}

const handleError = (error: any): never => {
  console.error('API Error:', error);
  throw new Error(error.response?.data?.message || error.message || 'An unknown error occurred');
};

export const cityService = {
  async fetchCities(search?: string, regionId?: string, countryId?: string): Promise<City[]> {
    try {
      const params: string[] = [];
      if (search && search.trim()) params.push(`search=${encodeURIComponent(search.trim())}`);
      if (regionId) params.push(`regionId=${encodeURIComponent(regionId)}`);
      if (countryId) params.push(`countryId=${encodeURIComponent(countryId)}`);
      const queryString = params.length > 0 ? `?${params.join('&')}` : '';
      const url = `${API_ENDPOINTS.CITIES.GET_ALL}${queryString}`;
      const response = await axiosInstance.get<ApiResponse<City[]>>(url);
      return response.data.data;
    } catch (error) {
      return handleError(error);
    }
  },

  async createCity(cityData: { name: string; slug: string; regionId: string }): Promise<City> {
    try {
      const response = await axiosInstance.post<ApiResponse<City>>(
        API_ENDPOINTS.CITIES.CREATE,
        cityData
      );
      return response.data.data;
    } catch (error) {
      return handleError(error);
    }
  },

  async updateCity(id: string, cityData: { name: string; slug: string; regionId: string }): Promise<City> {
    try {
      const response = await axiosInstance.put<ApiResponse<City>>(
        API_ENDPOINTS.CITIES.UPDATE(id),
        cityData
      );
      return response.data.data;
    } catch (error) {
      return handleError(error);
    }
  },

  async deleteCity(id: string): Promise<void> {
    try {
      await axiosInstance.delete(API_ENDPOINTS.CITIES.DELETE(id));
    } catch (error) {
      return handleError(error);
    }
  },

  async fetchCountries(search?: string): Promise<Country[]> {
    try {
      const params: string[] = [];
      if (search && search.trim()) params.push(`search=${encodeURIComponent(search.trim())}`);
      const queryString = params.length > 0 ? `?${params.join('&')}` : '';
      const url = `${API_ENDPOINTS.CITIES.GET_COUNTRIES}${queryString}`;
      const response = await axiosInstance.get<ApiResponse<Country[]>>(url);
      return response.data.data;
    } catch (error) {
      return handleError(error);
    }
  },

  async createCountry(countryData: { name: string; slug: string; code?: string }): Promise<Country> {
    try {
      const response = await axiosInstance.post<ApiResponse<Country>>(
        API_ENDPOINTS.CITIES.CREATE_COUNTRY,
        countryData
      );
      return response.data.data;
    } catch (error) {
      return handleError(error);
    }
  },

  async updateCountry(id: string, countryData: { name: string; slug: string; code?: string }): Promise<Country> {
    try {
      const response = await axiosInstance.put<ApiResponse<Country>>(
        API_ENDPOINTS.CITIES.UPDATE_COUNTRY(id),
        countryData
      );
      return response.data.data;
    } catch (error) {
      return handleError(error);
    }
  },

  async deleteCountry(id: string): Promise<void> {
    try {
      await axiosInstance.delete(API_ENDPOINTS.CITIES.DELETE_COUNTRY(id));
    } catch (error) {
      return handleError(error);
    }
  },

  async fetchRegions(countryId?: string, search?: string): Promise<Region[]> {
    try {
      const params: string[] = [];
      if (countryId) params.push(`countryId=${encodeURIComponent(countryId)}`);
      if (search && search.trim()) params.push(`search=${encodeURIComponent(search.trim())}`);
      const queryString = params.length > 0 ? `?${params.join('&')}` : '';
      const url = `${API_ENDPOINTS.CITIES.GET_REGIONS}${queryString}`;
      const response = await axiosInstance.get<ApiResponse<Region[]>>(url);
      return response.data.data;
    } catch (error) {
      return handleError(error);
    }
  },

  async createRegion(regionData: { name: string; slug: string; countryId: string }): Promise<Region> {
    try {
      const response = await axiosInstance.post<ApiResponse<Region>>(
        API_ENDPOINTS.CITIES.CREATE_REGION,
        regionData
      );
      return response.data.data;
    } catch (error) {
      return handleError(error);
    }
  },

  async updateRegion(id: string, regionData: { name: string; slug: string; countryId: string }): Promise<Region> {
    try {
      const response = await axiosInstance.put<ApiResponse<Region>>(
        API_ENDPOINTS.CITIES.UPDATE_REGION(id),
        regionData
      );
      return response.data.data;
    } catch (error) {
      return handleError(error);
    }
  },

  async deleteRegion(id: string): Promise<void> {
    try {
      await axiosInstance.delete(API_ENDPOINTS.CITIES.DELETE_REGION(id));
    } catch (error) {
      return handleError(error);
    }
  },

  async fetchCityById(id: string): Promise<City> {
    try {
      const response = await axiosInstance.get<ApiResponse<City>>(
        API_ENDPOINTS.CITIES.GET_BY_ID(id)
      );
      return response.data.data;
    } catch (error) {
      return handleError(error);
    }
  },

  async unifiedSearch(query: string): Promise<UnifiedLocationSearchResult> {
    try {
      const response = await axiosInstance.get<
        ApiResponse<UnifiedLocationSearchResult>
      >(API_ENDPOINTS.CITIES.UNIFIED_SEARCH(query));
      return response.data.data;
    } catch (error) {
      return handleError(error);
    }
  },
};

