
// For Android Emulator: 10.0.2.2 maps to localhost on your PC
// For Physical Device: Replace with your PC's IP address (e.g., http://192.168.1.100:5000)
export const API_BASE_URL = 'https://mawjood-backend.vercel.app';


export const API_ENDPOINTS = {
  // Categories
  CATEGORIES: {
    GET_ALL: '/api/categories',
    GET_BY_ID: (id: string) => `/api/categories/${id}`,
    GET_BY_SLUG: (slug: string) => `/api/categories/slug/${slug}`,
    CREATE: '/api/categories',
    UPDATE: (id: string) => `/api/categories/${id}`,
    DELETE: (id: string) => `/api/categories/${id}`,
  },

  // Businesses
  BUSINESSES: {
    GET_ALL: '/api/businesses',
    GET_BY_ID: (id: string) => `/api/businesses/${id}`,
    GET_BY_SLUG: (slug: string) => `/api/businesses/slug/${slug}`,
    FEATURED: '/api/businesses/featured',
    SEARCH: '/api/businesses/search/unified',
  },

  // Blogs
  BLOGS: {
    GET_ALL: '/api/blogs',
    GET_ALL_ADMIN: '/api/blogs/admin/all',
    GET_BY_ID: (id: string) => `/api/blogs/${id}`,
    GET_BY_SLUG: (slug: string) => `/api/blogs/slug/${slug}`,
    CREATE: '/api/blogs',
    UPDATE: (id: string) => `/api/blogs/${id}`,
    DELETE: (id: string) => `/api/blogs/${id}`,
  },
  // Blog Categories
  BLOG_CATEGORIES: {
    GET_ALL: '/api/blog-categories',
    GET_BY_SLUG: (slug: string) => `/api/blog-categories/slug/${slug}`,
    CREATE: '/api/blog-categories',
    UPDATE: (id: string) => `/api/blog-categories/${id}`,
    DELETE: (id: string) => `/api/blog-categories/${id}`,
  },

  // Cities
  CITIES: {
    GET_ALL: '/api/cities',
    GET_BY_ID: (id: string) => `/api/cities/${id}`,
    CREATE: '/api/cities',
    UPDATE: (id: string) => `/api/cities/${id}`,
    DELETE: (id: string) => `/api/cities/${id}`,
    GET_COUNTRIES: '/api/cities/countries',
    CREATE_COUNTRY: '/api/cities/countries',
    UPDATE_COUNTRY: (id: string) => `/api/cities/countries/${id}`,
    DELETE_COUNTRY: (id: string) => `/api/cities/countries/${id}`,
    GET_REGIONS: '/api/cities/regions',
    CREATE_REGION: '/api/cities/regions',
    UPDATE_REGION: (id: string) => `/api/cities/regions/${id}`,
    DELETE_REGION: (id: string) => `/api/cities/regions/${id}`,
    UNIFIED_SEARCH: (query: string) =>
      `/api/cities/search/unified?query=${encodeURIComponent(query)}`,
  },

  // Auth
  AUTH: {
    LOGIN: '/api/auth/login/password',
    REGISTER: '/api/auth/register',
    LOGIN_SOCIAL: '/api/auth/login/social',
    ME: '/api/auth/me',
    SEND_EMAIL_OTP: '/api/auth/otp/send-email',
    SEND_PHONE_OTP: '/api/auth/otp/send-phone',
    LOGIN_OTP_EMAIL: '/api/auth/otp/verify-email',
    LOGIN_OTP_PHONE: '/api/auth/otp/verify-phone',
  },

  // Reviews
  REVIEWS: {
    CREATE: '/api/reviews',
    GET_BUSINESS: (businessId: string) => `/api/reviews/business/${businessId}`,
    MY: '/api/reviews/my-reviews',
    UPDATE: (id: string) => `/api/reviews/${id}`,
    DELETE: (id: string) => `/api/reviews/${id}`,
  },

  // Users
  USERS: {
    FAVOURITES: {
      GET_ALL: '/api/users/favourites',
      ADD: '/api/users/favourites',
      REMOVE: (businessId: string) => `/api/users/favourites/${businessId}`,
    },
  },

  SETTINGS: {
    SITE: '/api/settings/site',
  },

  // Advertisements
  ADVERTISEMENTS: {
    DISPLAY: '/api/advertisements/display',
    BASE: '/api/advertisements',
    GET_ALL: '/api/advertisements',
    GET_BY_ID: (id: string) => `/api/advertisements/${id}`,
    CREATE: '/api/advertisements',
    UPDATE: (id: string) => `/api/advertisements/${id}`,
    DELETE: (id: string) => `/api/advertisements/${id}`,
  },

  // Tourist Places
  TOURIST_PLACES: {
    GET_ALL: '/api/tourist-places',
    GET_ALL_ADMIN: '/api/tourist-places/admin/all',
    GET_BY_ID: (id: string) => `/api/tourist-places/${id}`,
    GET_BY_SLUG: (slug: string) => `/api/tourist-places/slug/${slug}`,
    GET_BY_SLUG_ADMIN: (slug: string) => `/api/tourist-places/admin/slug/${slug}`,
    CREATE: '/api/tourist-places',
    UPDATE: (id: string) => `/api/tourist-places/${id}`,
    DELETE: (id: string) => `/api/tourist-places/${id}`,
    GET_BUSINESSES: (slug: string, sectionId: string) => `/api/tourist-places/${slug}/businesses/${sectionId}`,
  },

  // Enquiries
  ENQUIRIES: {
    CREATE: '/api/enquiries',
    GET_BY_ID: (id: string) => `/api/enquiries/${id}`,
    MY_ENQUIRIES: '/api/enquiries/my-enquiries',
    BUSINESS_ENQUIRIES: '/api/enquiries/business',
    GET_ALL_ADMIN: '/api/enquiries/admin/all',
    UPDATE_STATUS: (id: string) => `/api/enquiries/${id}/status`,
  },

  // Analytics
  ANALYTICS: {
    DASHBOARD: '/api/analytics/dashboard',
  },

  // Payments
  PAYMENTS: {
    GET_MY_PAYMENTS: '/api/payments/my-payments',
    GET_ALL_ADMIN: '/api/payments/admin/all',
    CREATE: '/api/payments',
    CREATE_MOBILE: '/api/payments/mobile/create',
  },

  // Subscriptions
  SUBSCRIPTION_PLANS: {
    GET_ALL: '/api/subscription-plans',
    GET_BY_ID: (id: string) => `/api/subscription-plans/${id}`,
    CREATE: '/api/subscription-plans',
    UPDATE: (id: string) => `/api/subscription-plans/${id}`,
    ARCHIVE: (id: string) => `/api/subscription-plans/${id}`,
  },

  SUBSCRIPTIONS: {
    GET_ALL: '/api/subscriptions',
    GET_ALL_ADMIN: '/api/subscriptions/admin/all',
    GET_BY_ID: (id: string) => `/api/subscriptions/${id}`,
    CREATE: '/api/subscriptions',
    CANCEL: (id: string) => `/api/subscriptions/${id}/cancel`,
    ASSIGN_SPONSOR: '/api/subscriptions/admin/assign-sponsor',
  },

  // Notifications
  NOTIFICATIONS: '/api/notifications',
  NOTIFICATIONS_UNREAD_COUNT: '/api/notifications/unread-count',
  NOTIFICATIONS_READ_ALL: '/api/notifications/read-all',

  // Admin
  ADMIN: {
    DASHBOARD: '/api/admin/dashboard',
    ANALYTICS: '/api/admin/analytics',
    GET_ALL_USERS: '/api/admin/users',
    GET_USER_BY_ID: (id: string) => `/api/admin/users/${id}`,
    UPDATE_USER: (id: string) => `/api/admin/users/${id}`,
    UPDATE_USER_STATUS: (id: string) => `/api/admin/users/${id}/status`,
    UPDATE_USER_ROLE: (id: string) => `/api/admin/users/${id}/role`,
    DELETE_USER: (id: string) => `/api/admin/users/${id}`,
    GET_PENDING_BUSINESSES: '/api/admin/businesses/pending',
    GET_ALL_BUSINESSES: '/api/businesses/admin/all',
    SUSPEND_BUSINESS: (id: string) => `/api/admin/businesses/${id}/suspend`,
    VERIFY_BUSINESS: (id: string) => `/api/admin/businesses/${id}/verify`,
    GET_ALL_REVIEWS: '/api/admin/reviews',
    GET_PENDING_DELETE_REQUESTS: '/api/admin/reviews/pending-delete-requests',
    APPROVE_DELETE_REQUEST: (id: string) => `/api/admin/reviews/${id}/approve-delete`,
    REJECT_DELETE_REQUEST: (id: string) => `/api/admin/reviews/${id}/reject-delete`,
  },
} as const;

