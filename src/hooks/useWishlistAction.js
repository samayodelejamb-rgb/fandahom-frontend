import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

/** Handles wishlist checks and toggles, redirecting signed-out visitors to `/login`. */
export function useWishlistAction() {
  const { isAuthenticated, wishlist, toggleWishlist } = useAuth();
  const navigate = useNavigate();

  const isSaved = (id) => Boolean(wishlist?.includes(id));

  const toggleSave = (id) => {
    if (!isAuthenticated) {
      navigate("/login", { state: { pendingWishlistId: id } });
      return;
    }
    toggleWishlist(id);
  };

  return { isAuthenticated, isSaved, toggleSave };
}
