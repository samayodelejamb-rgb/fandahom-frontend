import { Outlet } from "react-router-dom";
import Navbar from "../components/navbar/Navbar";
import { useAuth } from "../context/useAuth";

function MainLayout() {
  const { loading } = useAuth();

  if (loading) {
    return <div className="fh-status-center">Connecting to the server&hellip;</div>;
  }

  return (
    <>
      <Navbar />
      <Outlet />
    </>
  );
}

export default MainLayout;
