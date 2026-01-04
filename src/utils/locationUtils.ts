import { Platform, PermissionsAndroid, Linking, Alert } from 'react-native';
import Geolocation from '@react-native-community/geolocation';
import { cityService, City, Region, Country } from '../services/city.service';
import { useCityStore } from '../store/cityStore';

interface GeolocationResponse {
  latitude: number;
  longitude: number;
  city?: string;
  locality?: string;
  principalSubdivision?: string;
  countryName?: string;
  countryCode?: string;
  localityInfo?: {
    administrative?: Array<{
      name: string;
      adminLevel?: number;
      order?: number;
    }>;
  };
}

const normalizeName = (name: string): string => {
  return name.toLowerCase().trim().replace(/\s+/g, ' ');
};

const matchCity = async (cityName: string, citiesToSearch: City[]): Promise<City | null> => {
  if (!cityName) return null;
  const normalized = normalizeName(cityName);

  // Try exact match first
  let match = citiesToSearch.find(
    (city) => normalizeName(city.name) === normalized || normalizeName(city.slug) === normalized
  );

  // Try partial match
  if (!match) {
    match = citiesToSearch.find(
      (city) =>
        normalizeName(city.name).includes(normalized) || normalized.includes(normalizeName(city.name))
    );
  }

  // Try unified search as fallback
  if (!match) {
    try {
      const searchResult = await cityService.unifiedSearch(cityName);
      if (searchResult.cities.length > 0) {
        match = searchResult.cities[0];
      }
    } catch (err) {
      console.warn('Unified search failed:', err);
    }
  }

  return match || null;
};

const matchRegion = async (regionName: string, regionsToSearch: Region[]): Promise<Region | null> => {
  if (!regionName) return null;
  const normalized = normalizeName(regionName);

  // Try exact match first
  let match = regionsToSearch.find(
    (region) => normalizeName(region.name) === normalized || normalizeName(region.slug) === normalized
  );

  // Try partial match
  if (!match) {
    match = regionsToSearch.find(
      (region) =>
        normalizeName(region.name).includes(normalized) || normalized.includes(normalizeName(region.name))
    );
  }

  // Try unified search as fallback
  if (!match) {
    try {
      const searchResult = await cityService.unifiedSearch(regionName);
      if (searchResult.regions.length > 0) {
        match = searchResult.regions[0];
      }
    } catch (err) {
      console.warn('Unified search failed:', err);
    }
  }

  return match || null;
};

const matchCountry = (countryName: string, countriesToSearch: Country[]): Country | null => {
  if (!countryName) return null;
  const normalized = normalizeName(countryName);

  // Try exact match first
  let match = countriesToSearch.find(
    (country) => normalizeName(country.name) === normalized || normalizeName(country.slug) === normalized
  );

  // Try partial match
  if (!match) {
    match = countriesToSearch.find(
      (country) =>
        normalizeName(country.name).includes(normalized) || normalized.includes(normalizeName(country.name))
    );
  }

  return match || null;
};

const reverseGeocode = async (latitude: number, longitude: number): Promise<GeolocationResponse> => {
  const response = await fetch(
    `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
  );

  if (!response.ok) {
    throw new Error('Failed to fetch location data');
  }

  const data = await response.json();
  return data;
};

export const requestLocationPermission = async (): Promise<boolean> => {
  if (Platform.OS === 'android') {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Location Permission',
          message: 'Mawjood needs access to your location to detect your city.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        }
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.warn('Permission request error:', err);
      return false;
    }
  }
  // iOS permissions are handled via Info.plist
  return true;
};

export const detectLocation = async (
  onError?: (error: string) => void
): Promise<boolean> => {
  const { cities, regions, countries, fetchCities, fetchRegions, fetchCountries, setSelectedCity, setSelectedLocation, setRequestingLocation } = useCityStore.getState();

  // Request location permissions
  const hasPermission = await requestLocationPermission();
  if (!hasPermission) {
    const errorMsg = 'Location permission denied. Please allow location access or select manually.';
    if (onError) {
      onError(errorMsg);
    }
    return false;
  }

  setRequestingLocation(true);

  // Ensure we have cities, regions, and countries loaded
  let citiesList = cities;
  let regionsList = regions;
  let countriesList = countries;

  if (citiesList.length === 0) {
    await fetchCities();
    citiesList = useCityStore.getState().cities;
  }
  if (regionsList.length === 0) {
    await fetchRegions();
    regionsList = useCityStore.getState().regions;
  }
  if (countriesList.length === 0) {
    await fetchCountries();
    countriesList = useCityStore.getState().countries;
  }

  try {
    // Get current position using @react-native-community/geolocation
    const position = await new Promise<{ coords: { latitude: number; longitude: number } }>((resolve, reject) => {
      Geolocation.getCurrentPosition(
        resolve,
        reject,
        {
          enableHighAccuracy: false,
          timeout: 15000,
          maximumAge: 0,
        }
      );
    });

    const { latitude, longitude } = position.coords;

    // Reverse geocode to get location details
    const geoData = await reverseGeocode(latitude, longitude);

    // Try to match city first
    const cityName = geoData.city || geoData.locality;
    if (cityName) {
      const matchedCity = await matchCity(cityName, citiesList);
      if (matchedCity) {
        setSelectedCity(matchedCity);
        setSelectedLocation({
          type: 'city',
          slug: matchedCity.slug,
          name: matchedCity.name,
          id: matchedCity.id,
          regionId: matchedCity.regionId,
        });
        setRequestingLocation(false);
        return true;
      }
    }

    // Try to match region/state
    const regionName = geoData.principalSubdivision;
    if (regionName) {
      const matchedRegion = await matchRegion(regionName, regionsList);
      if (matchedRegion) {
        setSelectedLocation({
          type: 'region',
          slug: matchedRegion.slug,
          name: matchedRegion.name,
          id: matchedRegion.id,
        });
        setRequestingLocation(false);
        return true;
      }
    }

    // Try to match country
    const countryName = geoData.countryName;
    if (countryName) {
      const matchedCountry = matchCountry(countryName, countriesList);
      if (matchedCountry) {
        setSelectedLocation({
          type: 'country',
          slug: matchedCountry.slug,
          name: matchedCountry.name,
          id: matchedCountry.id,
        });
        setRequestingLocation(false);
        return true;
      }
    }

    // If no match found, set error
    const errorMsg = 'Could not find your location in our database. Please select manually.';
    if (onError) {
      onError(errorMsg);
    }
    setRequestingLocation(false);
    return false;
  } catch (err: any) {
    console.error('Location error:', err);
    let errorMsg = 'Failed to get your location. Please select manually.';
    if (err.code === 1) {
      errorMsg = 'Location permission denied. Please allow location access or select manually.';
    } else if (err.code === 2) {
      errorMsg = 'Location unavailable. Please try again or select manually.';
    } else if (err.code === 3) {
      errorMsg = 'Location request timed out. Please try again or select manually.';
    } else if (err.message) {
      errorMsg = err.message;
    }
    
    if (onError) {
      onError(errorMsg);
    }
    setRequestingLocation(false);
    return false;
  }
};

