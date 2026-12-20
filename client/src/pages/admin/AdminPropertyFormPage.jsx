import { useState, useEffect } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useNavigate, Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Save,
  ImagePlus,
  Plus,
  X,
  LoaderCircle,
} from "lucide-react";

import {
  createProperty,
  getAdminPropertyById,
  updateProperty,
} from "../../services/admin/propertyService";
import "./AdminPropertyFormPage.css";

const initialForm = {
  title: "",
  description: "",
  category: "Residential",
  propertyType: "",
  listingType: "Sale",
  price: "",
  currency: "KES",
  location: "",
  county: "",
  bedrooms: "",
  bathrooms: "",
  area: "",
  areaUnit: "sqm",
  status: "Available",
  featured: false,
  published: false,
};

function AdminPropertyFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const {
    data: propertyResponse,
    isLoading: isPropertyLoading,
    isError: isPropertyError,
  } = useQuery({
    queryKey: ["admin-property", id],
    queryFn: () => getAdminPropertyById(id),
    enabled: isEditing,
    retry: false,
  });

  const existingProperty = propertyResponse?.data;
  const queryClient = useQueryClient();

  const [form, setForm] = useState(initialForm);
  const [imageUrls, setImageUrls] = useState([""]);
  const [features, setFeatures] = useState([""]);
  const [errorMessage, setErrorMessage] = useState("");

  const saveMutation = useMutation({
    mutationFn: (propertyData) =>
      isEditing
        ? updateProperty(id, propertyData)
        : createProperty(propertyData),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-properties"] });
      queryClient.invalidateQueries({ queryKey: ["admin-property", id] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });

      navigate("/admin/properties");
    },

    onError: (error) => {
      setErrorMessage(
        error.message ||
          `Unable to ${isEditing ? "update" : "create"} property.`,
      );
    },
  });

  useEffect(() => {
    if (!existingProperty) return;

    setForm({
      title: existingProperty.title || "",
      description: existingProperty.description || "",
      category: existingProperty.category || "Residential",
      propertyType: existingProperty.propertyType || "",
      listingType: existingProperty.listingType || "Sale",
      price: existingProperty.price ?? "",
      currency: existingProperty.currency || "KES",
      location: existingProperty.location || "",
      county: existingProperty.county || "",
      bedrooms: existingProperty.bedrooms ?? "",
      bathrooms: existingProperty.bathrooms ?? "",
      area: existingProperty.area ?? "",
      areaUnit: existingProperty.areaUnit || "sqm",
      status: existingProperty.status || "Available",
      featured: existingProperty.featured || false,
      published: existingProperty.published || false,
    });

    setImageUrls(
      existingProperty.images?.length
        ? existingProperty.images.map((image) => image.url)
        : [""],
    );

    setFeatures(
      existingProperty.features?.length ? existingProperty.features : [""],
    );
  }, [existingProperty]);
  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const updateListItem = (setter, index, value) => {
    setter((previous) =>
      previous.map((item, itemIndex) => (itemIndex === index ? value : item)),
    );
  };

  const addListItem = (setter) => {
    setter((previous) => [...previous, ""]);
  };

  const removeListItem = (setter, index) => {
    setter((previous) =>
      previous.filter((_, itemIndex) => itemIndex !== index),
    );
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setErrorMessage("");

    const images = imageUrls
      .map((url) => url.trim())
      .filter(Boolean)
      .map((url, index) => ({
        url,
        isPrimary: index === 0,
      }));

    const cleanedFeatures = features
      .flatMap((feature) => feature.split(","))
      .map((feature) => feature.trim())
      .filter(Boolean);

    const propertyData = {
      ...form,
      price: Number(form.price),
      bedrooms: form.bedrooms === "" ? null : Number(form.bedrooms),
      bathrooms: form.bathrooms === "" ? null : Number(form.bathrooms),
      area: form.area === "" ? null : Number(form.area),
      images,
      features: [...new Set(cleanedFeatures)],
    };

    // createMutation.mutate(propertyData);
    saveMutation.mutate(propertyData);
  };

  if (isEditing && isPropertyLoading) {
    return (
      <div className="admin-properties-message">
        <LoaderCircle className="admin-properties-spinner" size={25} />
        <p>Loading property details...</p>
      </div>
    );
  }

  if (isEditing && (isPropertyError || !existingProperty)) {
    return (
      <div className="admin-properties-message error">
        <p>
          Unable to load this property. It may have been deleted or the ID is
          invalid.
        </p>

        <Link to="/admin/properties">Back to Properties</Link>
      </div>
    );
  }

  return (
    <section className="admin-property-form-page">
      <div className="admin-form-heading">
        <div>
          <Link to="/admin/properties" className="admin-form-back">
            <ArrowLeft size={17} />
            Back to Properties
          </Link>

          <span>PROPERTY PORTFOLIO</span>
          {/* <h1>Add New Property</h1>
          <p>Create a new listing for the NEXORA property portfolio.</p> */}
          <h1>{isEditing ? "Edit Property" : "Add New Property"}</h1>
          <p>
            {isEditing
              ? "Update the details of this NEXORA property listing."
              : "Create a new listing for the NEXORA property portfolio."}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="admin-property-form">
        {errorMessage && (
          <div className="admin-form-error" role="alert">
            {errorMessage}
          </div>
        )}

        {/* BASIC INFORMATION */}
        <div className="admin-form-section">
          <div className="admin-form-section-heading">
            <span>01</span>
            <div>
              <h2>Basic Information</h2>
              <p>Introduce the property to potential clients.</p>
            </div>
          </div>

          <div className="admin-form-grid">
            <label className="admin-form-field full-width">
              Property Title *
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. The Grand Residence"
                maxLength={150}
                required
              />
            </label>

            <label className="admin-form-field full-width">
              Property Description *
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe the property, its design, surroundings and unique features..."
                rows={6}
                required
              />
            </label>

            <label className="admin-form-field">
              Category *
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                required
              >
                <option value="Residential">Residential</option>
                <option value="Commercial">Commercial</option>
                <option value="Land">Land</option>
                <option value="Industrial">Industrial</option>
              </select>
            </label>

            <label className="admin-form-field">
              Property Type *
              <input
                name="propertyType"
                value={form.propertyType}
                onChange={handleChange}
                placeholder="e.g. Luxury Villa, Apartment, Office"
                required
              />
            </label>
          </div>
        </div>

        {/* LISTING AND PRICING */}
        <div className="admin-form-section">
          <div className="admin-form-section-heading">
            <span>02</span>
            <div>
              <h2>Listing & Pricing</h2>
              <p>Set the commercial details of this listing.</p>
            </div>
          </div>

          <div className="admin-form-grid">
            <label className="admin-form-field">
              Listing Type *
              <select
                name="listingType"
                value={form.listingType}
                onChange={handleChange}
              >
                <option value="Sale">For Sale</option>
                <option value="Rent">For Rent</option>
                <option value="Lease">For Lease</option>
              </select>
            </label>

            <label className="admin-form-field">
              Price *
              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                placeholder="Enter property price"
                min="0"
                step="0.01"
                required
              />
            </label>

            <label className="admin-form-field">
              Currency
              <select
                name="currency"
                value={form.currency}
                onChange={handleChange}
              >
                <option value="KES">KES — Kenyan Shilling</option>
                <option value="USD">USD — US Dollar</option>
                <option value="EUR">EUR — Euro</option>
                <option value="GBP">GBP — British Pound</option>
              </select>
            </label>

            <label className="admin-form-field">
              Listing Status
              <select name="status" value={form.status} onChange={handleChange}>
                <option value="Available">Available</option>
                <option value="Under Offer">Under Offer</option>
                <option value="Sold">Sold</option>
                <option value="Rented">Rented</option>
              </select>
            </label>
          </div>
        </div>

        {/* LOCATION */}
        <div className="admin-form-section">
          <div className="admin-form-section-heading">
            <span>03</span>
            <div>
              <h2>Property Location</h2>
              <p>Specify where the property is situated.</p>
            </div>
          </div>

          <div className="admin-form-grid">
            <label className="admin-form-field">
              Location *
              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="e.g. Karen, Nairobi"
                required
              />
            </label>

            <label className="admin-form-field">
              County *
              <input
                name="county"
                value={form.county}
                onChange={handleChange}
                placeholder="e.g. Nairobi"
                required
              />
            </label>
          </div>
        </div>

        {/* SPECIFICATIONS */}
        <div className="admin-form-section">
          <div className="admin-form-section-heading">
            <span>04</span>
            <div>
              <h2>Property Specifications</h2>
              <p>Provide the property's size and accommodation details.</p>
            </div>
          </div>

          <div className="admin-form-grid">
            <label className="admin-form-field">
              Bedrooms
              <input
                type="number"
                name="bedrooms"
                value={form.bedrooms}
                onChange={handleChange}
                min="0"
                placeholder="e.g. 4"
              />
            </label>

            <label className="admin-form-field">
              Bathrooms
              <input
                type="number"
                name="bathrooms"
                value={form.bathrooms}
                onChange={handleChange}
                min="0"
                placeholder="e.g. 3"
              />
            </label>

            <label className="admin-form-field">
              Property Area
              <input
                type="number"
                name="area"
                value={form.area}
                onChange={handleChange}
                min="0"
                step="0.01"
                placeholder="e.g. 450"
              />
            </label>

            <label className="admin-form-field">
              Area Unit
              <select
                name="areaUnit"
                value={form.areaUnit}
                onChange={handleChange}
              >
                <option value="sqm">Square Metres (sqm)</option>
                <option value="acres">Acres</option>
                <option value="hectares">Hectares</option>
              </select>
            </label>
          </div>
        </div>

        {/* IMAGES */}
        <div className="admin-form-section">
          <div className="admin-form-section-heading">
            <span>05</span>
            <div>
              <h2>Property Images</h2>
              <p>
                Add image URLs. The first valid URL becomes the primary image.
              </p>
            </div>
          </div>

          <div className="admin-form-dynamic-list">
            {imageUrls.map((url, index) => (
              <div className="admin-form-dynamic-row" key={index}>
                <ImagePlus size={19} />

                <input
                  type="url"
                  value={url}
                  onChange={(event) =>
                    updateListItem(setImageUrls, index, event.target.value)
                  }
                  placeholder="https://example.com/property-image.jpg"
                />

                {index === 0 && (
                  <span className="admin-primary-image">Primary</span>
                )}

                {imageUrls.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeListItem(setImageUrls, index)}
                    aria-label="Remove image"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
            ))}

            <button
              type="button"
              className="admin-add-list-item"
              onClick={() => addListItem(setImageUrls)}
            >
              <Plus size={16} />
              Add Another Image
            </button>
          </div>
        </div>

        {/* FEATURES */}
        <div className="admin-form-section">
          <div className="admin-form-section-heading">
            <span>06</span>
            <div>
              <h2>Property Features</h2>
              <p>
                Highlight amenities and features that make this property
                special.
              </p>
            </div>
          </div>

          <div className="admin-form-dynamic-list">
            {features.map((feature, index) => (
              <div className="admin-form-dynamic-row" key={index}>
                <input
                  value={feature}
                  onChange={(event) =>
                    updateListItem(setFeatures, index, event.target.value)
                  }
                  placeholder="e.g. Swimming pool, Secure parking"
                />

                {features.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeListItem(setFeatures, index)}
                    aria-label="Remove feature"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
            ))}

            <button
              type="button"
              className="admin-add-list-item"
              onClick={() => addListItem(setFeatures)}
            >
              <Plus size={16} />
              Add Another Feature
            </button>
          </div>
        </div>

        {/* PUBLISHING */}
        <div className="admin-form-section">
          <div className="admin-form-section-heading">
            <span>07</span>
            <div>
              <h2>Publishing Settings</h2>
              <p>Control how this property appears on the public website.</p>
            </div>
          </div>

          <div className="admin-form-switches">
            <label>
              <span>
                <strong>Featured Property</strong>
                <small>Highlight this property in featured listings.</small>
              </span>

              <input
                type="checkbox"
                name="featured"
                checked={form.featured}
                onChange={handleChange}
              />
            </label>

            <label>
              <span>
                <strong>Publish Property</strong>
                <small>Make this listing visible on the public website.</small>
              </span>

              <input
                type="checkbox"
                name="published"
                checked={form.published}
                onChange={handleChange}
              />
            </label>
          </div>
        </div>

        {/* FORM ACTIONS */}
        <div className="admin-form-actions">
          <button
            type="button"
            className="admin-form-cancel"
            onClick={() => navigate("/admin/properties")}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="admin-form-submit"
            disabled={saveMutation.isPending}
          >
            {saveMutation.isPending ? (
              <>
                <LoaderCircle size={18} className="admin-form-spinner" />
                {isEditing ? "Updating Property..." : "Saving Property..."}
              </>
            ) : (
              <>
                <Save size={18} />
                {isEditing ? "Update Property" : "Save Property"}
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}

export default AdminPropertyFormPage;
