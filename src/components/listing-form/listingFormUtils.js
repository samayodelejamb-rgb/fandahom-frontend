/**
 * Converts a real Listing object (from the API) into the shape ListingForm's
 * inputs expect. Used by EditListingPage to pre-fill the form.
 */
export function listingToFormValues(listing) {
  return {
    title: listing.title || "",
    price: listing.price != null ? String(listing.price) : "",
    address: listing.address || "",
    type: listing.type != null ? String(listing.type) : "",
    description: listing.description || "",
    tag: listing.tag != null ? String(listing.tag) : "",
    bedrooms: listing.bedrooms != null ? String(listing.bedrooms) : "",
    bathrooms: listing.bathrooms != null ? String(listing.bathrooms) : "",
    swimmingPool: !!listing.swimming_pool,
    latitude: listing.latitude ?? null,
    longitude: listing.longitude ?? null,
  };
}
