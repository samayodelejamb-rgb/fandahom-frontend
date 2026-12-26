import { ChevronLeft, ChevronRight } from "lucide-react";

/** Shared multi-page pagination bar supporting page-specific class names. */
function Pagination({
  page,
  totalPages,
  onPageChange,
  containerClass,
  buttonClass,
  activeClass,
}) {
  if (totalPages <= 1) return null;

  return (
    <div className={containerClass}>
      <button
        type="button"
        className={buttonClass}
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        aria-label="Previous page"
      >
        <ChevronLeft size={16} />
      </button>

      {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          className={`${buttonClass} ${n === page ? activeClass : ""}`}
          onClick={() => onPageChange(n)}
        >
          {n}
        </button>
      ))}

      <button
        type="button"
        className={buttonClass}
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages}
        aria-label="Next page"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
}

export default Pagination;
