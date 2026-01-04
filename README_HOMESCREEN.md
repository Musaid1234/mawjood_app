# Mawjood App - HomeScreen Implementation

## 🎉 Bismillah - Successfully Implemented!

Beautiful, professional HomeScreen following industry best practices with:
- ✅ Axios instance with interceptors
- ✅ React Query for data fetching
- ✅ Reusable components
- ✅ Service layer architecture
- ✅ TypeScript support
- ✅ React Native Paper integration

---

## 📁 Project Structure

```
src/
├── config/
│   └── api.config.ts           # API endpoints configuration
├── lib/
│   └── axios.ts                # Axios instance with interceptors
├── services/
│   ├── category.service.ts     # Category API calls
│   ├── business.service.ts     # Business API calls
│   ├── blog.service.ts         # Blog API calls
│   └── index.ts                # Services barrel export
├── providers/
│   └── QueryProvider.tsx       # React Query provider
├── components/
│   ├── common/
│   │   └── SectionHeader.tsx   # Reusable section header
│   └── home/
│       ├── CategoryCard.tsx    # Category card component
│       ├── BusinessCard.tsx    # Business card component
│       ├── BlogCard.tsx        # Blog card component
│       ├── CategoriesSection.tsx  # Categories section
│       ├── FeaturedSection.tsx    # Featured businesses section
│       ├── BlogsSection.tsx       # Blogs section
│       └── index.ts            # Home components barrel export
└── screens/
    └── HomeScreen.tsx          # Main home screen
```

---

## 🚀 Setup Instructions

### 1. Install Required Dependencies

The following packages are already in your `package.json`:
- `axios` - HTTP client
- `@tanstack/react-query` - Data fetching & caching
- `react-native-paper` - UI components
- `react-native-vector-icons` - Icons
- `react-native-safe-area-context` - Safe area handling

### 2. Configure API Base URL

**IMPORTANT:** Update the API URL in `src/config/api.config.ts`:

```typescript
// For development (Android emulator)
export const API_BASE_URL = 'http://10.0.2.2:5000';

// For iOS simulator
export const API_BASE_URL = 'http://localhost:5000';

// For physical device
export const API_BASE_URL = 'http://YOUR_IP_ADDRESS:5000';
```

### 3. Run the App

```bash
# Install dependencies
npm install

# For Android
npm run android

# For iOS
cd ios && pod install && cd ..
npm run ios
```

---

## 🎨 Features

### HomeScreen Components

#### 1. **Header Section**
- Location display (Riyadh)
- Notification bell icon
- Clean, modern design

#### 2. **Search Bar**
- Material Design search bar
- Placeholder for search functionality
- Ready for integration

#### 3. **Categories Section**
- Horizontal scrollable list
- Beautiful category cards with icons
- "See All" button
- Uses React Query for data fetching

#### 4. **Featured Businesses Section**
- Horizontal scrollable cards
- Business cards with:
  - Cover image
  - Favorite button
  - Verified badge
  - Rating & reviews
  - Category & location
- "See All" button

#### 5. **Blogs Section**
- Vertical list of blog cards
- Blog cards with:
  - Featured image
  - Title & excerpt
  - Author & date
- "See All" button

---

## 🔧 API Configuration

### Endpoints Structure

All endpoints are defined in `src/config/api.config.ts`:

```typescript
API_ENDPOINTS = {
  CATEGORIES: {
    GET_ALL: '/api/categories',
    GET_BY_SLUG: (slug) => `/api/categories/slug/${slug}`,
  },
  BUSINESSES: {
    GET_ALL: '/api/businesses',
    FEATURED: '/api/businesses/featured',
    GET_BY_SLUG: (slug) => `/api/businesses/slug/${slug}`,
  },
  BLOGS: {
    GET_ALL: '/api/blogs',
    GET_BY_SLUG: (slug) => `/api/blogs/slug/${slug}`,
  },
}
```

---

## 📊 React Query Usage

All data fetching uses React Query for:
- Automatic caching
- Background refetching
- Loading & error states
- Retry logic

Example:
```typescript
const { data, isLoading, error } = useQuery({
  queryKey: ['categories'],
  queryFn: () => categoryService.fetchCategories(),
});
```

---

## 🎯 Reusable Components

### SectionHeader
```typescript
<SectionHeader
  title="Categories"
  subtitle="Browse by category"
  onSeeAll={() => {}}
  showSeeAll={true}
/>
```

### CategoryCard
```typescript
<CategoryCard
  category={category}
  onPress={(cat) => console.log(cat)}
/>
```

### BusinessCard
```typescript
<BusinessCard
  business={business}
  onPress={(bus) => console.log(bus)}
/>
```

### BlogCard
```typescript
<BlogCard
  blog={blog}
  onPress={(blog) => console.log(blog)}
/>
```

---

## 🔄 Navigation (TODO)

Currently, all press handlers log to console. Implement navigation:

```typescript
// In HomeScreen.tsx
const handleCategoryPress = (category: Category) => {
  navigation.navigate('CategoryDetail', { slug: category.slug });
};

const handleBusinessPress = (business: Business) => {
  navigation.navigate('BusinessDetail', { slug: business.slug });
};

const handleBlogPress = (blog: Blog) => {
  navigation.navigate('BlogDetail', { slug: blog.slug });
};
```

---

## 🎨 Customization

### Colors
Update colors in components or create a theme file:
- Primary: `#1c4233`
- Background: `#f9f9f9`
- Text: `#1a1a1a`
- Secondary Text: `#666666`

### Styling
All styles are defined using StyleSheet in each component for optimal performance.

---

## 📝 Next Steps

1. ✅ Setup navigation for category/business/blog details
2. ✅ Implement search functionality
3. ✅ Add location selection
4. ✅ Implement favorites functionality
5. ✅ Add pull-to-refresh
6. ✅ Implement infinite scroll for lists

---

## 🐛 Troubleshooting

### API Connection Issues

**Android Emulator:**
- Use `http://10.0.2.2:5000` instead of `localhost`

**iOS Simulator:**
- Use `http://localhost:5000`

**Physical Device:**
- Use your computer's IP address
- Ensure device and computer are on the same network
- Example: `http://192.168.1.100:5000`

### Image Loading Issues

If images don't load:
1. Check API URL is correct
2. Verify backend is running
3. Check image URLs in API response
4. Add placeholder images

---

## 📚 Additional Resources

- [React Query Docs](https://tanstack.com/query/latest)
- [Axios Docs](https://axios-http.com/docs/intro)
- [React Native Paper](https://callstack.github.io/react-native-paper/)
- [React Navigation](https://reactnavigation.org/)

---

## ✨ Best Practices Used

1. **Separation of Concerns**: Services, components, screens separated
2. **Reusable Components**: DRY principle applied
3. **Type Safety**: TypeScript interfaces for all data
4. **Error Handling**: Try-catch blocks in all services
5. **Performance**: FlatList for lists, image optimization
6. **Code Organization**: Barrel exports, clear folder structure
7. **State Management**: React Query for server state
8. **Styling**: StyleSheet for performance, consistent naming

---

**Created with ❤️ using best practices and industry standards**

