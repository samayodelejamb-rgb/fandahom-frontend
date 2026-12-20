import { Link } from "react-router-dom";

function NotFoundPage() {
  return (
    <div className="fh-notfound">
      <h1 className="fh-notfound__title">404</h1>
      <p className="fh-notfound__text">Sorry, the page you&apos;re looking for doesn&apos;t exist.</p>
      <Link to="/" className="fh-btn fh-btn--primary">
        Back to Home
      </Link>
    </div>
  );
}

export default NotFoundPage;
