import { lazy } from "react";

export const LandingPage = lazy(() => import("../pages/landing/LandingPage"));
export const ListingsPage = lazy(() => import("../pages/listings/ListingsPage"));
export const LoginPage = lazy(() => import("../pages/auth/LoginPage"));
export const RegisterPage = lazy(() => import("../pages/auth/RegisterPage"));
export const ForgotPasswordPage = lazy(() => import("../pages/auth/ForgotPasswordPage"));
export const ProfilePage = lazy(() => import("../pages/profile/ProfilePage"));
export const WishlistPage = lazy(() => import("../pages/wishlist/WishlistPage"));
export const PropertyDetailPage = lazy(() => import("../pages/property-detail/PropertyDetailPage"));
export const CreateListingPage = lazy(() => import("../pages/create-listing/CreateListingPage"));
export const EditListingPage = lazy(() => import("../pages/edit-listing/EditListingPage"));
export const MyListingsPage = lazy(() => import("../pages/my-listings/MyListingsPage"));
export const ListingMediaPage = lazy(() => import("../pages/listing-media/ListingMediaPage"));
export const MapView = lazy(() => import("../pages/map/MapView"));
export const ContactPage = lazy(() => import("../pages/contact/ContactPage"));
export const NotFoundPage = lazy(() => import("../pages/NotFoundPage"));
