import { useLocation } from "react-router-dom";
import Footer from "./Footer.jsx";

export default function PageTransition({ children }) {
  const location = useLocation();

  return (
    <div className="page-transition page-transition--slide" key={location.pathname}>
      {children}
      <Footer />
    </div>
  );
}
