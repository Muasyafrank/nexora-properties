import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { MapPin, ArrowUpRight, Search } from 'lucide-react'

import { getProperties } from '../../services/propertyService'
import './PropertiesPage.css'

const categories = ['All', 'Residential', 'Commercial', 'Land', 'Industrial']
const purposes = ['All', 'Sale', 'Rent', 'Lease']

function formatPropertyPrice(property) {
  const formatted = new Intl.NumberFormat('en-KE', {
    maximumFractionDigits: 0,
  }).format(property.price)

  const price = `${property.currency || 'KES'} ${formatted}`

  return property.listingType === 'Lease'
    ? `${price} / month`
    : price
}

function getPrimaryImage(property) {
  return (
    property.images?.find((image) => image.isPrimary)?.url ||
    property.images?.[0]?.url ||
    '/placeholder-property.jpg'
  )
}

function PropertiesPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const [category, setCategory] = useState(
    searchParams.get('category') || 'All'
  )

  const [purpose, setPurpose] = useState(
    searchParams.get('purpose') || 'All'
  )

  const [search, setSearch] = useState(
    searchParams.get('location') || ''
  )

  // Debounce location searches to avoid requesting the API
  // on every individual keystroke.
  const [debouncedSearch, setDebouncedSearch] = useState(search)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
    }, 400)

    return () => clearTimeout(timer)
  }, [search])

  // Synchronize filters with browser navigation.
  useEffect(() => {
    setCategory(searchParams.get('category') || 'All')
    setPurpose(searchParams.get('purpose') || 'All')
    setSearch(searchParams.get('location') || '')
  }, [searchParams])

  // Update URL whenever a filter changes.
  const updateFilters = (newCategory, newPurpose, newSearch) => {
    const params = {}

    if (newCategory !== 'All') {
      params.category = newCategory
    }

    if (newPurpose !== 'All') {
      params.purpose = newPurpose
    }

    if (newSearch.trim()) {
      params.location = newSearch.trim()
    }

    setSearchParams(params)
  }

  const handleCategoryChange = (value) => {
    setCategory(value)
    updateFilters(value, purpose, search)
  }

  const handlePurposeChange = (value) => {
    setPurpose(value)
    updateFilters(category, value, search)
  }

  const handleSearchChange = (value) => {
    setSearch(value)
    updateFilters(category, purpose, value)
  }

  const clearFilters = () => {
    setCategory('All')
    setPurpose('All')
    setSearch('')
    setDebouncedSearch('')
    setSearchParams({})
  }

  // Retrieve properties from the backend.
  const {
    data: response,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: [
      'properties',
      category,
      purpose,
      debouncedSearch,
    ],
    queryFn: () =>
      getProperties({
        category,
        listingType: purpose,
        location: debouncedSearch.trim(),
        limit: 12,
      }),
  })

  const properties = response?.data || []
  const totalProperties =
    response?.count ?? response?.pagination?.total ?? properties.length

  return (
    <div className="properties-page">

      {/* HERO */}
      <section className="properties-hero">
        <span className="eyebrow">THE NEXORA COLLECTION</span>

        <h1>Discover exceptional properties.</h1>

        <p>
          Explore a carefully curated collection of residential,
          commercial, land and industrial opportunities.
        </p>
      </section>

      {/* PROPERTY CATALOGUE */}
      <section className="catalogue-section">

        <div className="catalogue-heading">
          <div>
            <span className="catalogue-label">OUR PORTFOLIO</span>
            <h2>Explore properties</h2>
          </div>

          <span className="results-count">
            {isLoading
              ? 'Loading properties...'
              : `${totalProperties} properties found`}
          </span>
        </div>

        {/* FILTERS */}
        <div className="catalogue-filters">

          <div className="filter-search">
            <Search size={18} />

            <input
              type="search"
              placeholder="Search by property or location..."
              value={search}
              onChange={(event) =>
                handleSearchChange(event.target.value)
              }
            />
          </div>

          <select
            value={category}
            onChange={(event) =>
              handleCategoryChange(event.target.value)
            }
            aria-label="Filter by property category"
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item} Properties
              </option>
            ))}
          </select>

          <select
            value={purpose}
            onChange={(event) =>
              handlePurposeChange(event.target.value)
            }
            aria-label="Filter by listing purpose"
          >
            {purposes.map((item) => (
              <option key={item} value={item}>
                {item === 'All' ? 'All purposes' : `For ${item}`}
              </option>
            ))}
          </select>

          {(category !== 'All' || purpose !== 'All' || search) && (
            <button
              type="button"
              className="clear-filters"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          )}

        </div>

        {/* LOADING STATE */}
        {isLoading && (
          <div className="empty-properties">
            <h3>Discovering exceptional properties...</h3>
            <p>Please wait while we retrieve our collection.</p>
          </div>
        )}

        {/* ERROR STATE */}
        {isError && (
          <div className="empty-properties">
            <h3>Unable to load properties</h3>
            <p>
              {error.message || 'Something went wrong. Please try again.'}
            </p>
          </div>
        )}

        {/* PROPERTY RESULTS */}
        {!isLoading && !isError && properties.length > 0 && (

          <div className="catalogue-grid">

            {properties.map((property) => (

              <article className="catalogue-card" key={property.slug}>

                <Link
                  to={`/properties/${property.slug}`}
                  className="catalogue-image"
                >
                  <img
                    src={getPrimaryImage(property)}
                    alt={property.title}
                    loading="lazy"
                  />

                  {property.featured && (
                    <span className="catalogue-badge">
                      FEATURED
                    </span>
                  )}
                </Link>

                <div className="catalogue-card-content">

                  <span className="catalogue-type">
                    {property.propertyType}
                  </span>

                  <h3>
                    <Link to={`/properties/${property.slug}`}>
                      {property.title}
                    </Link>
                  </h3>

                  <p className="catalogue-location">
                    <MapPin size={15} />
                    {property.location}
                  </p>

                  <div className="catalogue-card-footer">

                    <div>
                      <span>{property.listingType}</span>

                      <strong>
                        {formatPropertyPrice(property)}
                      </strong>
                    </div>

                    <Link
                      to={`/properties/${property.slug}`}
                      className="catalogue-arrow"
                      aria-label={`View ${property.title}`}
                    >
                      <ArrowUpRight size={20} />
                    </Link>

                  </div>
                </div>
              </article>

            ))}

          </div>

        )}

        {/* EMPTY STATE */}
        {!isLoading && !isError && properties.length === 0 && (

          <div className="empty-properties">
            <h3>No properties found</h3>

            <p>
              We couldn't find properties matching your search.
              Try changing your search or selected filters.
            </p>

            <button onClick={clearFilters}>
              Clear filters
            </button>
          </div>

        )}

      </section>
    </div>
  )
}

export default PropertiesPage