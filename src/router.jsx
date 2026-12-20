import { Suspense } from "react";
import { createBrowserRouter } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import ProtectedRoute from "./components/common/ProtectedRoute";
import PageFallback from "./components/common/PageFallback";
import {
  LandingPage,
  ListingsPage,
  LoginPage,
  RegisterPage,
  ForgotPasswordPage,
  ProfilePage,
  WishlistPage,
  PropertyDetailPage,
  CreateListingPage,
  EditListingPage,
  MyListingsPage,
  ListingMediaPage,
  MapView,
  ContactPage,
  NotFoundPage,
} from "./routes/pages";

function withSuspense(element) {
  return <Suspense fallback={<PageFallback />}>{element}</Suspense>;
}

const router = createBrowserRouter([
  // Auth pages — no navbar, standalone
  { path: "/login", element: withSuspense(<LoginPage />) },
  { path: "/register", element: withSuspense(<RegisterPage />) },
  { path: "/forgot-password", element: withSuspense(<ForgotPasswordPage />) },

  // Everything else — wrapped in MainLayout (navbar included)
  {
    element: <MainLayout />,
    children: [
      { path: "/", element: withSuspense(<LandingPage />) },
      { path: "/listings", element: withSuspense(<ListingsPage />) },
      { path: "/property/:id", element: withSuspense(<PropertyDetailPage />) },
      {
        path: "/profile",
        element: withSuspense(
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/wishlist",
        element: withSuspense(
          <ProtectedRoute>
            <WishlistPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/create-listing",
        element: withSuspense(
          <ProtectedRoute>
            <CreateListingPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/edit-listing/:id",
        element: withSuspense(
          <ProtectedRoute>
            <EditListingPage />
          </ProtectedRoute>
        ),
      },
      { path: "/map", element: withSuspense(<MapView />) },
      { path: "/contact", element: withSuspense(<ContactPage />) },
      {
        path: "/listing-media/:id",
        element: withSuspense(
          <ProtectedRoute>
            <ListingMediaPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/my-listings",
        element: withSuspense(
          <ProtectedRoute>
            <MyListingsPage />
          </ProtectedRoute>
        ),
      },
      { path: "*", element: withSuspense(<NotFoundPage />) },
    ],
  },
]);

export default router;
