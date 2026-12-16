/**
 * Built-in city list for users who prefer not to share GPS, or are offline.
 * Coordinates are city centres (WGS84). Extend freely; a full geonames-based
 * search is planned with the backend (see docs/ROADMAP.md).
 */
export interface City {
  name: string;
  nameAr?: string;
  country: string;
  countryCode: string;
  latitude: number;
  longitude: number;
}

export const CITIES: City[] = [
  { name: 'Makkah', nameAr: 'مكة المكرمة', country: 'Saudi Arabia', countryCode: 'SA', latitude: 21.3891, longitude: 39.8579 },
  { name: 'Madinah', nameAr: 'المدينة المنورة', country: 'Saudi Arabia', countryCode: 'SA', latitude: 24.4672, longitude: 39.6111 },
  { name: 'Riyadh', nameAr: 'الرياض', country: 'Saudi Arabia', countryCode: 'SA', latitude: 24.7136, longitude: 46.6753 },
  { name: 'Jeddah', nameAr: 'جدة', country: 'Saudi Arabia', countryCode: 'SA', latitude: 21.4858, longitude: 39.1925 },
  { name: 'Dubai', nameAr: 'دبي', country: 'United Arab Emirates', countryCode: 'AE', latitude: 25.2048, longitude: 55.2708 },
  { name: 'Abu Dhabi', nameAr: 'أبو ظبي', country: 'United Arab Emirates', countryCode: 'AE', latitude: 24.4539, longitude: 54.3773 },
  { name: 'Doha', nameAr: 'الدوحة', country: 'Qatar', countryCode: 'QA', latitude: 25.2854, longitude: 51.531 },
  { name: 'Kuwait City', nameAr: 'مدينة الكويت', country: 'Kuwait', countryCode: 'KW', latitude: 29.3759, longitude: 47.9774 },
  { name: 'Manama', nameAr: 'المنامة', country: 'Bahrain', countryCode: 'BH', latitude: 26.2285, longitude: 50.586 },
  { name: 'Muscat', nameAr: 'مسقط', country: 'Oman', countryCode: 'OM', latitude: 23.588, longitude: 58.3829 },
  { name: 'Cairo', nameAr: 'القاهرة', country: 'Egypt', countryCode: 'EG', latitude: 30.0444, longitude: 31.2357 },
  { name: 'Al-Quds (Jerusalem)', nameAr: 'القدس', country: 'Palestine', countryCode: 'PS', latitude: 31.7683, longitude: 35.2137 },
  { name: 'Amman', nameAr: 'عمّان', country: 'Jordan', countryCode: 'JO', latitude: 31.9454, longitude: 35.9284 },
  { name: 'Beirut', nameAr: 'بيروت', country: 'Lebanon', countryCode: 'LB', latitude: 33.8938, longitude: 35.5018 },
  { name: 'Baghdad', nameAr: 'بغداد', country: 'Iraq', countryCode: 'IQ', latitude: 33.3152, longitude: 44.3661 },
  { name: 'Tehran', nameAr: 'طهران', country: 'Iran', countryCode: 'IR', latitude: 35.6892, longitude: 51.389 },
  { name: 'Istanbul', nameAr: 'إسطنبول', country: 'Türkiye', countryCode: 'TR', latitude: 41.0082, longitude: 28.9784 },
  { name: 'Ankara', nameAr: 'أنقرة', country: 'Türkiye', countryCode: 'TR', latitude: 39.9334, longitude: 32.8597 },
  { name: 'Casablanca', nameAr: 'الدار البيضاء', country: 'Morocco', countryCode: 'MA', latitude: 33.5731, longitude: -7.5898 },
  { name: 'Algiers', nameAr: 'الجزائر', country: 'Algeria', countryCode: 'DZ', latitude: 36.7538, longitude: 3.0588 },
  { name: 'Tunis', nameAr: 'تونس', country: 'Tunisia', countryCode: 'TN', latitude: 36.8065, longitude: 10.1815 },
  { name: 'Khartoum', nameAr: 'الخرطوم', country: 'Sudan', countryCode: 'SD', latitude: 15.5007, longitude: 32.5599 },
  { name: 'Karachi', nameAr: 'كراتشي', country: 'Pakistan', countryCode: 'PK', latitude: 24.8607, longitude: 67.0011 },
  { name: 'Lahore', nameAr: 'لاهور', country: 'Pakistan', countryCode: 'PK', latitude: 31.5204, longitude: 74.3587 },
  { name: 'Islamabad', nameAr: 'إسلام آباد', country: 'Pakistan', countryCode: 'PK', latitude: 33.6844, longitude: 73.0479 },
  { name: 'Delhi', nameAr: 'دلهي', country: 'India', countryCode: 'IN', latitude: 28.6139, longitude: 77.209 },
  { name: 'Mumbai', nameAr: 'مومباي', country: 'India', countryCode: 'IN', latitude: 19.076, longitude: 72.8777 },
  { name: 'Hyderabad', nameAr: 'حيدر آباد', country: 'India', countryCode: 'IN', latitude: 17.385, longitude: 78.4867 },
  { name: 'Dhaka', nameAr: 'دكا', country: 'Bangladesh', countryCode: 'BD', latitude: 23.8103, longitude: 90.4125 },
  { name: 'Kabul', nameAr: 'كابل', country: 'Afghanistan', countryCode: 'AF', latitude: 34.5553, longitude: 69.2075 },
  { name: 'Tashkent', nameAr: 'طشقند', country: 'Uzbekistan', countryCode: 'UZ', latitude: 41.2995, longitude: 69.2401 },
  { name: 'Baku', nameAr: 'باكو', country: 'Azerbaijan', countryCode: 'AZ', latitude: 40.4093, longitude: 49.8671 },
  { name: 'Jakarta', nameAr: 'جاكرتا', country: 'Indonesia', countryCode: 'ID', latitude: -6.2088, longitude: 106.8456 },
  { name: 'Kuala Lumpur', nameAr: 'كوالالمبور', country: 'Malaysia', countryCode: 'MY', latitude: 3.139, longitude: 101.6869 },
  { name: 'Singapore', nameAr: 'سنغافورة', country: 'Singapore', countryCode: 'SG', latitude: 1.3521, longitude: 103.8198 },
  { name: 'Lagos', nameAr: 'لاغوس', country: 'Nigeria', countryCode: 'NG', latitude: 6.5244, longitude: 3.3792 },
  { name: 'Nairobi', nameAr: 'نيروبي', country: 'Kenya', countryCode: 'KE', latitude: -1.2921, longitude: 36.8219 },
  { name: 'Johannesburg', nameAr: 'جوهانسبرغ', country: 'South Africa', countryCode: 'ZA', latitude: -26.2041, longitude: 28.0473 },
  { name: 'Moscow', nameAr: 'موسكو', country: 'Russia', countryCode: 'RU', latitude: 55.7558, longitude: 37.6173 },
  { name: 'London', nameAr: 'لندن', country: 'United Kingdom', countryCode: 'GB', latitude: 51.5074, longitude: -0.1278 },
  { name: 'Birmingham', nameAr: 'برمنغهام', country: 'United Kingdom', countryCode: 'GB', latitude: 52.4862, longitude: -1.8904 },
  { name: 'Paris', nameAr: 'باريس', country: 'France', countryCode: 'FR', latitude: 48.8566, longitude: 2.3522 },
  { name: 'Berlin', nameAr: 'برلين', country: 'Germany', countryCode: 'DE', latitude: 52.52, longitude: 13.405 },
  { name: 'Amsterdam', nameAr: 'أمستردام', country: 'Netherlands', countryCode: 'NL', latitude: 52.3676, longitude: 4.9041 },
  { name: 'Stockholm', nameAr: 'ستوكهولم', country: 'Sweden', countryCode: 'SE', latitude: 59.3293, longitude: 18.0686 },
  { name: 'Toronto', nameAr: 'تورنتو', country: 'Canada', countryCode: 'CA', latitude: 43.6532, longitude: -79.3832 },
  { name: 'New York', nameAr: 'نيويورك', country: 'United States', countryCode: 'US', latitude: 40.7128, longitude: -74.006 },
  { name: 'Chicago', nameAr: 'شيكاغو', country: 'United States', countryCode: 'US', latitude: 41.8781, longitude: -87.6298 },
  { name: 'Houston', nameAr: 'هيوستن', country: 'United States', countryCode: 'US', latitude: 29.7604, longitude: -95.3698 },
  { name: 'Los Angeles', nameAr: 'لوس أنجلوس', country: 'United States', countryCode: 'US', latitude: 34.0522, longitude: -118.2437 },
  { name: 'Sydney', nameAr: 'سيدني', country: 'Australia', countryCode: 'AU', latitude: -33.8688, longitude: 151.2093 },
  { name: 'Melbourne', nameAr: 'ملبورن', country: 'Australia', countryCode: 'AU', latitude: -37.8136, longitude: 144.9631 },
];

export function searchCities(query: string): City[] {
  const q = query.trim().toLowerCase();
  if (!q) return CITIES;
  return CITIES.filter(
    (c) => c.name.toLowerCase().includes(q) || c.country.toLowerCase().includes(q) || (c.nameAr ?? '').includes(query.trim()),
  );
}
