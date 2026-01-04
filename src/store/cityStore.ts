import { create } from 'zustand';
import { cityService, City, Region, Country } from '../services/city.service';

export interface Location {
  id: string;
  type: 'city' | 'region' | 'country';
  slug: string;
  name: string;
  regionId?: string;
}

interface CityState {
  cities: City[];
  regions: Region[];
  countries: Country[];
  selectedCity: City | null;
  selectedLocation: Location | null;
  loading: boolean;
  loadingRegions: boolean;
  loadingCountries: boolean;
  error: string | null;
  requestingLocation: boolean;
  fetchCities: () => Promise<void>;
  fetchRegions: () => Promise<void>;
  fetchCountries: () => Promise<void>;
  setSelectedCity: (city: City | null) => void;
  setSelectedLocation: (location: Location | null) => void;
  setRequestingLocation: (requesting: boolean) => void;
}

export const useCityStore = create<CityState>((set, get) => ({
  cities: [],
  regions: [],
  countries: [],
  selectedCity: null,
  selectedLocation: null,
  loading: false,
  loadingRegions: false,
  loadingCountries: false,
  error: null,
  requestingLocation: false,

  fetchCities: async () => {
    const { loading } = get();
    if (loading) return;

    set({ loading: true, error: null });

    try {
      const cities = await cityService.fetchCities();
      
      // Auto-select Riyadh only if no location is already selected
      const currentState = get();
      if (!currentState.selectedCity && !currentState.selectedLocation) {
        const riyadh = cities.find(city => 
          city.name.toLowerCase().includes('riyadh') || 
          city.name.toLowerCase().includes('الرياض')
        );
        
        const defaultCity = riyadh || cities[0] || null;
        
        set({ 
          cities, 
          selectedCity: defaultCity,
          selectedLocation: defaultCity ? {
            id: defaultCity.id,
            type: 'city' as const,
            slug: defaultCity.slug,
            name: defaultCity.name,
            regionId: defaultCity.regionId,
          } : null,
          loading: false 
        });
      } else {
        set({ cities, loading: false });
      }
    } catch (error) {
      console.error('Error fetching cities:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch cities',
        loading: false 
      });
    }
  },

  fetchRegions: async () => {
    const { loadingRegions } = get();
    if (loadingRegions) return;

    set({ loadingRegions: true, error: null });

    try {
      const regions = await cityService.fetchRegions();
      set({ regions, loadingRegions: false });
    } catch (error) {
      console.error('Error fetching regions:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch regions',
        loadingRegions: false 
      });
    }
  },

  fetchCountries: async () => {
    const { loadingCountries } = get();
    if (loadingCountries) return;

    set({ loadingCountries: true, error: null });

    try {
      const countries = await cityService.fetchCountries();
      set({ countries, loadingCountries: false });
    } catch (error) {
      console.error('Error fetching countries:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch countries',
        loadingCountries: false 
      });
    }
  },

  setSelectedCity: (city) => {
    set({ 
      selectedCity: city,
      selectedLocation: city ? {
        id: city.id,
        type: 'city' as const,
        slug: city.slug,
        name: city.name,
        regionId: city.regionId,
      } : null,
    });
  },

  setSelectedLocation: (location) => {
    set({ selectedLocation: location });
  },

  setRequestingLocation: (requesting) => {
    set({ requestingLocation: requesting });
  },
}));

