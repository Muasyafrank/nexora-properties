import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Menu,
  Search,
  MapPin,
  Building2,
  Home,
  Trees,
  Warehouse,
  X,
} from "lucide-react";

import { useQuery } from "@tanstack/react-query"
import { getFeaturedProperties } from "./services/propertyService";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import PropertiesPage from "./pages/properties/PropertiesPage";
import PropertyDetailsPage from "./pages/properties/PropertyDetailsPage";
import AdminLoginPage from "./pages/admin/AdminLoginPage";
import AdminProtectedRoute from "./components/admin/AdminProtectedRoute";
import AdminLayout from "./components/admin/AdminLayout";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AdminPropertiesPage from "./pages/admin/AdminPropertiesPage";
import AdminEnquiriesPage from "./pages/admin/AdminEnquiriesPage";
// import AdminPropertiesPage from './pages/admin/AdminPropertiesPage'
import AdminPropertyFormPage from "./pages/admin/AdminPropertyFormPage";
import "./App.css";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
// const properties = [
//   {
//     name: "The Grand Residence",
//     location: "Karen, Nairobi",
//     type: "Luxury Villa",
//     price: "KES 85,000,000",
//     image:
//       "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=85",
//   },
//   {
//     name: "Azure Heights",
//     location: "Westlands, Nairobi",
//     type: "Luxury Apartment",
//     price: "KES 32,500,000",
//     image:
//       "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=85",
//   },
//   {
//     name: "The Modern Sanctuary",
//     location: "Runda, Nairobi",
//     type: "Contemporary Home",
//     price: "KES 65,000,000",
//     image:
//       "https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=1000&q=85",
//   },
// ];

const categories = [
  {
    name: "Residential",
    description: "Exceptional homes and residences",
    icon: Home,
  },
  {
    name: "Commercial",
    description: "Spaces designed for business",
    icon: Building2,
  },
  {
    name: "Land",
    description: "Prime land and development opportunities",
    icon: Trees,
  },
  {
    name: "Industrial",
    description: "Strategic industrial properties",
    icon: Warehouse,
  },
];

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      {/* Brand */}
      <a href="/home" className="brand" onClick={closeMenu}>
        <span className="brand-name">NEXORA</span>
        <span className="brand-subtitle">PROPERTIES</span>
      </a>

      {/* Desktop Navigation */}
      <nav className="desktop-nav">
        <a href="/home">Home</a>
        <a href="/properties">Properties</a>
        <a href="#categories">Categories</a>
        <a href="#about">About</a>
        <a href="#contact">Contact</a>
      </nav>

      {/* Desktop CTA */}
      <a href="#contact" className="nav-cta">
        Enquire Now <ArrowUpRight size={16} />
      </a>

      {/* Mobile Menu Button */}
      <button
        className="mobile-menu"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={menuOpen}
        aria-controls="mobile-navigation"
      >
        {menuOpen ? <X size={25} /> : <Menu size={25} />}
      </button>

      {/* Mobile Navigation */}
      <nav
        id="mobile-navigation"
        className={`mobile-nav ${menuOpen ? "active" : ""}`}
      >
        <a href="#home" onClick={closeMenu}>
          Home
        </a>
        <a href="/properties" onClick={closeMenu}>
          Properties
        </a>
        <a href="#categories" onClick={closeMenu}>
          Categories
        </a>
        <a href="#about" onClick={closeMenu}>
          About
        </a>
        <a href="#contact" onClick={closeMenu}>
          Contact
        </a>

        <a href="#contact" className="mobile-nav-cta" onClick={closeMenu}>
          Enquire Now <ArrowUpRight size={16} />
        </a>
      </nav>
    </header>
  );
}

function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-overlay" />

      <div className="hero-content">
        <span className="eyebrow">
          <span className="gold-line" />
          DISCOVER EXCEPTIONAL REAL ESTATE
        </span>

        <h1>
          Beyond
          <br />
          Ordinary <span>Living.</span>
        </h1>

        <p>
          Discover extraordinary properties and exceptional investment
          opportunities. Experience real estate through a more refined lens.
        </p>

        <div className="hero-actions">
          <a href="#properties" className="button-primary">
            Explore Properties <ArrowUpRight size={18} />
          </a>

          <a href="#about" className="button-outline">
            Discover NEXORA
          </a>
        </div>

        <div className="hero-bottom">
          <span>01 / EXCEPTIONAL PROPERTY COLLECTION</span>
          <a href="#properties">
            SCROLL TO EXPLORE <ArrowDown size={15} />
          </a>
        </div>
      </div>
    </section>
  );
}

function PropertySearch() {
  const navigate = useNavigate();

  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [purpose, setPurpose] = useState("");

  const handleSearch = (event) => {
    event.preventDefault();

    const params = new URLSearchParams();

    if (category) params.set("category", category);
    if (location.trim()) params.set("location", location.trim());
    if (purpose) params.set("purpose", purpose);

    navigate(`/properties?${params.toString()}`);
  };

  return (
    <section className="search-section">
      <div className="search-heading">
        <span>FIND YOUR NEXT ADDRESS</span>
        <h2>Discover your ideal property.</h2>
      </div>

      <form className="search-form" onSubmit={handleSearch}>
        {/* PROPERTY TYPE */}
        <label>
          <span>PROPERTY TYPE</span>

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="">All properties</option>
            <option value="Residential">Residential</option>
            <option value="Commercial">Commercial</option>
            <option value="Land">Land</option>
            <option value="Industrial">Industrial</option>
          </select>
        </label>

        {/* LOCATION */}
        <label>
          <span>LOCATION</span>

          <div className="input-with-icon">
            <MapPin size={17} />

            <input
              type="text"
              placeholder="Enter location"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
            />
          </div>
        </label>

        {/* PROPERTY PURPOSE */}
        <label>
          <span>PROPERTY PURPOSE</span>

          <select
            value={purpose}
            onChange={(event) => setPurpose(event.target.value)}
          >
            <option value="">Buy or rent</option>
            <option value="Sale">For Sale</option>
            <option value="Rent">For Rent</option>
            <option value="Lease">For Lease</option>
          </select>
        </label>

        {/* SEARCH BUTTON */}
        <button type="submit" className="search-button">
          <Search size={19} />
          Search
        </button>
      </form>
    </section>
  );
}

function Properties() {
  const {
    data: response,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["featured-properties"],
    queryFn: getFeaturedProperties,
  });

  const properties = response?.data || [];

  const formatPropertyPrice = (property) => {
    const formatted = new Intl.NumberFormat("en-KE", {
      maximumFractionDigits: 0,
    }).format(property.price);

    const price = `${property.currency || "KES"} ${formatted}`;

    return property.listingType === "Lease" ? `${price} / month` : price;
  };

  return (
    <section className="properties-section" id="properties">
      <div className="section-heading">
        <div>
          <span className="eyebrow dark-eyebrow">THE NEXORA COLLECTION</span>

          <h2>
            Exceptional properties.
            <br />
            Extraordinary possibilities.
          </h2>
        </div>

        <a href="/properties" className="text-link">
          View all properties <ArrowUpRight size={18} />
        </a>
      </div>

      {isLoading ? (
        <div className="properties-loading">
          <p>Discovering exceptional properties...</p>
        </div>
      ) : isError ? (
        <div className="properties-error">
          <p>{error.message || "Unable to load featured properties."}</p>
        </div>
      ) : properties.length === 0 ? (
        <div className="properties-empty">
          <p>No featured properties are currently available.</p>
        </div>
      ) : (
        <div className="property-grid">
          {properties.map((property, index) => {
            const primaryImage =
              property.images?.find((image) => image.isPrimary) ||
              property.images?.[0];

            return (
              <article className="property-card" key={property.slug}>
                <div className="property-image">
                  <img
                    src={primaryImage?.url || "/placeholder-property.jpg"}
                    alt={property.title}
                  />

                  <span className="property-badge">FEATURED</span>

                  <span className="property-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <div className="property-info">
                  <span className="property-type">{property.propertyType}</span>

                  <h3>{property.title}</h3>

                  <p>
                    <MapPin size={15} />
                    {property.location}
                  </p>

                  <div className="property-footer">
                    <strong>{formatPropertyPrice(property)}</strong>

                    <a
                      href={`/properties/${property.slug}`}
                      aria-label={`View ${property.title}`}
                    >
                      <ArrowUpRight size={19} />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

function Categories() {
  return (
    <section className="categories-section" id="categories">
      <div className="categories-intro">
        <span className="eyebrow">EXPLORE OUR PORTFOLIO</span>
        <h2>Property for every ambition.</h2>
        <p>
          From distinguished residences to strategic investment opportunities,
          discover a portfolio shaped around possibility.
        </p>
      </div>

      <div className="category-grid">
        {categories.map(({ name, description, icon: Icon }) => (
          <a href="#properties" className="category-card" key={name}>
            <Icon size={29} strokeWidth={1.3} />
            <h3>{name}</h3>
            <p>{description}</p>
            <ArrowUpRight className="category-arrow" size={20} />
          </a>
        ))}
      </div>
    </section>
  );
}

function About() {
  return (
    <section className="about-section" id="about">
      <div className="about-image">
        <img
          src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85"
          alt="Elegant luxury residential interior"
        />
      </div>

      <div className="about-content">
        <span className="eyebrow dark-eyebrow">THE NEXORA DIFFERENCE</span>
        <h2>
          More than property.
          <br />A vision of better living.
        </h2>

        <p>
          At NEXORA, we believe exceptional real estate is about more than
          location and architecture. It is about finding spaces that reflect
          ambition, create opportunity and build lasting value.
        </p>

        <a href="#contact" className="button-dark">
          Discover Our Story <ArrowRight size={18} />
        </a>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section className="contact-section" id="contact">
      <span className="eyebrow">YOUR NEXT CHAPTER BEGINS HERE</span>
      <h2>
        Let's find something
        <br />
        <span>extraordinary.</span>
      </h2>
      <p>Speak with our property consultants and discover what is possible.</p>
      <a href="mailto:info@nexoraproperties.com" className="button-primary">
        Get in Touch <ArrowUpRight size={18} />
      </a>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div>
        <a href="#" className="brand footer-brand">
          <span className="brand-name">NEXORA</span>
          <span className="brand-subtitle">PROPERTIES</span>
        </a>
        <p>Beyond Ordinary Living.</p>
      </div>

      <div className="footer-socials">
        <a href="#contact" aria-label="Instagram">
          IG
        </a>
        <a href="#contact" aria-label="Facebook">
          FB
        </a>
        <a href="#contact" aria-label="LinkedIn">
          IN
        </a>
      </div>

      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} NEXORA PROPERTIES. All rights reserved.
        </span>
        <span>Designed for exceptional living.</span>
      </div>
    </footer>
  );
}

function HomePage() {
  return (
    <>
      <Hero />
      <PropertySearch />
      <Properties />
      <Categories />
      <About />
      <Contact />
    </>
  );
}

// function App() {
//   return (
//     <BrowserRouter>
//       <Navbar />

//       <Routes>
//         <Route path="/" element={<HomePage />} />

//         <Route
//           path="/properties"
//           element={<PropertiesPage />}
//         />

//         <Route
//           path="/properties/:slug"
//           element={<PropertyDetailsPage />}
//         />

//         <Route
//           path="*"
//           element={
//             <div className="property-not-found">
//               <h1>Page not found</h1>
//               <a href="/">Return Home</a>
//             </div>
//           }
//         />
//       </Routes>

//       <Footer />
//     </BrowserRouter>
//   )
// }

function AppContent() {
  const location = useLocation();

  const isAdminPage = location.pathname.startsWith("/admin");

  return (
    <>
      {!isAdminPage && <Navbar />}

      <Routes>
        <Route path="/" element={<HomePage />} />

        <Route path="/properties" element={<PropertiesPage />} />

        <Route path="/properties/:slug" element={<PropertyDetailsPage />} />

        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route element={<AdminProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            {/* <Route index element={<AdminDashboardPage />} /> */}
            <Route index element={<AdminDashboardPage />} />
            <Route path="properties" element={<AdminPropertiesPage />} />
            <Route path="properties/new" element={<AdminPropertyFormPage />} />
            <Route path="enquiries" element={<AdminEnquiriesPage />} />
            <Route path="properties/:id/edit" element={<AdminPropertyFormPage />} />
          </Route>
        </Route>
        <Route
          path="*"
          element={
            <div className="property-not-found">
              <h1>Page not found</h1>
              <a href="/">Return Home</a>
            </div>
          }
        />
      </Routes>

      {!isAdminPage && <Footer />}
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
