import { Link } from "react-router-dom";
import Logo from "../../components/common/Logo";

function SplitAuthLayout({ title, heroImage, children }) {
  return (
    <div className="split-auth">
      <div className="split-auth__form-side">
        <div className="split-auth__form-wrapper">
          <Link to="/" className="split-auth__logo" aria-label="Fandahom home">
            <Logo size={38} />
          </Link>

          <h1 className="split-auth__title">{title}</h1>

          {children}
        </div>
      </div>

      <div className="split-auth__image-side">
        <img src={heroImage} alt="" className="split-auth__bg-img" aria-hidden="true" />
      </div>
    </div>
  );
}

export default SplitAuthLayout;
