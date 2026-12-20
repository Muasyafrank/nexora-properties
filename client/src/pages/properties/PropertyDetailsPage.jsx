import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";

import {
  ArrowLeft,
  MapPin,
  BedDouble,
  Bath,
  Maximize,
  CheckCircle,
  Send,
} from "lucide-react";

import {
  getPropertyBySlug,
  submitPropertyEnquiry,
} from "../../services/propertyService";
import "./PropertyDetailsPage.css";

function formatPropertyPrice(property) {
  const formatted = new Intl.NumberFormat("en-KE", {
    maximumFractionDigits: 0,
  }).format(property.price);

  const price = `${property.currency || "KES"} ${formatted}`;

  return property.listingType === "Lease" ? `${price} / month` : price;
}

function getPrimaryImage(property) {
  return (
    property.images?.find((image) => image.isPrimary)?.url ||
    property.images?.[0]?.url ||
    "/placeholder-property.jpg"
  );
}

function PropertyDetailsPage() {
  const { slug } = useParams();

  const {
    data: response,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["property", slug],
    queryFn: () => getPropertyBySlug(slug),
    enabled: Boolean(slug),
  });

  const property = response?.data;

  const enquiryMutation = useMutation({
    mutationFn: submitPropertyEnquiry,

    onSuccess: () => {
      setSubmitted(true);

      setFormData({
        name: "",
        email: "",
        phone: "",
        enquiryType: "Buying",
        message: "",
      });
    },
  });

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    enquiryType: "Buying",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // const handleSubmit = (event) => {
  //   event.preventDefault()

  //   // Temporary frontend submission.
  //   // Backend enquiry persistence will be implemented separately.
  //   console.log('Property enquiry:', {
  //     property: property.title,
  //     propertySlug: property.slug,
  //     ...formData,
  //   })

  //   setSubmitted(true)

  //   setFormData({
  //     name: '',
  //     email: '',
  //     phone: '',
  //     enquiryType: 'Buying',
  //     message: '',
  //   })
  // }

  const handleSubmit = (event) => {
    event.preventDefault();

    enquiryMutation.mutate({
      propertySlug: property.slug,
      ...formData,
    });
  };

  // LOADING STATE
  if (isLoading) {
    return (
      <div className="property-not-found">
        <h1>Loading property...</h1>
        <p>Please wait while we retrieve the property details.</p>
      </div>
    );
  }

  // ERROR OR NOT FOUND STATE
  if (isError || !property) {
    return (
      <div className="property-not-found">
        <h1>Property not found</h1>

        <p>
          {error?.message ||
            "This property may have been removed or is no longer available."}
        </p>

        <Link to="/properties">Explore properties</Link>
      </div>
    );
  }

  const specifications = [
    { label: "Bedrooms", value: property.bedrooms, icon: BedDouble },
    { label: "Bathrooms", value: property.bathrooms, icon: Bath },
    {
      label: "Area",
      value: property.area
        ? `${property.area.toLocaleString()} ${property.areaUnit || "sqm"}`
        : null,
      icon: Maximize,
    },
  ].filter((item) => item.value !== null && item.value !== undefined);

  return (
    <div className="property-details-page">
      {/* TOP BAR */}
      <div className="details-topbar">
        <Link to="/properties">
          <ArrowLeft size={17} />
          Back to properties
        </Link>

        <span>NEXORA PROPERTY COLLECTION</span>
      </div>

      {/* PROPERTY IMAGE */}
      <div className="details-image">
        <img src={getPrimaryImage(property)} alt={property.title} />

        <span>{property.category}</span>
      </div>

      {/* PROPERTY INFORMATION */}
      <div className="details-layout">
        <main className="details-main">
          <span className="details-type">{property.propertyType}</span>

          <h1>{property.title}</h1>

          <p className="details-location">
            <MapPin size={17} />
            {property.location}
          </p>

          {/* SPECIFICATIONS */}
          <div className="details-specifications">
            {specifications.map(({ label, value, icon: Icon }) => (
              <div className="specification" key={label}>
                <Icon size={21} />

                <div>
                  <strong>{value}</strong>
                  <span>{label}</span>
                </div>
              </div>
            ))}
          </div>

          {/* DESCRIPTION */}
          <section className="details-description">
            <h2>About this property</h2>
            <p>{property.description}</p>
          </section>

          {/* HIGHLIGHTS */}
          <section className="details-description">
            <h2>Property highlights</h2>

            <div className="property-highlights">
              <p>
                <CheckCircle size={17} />
                {property.category} property
              </p>

              <p>
                <CheckCircle size={17} />
                Located in {property.location}
              </p>

              <p>
                <CheckCircle size={17} />
                {property.propertyType}
              </p>

              {property.area && (
                <p>
                  <CheckCircle size={17} />
                  {property.area.toLocaleString()} {property.areaUnit || "sqm"}
                </p>
              )}

              {property.features?.map((feature) => (
                <p key={feature}>
                  <CheckCircle size={17} />
                  {feature}
                </p>
              ))}
            </div>
          </section>
        </main>

        {/* PRICE SIDEBAR */}
        <aside className="details-sidebar">
          <span className="sidebar-label">PROPERTY PRICE</span>

          <h2>{formatPropertyPrice(property)}</h2>

          <span className="listing-purpose">
            Available for {property.listingType.toLowerCase()}
          </span>

          <a className="enquiry-button" href="#property-enquiry">
            Enquire About Property
          </a>

          <a
            className="visit-button"
            href="#property-enquiry"
            onClick={() => {
              setFormData((previous) => ({
                ...previous,
                enquiryType: "Site Visit",
              }));
            }}
          >
            Request a Site Visit
          </a>

          <div className="sidebar-note">
            <p>Interested in this property?</p>

            <span>
              Our property consultants are available to help you arrange a
              viewing and answer your questions.
            </span>
          </div>
        </aside>
      </div>

      {/* PROPERTY ENQUIRY FORM */}
      <section className="property-enquiry-section" id="property-enquiry">
        <div className="enquiry-heading">
          <span>LET'S START A CONVERSATION</span>

          <h2>Interested in this property?</h2>

          <p>
            Share your details and one of our property consultants will get in
            touch with you.
          </p>
        </div>

        <div className="enquiry-card">
          {submitted ? (
            <div className="enquiry-success">
              <CheckCircle size={50} />

              <h3>Thank you for your enquiry!</h3>

              <p>
                Your enquiry has been successfully received. One of our property
                consultants will get in touch with you shortly.
              </p>
              {enquiryMutation.isError && (
                <p className="enquiry-error" role="alert">
                  {enquiryMutation.error?.message ||
                    "Unable to submit your enquiry. Please try again."}
                </p>
              )}
              <button
                type="submit"
                className="enquiry-submit"
                disabled={enquiryMutation.isPending}
              >
                {enquiryMutation.isPending ? "Sending..." : "Send Enquiry"}
                <Send size={17} />
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="enquiry-property-info">
                <span>PROPERTY OF INTEREST</span>
                <strong>{property.title}</strong>
                <small>{property.location}</small>
              </div>

              <div className="enquiry-form-grid">
                <label>
                  Full Name *
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    minLength={2}
                    autoComplete="name"
                  />
                </label>

                <label>
                  Email Address *
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    autoComplete="email"
                  />
                </label>

                <label>
                  Phone Number *
                  <input
                    type="tel"
                    name="phone"
                    placeholder="+254 7XX XXX XXX"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    autoComplete="tel"
                  />
                </label>

                <label>
                  Enquiry Type *
                  <select
                    name="enquiryType"
                    value={formData.enquiryType}
                    onChange={handleChange}
                    required
                  >
                    <option value="Buying">Buying</option>
                    <option value="Renting">Renting</option>
                    <option value="Leasing">Leasing</option>
                    <option value="Investment">Investment</option>
                    <option value="Site Visit">Site Visit</option>
                  </select>
                </label>

                <label className="enquiry-message">
                  Your Message *
                  <textarea
                    name="message"
                    placeholder="Tell us more about your requirements..."
                    rows="5"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    minLength={10}
                  />
                </label>
              </div>

              <button type="submit" className="enquiry-submit">
                Send Enquiry
                <Send size={17} />
              </button>

              <p className="enquiry-privacy">
                Your contact information will only be used to respond to your
                enquiry.
              </p>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

export default PropertyDetailsPage;
