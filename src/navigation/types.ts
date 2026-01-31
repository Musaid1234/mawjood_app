import { NavigatorScreenParams } from '@react-navigation/native';

export type RootTabParamList = {
  Home: undefined;
  Categories: undefined;
  Favourites: undefined;
  Blogs: undefined;
  Account: undefined;
};

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<RootTabParamList>;
  CategoryDetails: { categoryId: string; categorySlug: string };
  BusinessDetails: { businessId: string; businessSlug: string };
  BlogDetails: { blogId: string; blogSlug: string };
  Dashboard: undefined;
  CategoriesList: undefined;
  BusinessesList: undefined;
  BlogsList: undefined;
  MyListings: undefined;
  Services: undefined;
  Reviews: undefined;
  Enquiries: undefined;
  Transactions: undefined;
  Subscriptions: undefined;
  Profile: undefined;
  Notifications: undefined;
  MyEnquiries: undefined;
  AdminDashboard: undefined;
  AdminUsers: undefined;
  AdminBusinesses: undefined;
  AdminReviews: undefined;
  AdminCategories: undefined;
  AdminLocations: undefined;
  AdminBlogs: undefined;
  AdminBlogAdd: undefined;
  AdminBlogEdit: { blogId: string };
  AdminTouristPlaces: undefined;
  AdminTouristPlaceAdd: undefined;
  AdminTouristPlaceEdit: { placeId: string };
  AdminTransactions: undefined;
  AdminSubscriptions: undefined;
  AdminAdvertisements: undefined;
  AdminEnquiries: undefined;
  AddBusiness: undefined;
  EditBusiness: { businessId: string };
  Auth: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootTabParamList {}
  }
}

