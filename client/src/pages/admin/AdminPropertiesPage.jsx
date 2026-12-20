import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Search,
  MapPin,
  BedDouble,
  Bath,
  Pencil,
  Trash2,
  Eye,
  LoaderCircle,
  Building2,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import {
  getAdminProperties,
  deleteProperty,
} from "../../services/admin/propertyService";

import "./AdminPropertiesPage.css";

function AdminPropertiesPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["admin-properties", search, category, status],
    queryFn: () =>
      getAdminProperties({
        search,
        category,
        status,
        page: 1,
        limit: 50,
      }),
  });

  const properties = data?.data || [];

  const deleteMutation = useMutation({
    mutationFn: deleteProperty,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["admin-properties"],
      });
      window.alert("Property deleted successfully.");
    },
    onError: (error) => {
      window.alert(error.message);
    },
  });

  const handleDelete = (property) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${property.title}"?`,
    );

    if (confirmed) {
      deleteMutation.mutate(property._id);
    }
  };

  const formatPrice = (property) => {
    const price = new Intl.NumberFormat("en-KE", {
      maximumFractionDigits: 0,
    }).format(property.price);

    return `${property.currency || "KES"} ${price}`;
  };

  return (
    <section className="admin-properties">
      <div className="admin-page-heading">
        <div>
          <span>PROPERTY PORTFOLIO</span>
          <h1>Properties</h1>
          <p>Manage your NEXORA property listings.</p>
        </div>

        <button
          className="admin-add-property"
          onClick={() => navigate("/admin/properties/new")}
        >
          <Plus size={19} />
          Add New Property
        </button>
      </div>

      <div className="admin-property-summary">
        <div>
          <Building2 size={22} />
          <span>Total Properties</span>
          <strong>{data?.pagination?.total ?? 0}</strong>
        </div>
      </div>

      <div className="admin-property-toolbar">
        <div className="admin-property-search">
          <Search size={19} />
          <input
            type="search"
            placeholder="Search properties or locations..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        >
          <option value="All">All Categories</option>
          <option value="Residential">Residential</option>
          <option value="Commercial">Commercial</option>
          <option value="Land">Land</option>
          <option value="Industrial">Industrial</option>
        </select>

        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Available">Available</option>
          <option value="Under Offer">Under Offer</option>
          <option value="Sold">Sold</option>
          <option value="Rented">Rented</option>
        </select>
      </div>

      {isLoading ? (
        <div className="admin-properties-message">
          <LoaderCircle className="admin-properties-spinner" size={25} />
          <p>Loading property portfolio...</p>
        </div>
      ) : isError ? (
        <div className="admin-properties-message error">
          <p>{error.message}</p>
        </div>
      ) : properties.length === 0 ? (
        <div className="admin-properties-message">
          <Building2 size={32} />
          <h3>No properties found</h3>
          <p>Try changing your search or filters.</p>
        </div>
      ) : (
        <div className="admin-property-table-wrapper">
          <table className="admin-property-table">
            <thead>
              <tr>
                <th>PROPERTY</th>
                <th>CATEGORY</th>
                <th>PRICE</th>
                <th>STATUS</th>
                <th>VISIBILITY</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {properties.map((property) => {
                const primaryImage =
                  property.images?.find((image) => image.isPrimary) ||
                  property.images?.[0];

                return (
                  <tr key={property._id}>
                    <td>
                      <div className="admin-property-name">
                        <img
                          src={primaryImage?.url || "/placeholder-property.jpg"}
                          alt={property.title}
                        />

                        <div>
                          <strong>{property.title}</strong>
                          <span>
                            <MapPin size={13} />
                            {property.location}, {property.county}
                          </span>
                          <small>
                            {property.bedrooms ?? "—"} beds ·{" "}
                            {property.bathrooms ?? "—"} baths
                          </small>
                        </div>
                      </div>
                    </td>

                    <td>{property.category}</td>

                    <td>
                      <strong>{formatPrice(property)}</strong>
                      <small>{property.listingType}</small>
                    </td>

                    <td>
                      <span
                        className={`admin-status-badge ${property.status
                          .toLowerCase()
                          .replace(" ", "-")}`}
                      >
                        {property.status}
                      </span>
                    </td>

                    <td>
                      <div className="admin-visibility">
                        <span
                          className={
                            property.published ? "published" : "unpublished"
                          }
                        >
                          {property.published ? "Published" : "Draft"}
                        </span>

                        {property.featured && <small>Featured</small>}
                      </div>
                    </td>

                    <td>
                      <div className="admin-property-actions">
                        <button
                          type="button"
                          title="View property"
                          onClick={() =>
                            window.open(
                              `/properties/${property.slug}`,
                              "_blank",
                            )
                          }
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          type="button"
                          title="Edit property"
                          onClick={() =>
                            navigate(`/admin/properties/${property._id}/edit`)
                          }
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          title="Delete property"
                          disabled={deleteMutation.isPending}
                          onClick={() => handleDelete(property)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default AdminPropertiesPage;
