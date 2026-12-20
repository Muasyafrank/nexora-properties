import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Search,
  MessageSquare,
  LoaderCircle,
  Eye,
  X,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  UserRound,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

import {
  getAdminEnquiries,
  updateEnquiryStatus,
} from '../../services/admin/enquiryService'

import './AdminEnquiriesPage.css'

function AdminEnquiriesPage() {
  const queryClient = useQueryClient()

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [enquiryType, setEnquiryType] = useState('All')
  const [page, setPage] = useState(1)
  const [selectedEnquiry, setSelectedEnquiry] = useState(null)

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['admin-enquiries', search, status, enquiryType, page],
    queryFn: () =>
      getAdminEnquiries({
        search,
        status,
        enquiryType,
        page,
        limit: 10,
      }),
  })

  const enquiries = data?.data || []
  const pagination = data?.pagination

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => updateEnquiryStatus(id, status),
    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: ['admin-enquiries'],
      })

      if (response.data) {
        setSelectedEnquiry(response.data)
      }

      window.alert('Enquiry status updated successfully.')
    },
    onError: (mutationError) => {
      window.alert(mutationError.message)
    },
  })

  const formatDate = (date) =>
    new Intl.DateTimeFormat('en-KE', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(date))

  const handleFilterChange = (setter) => (event) => {
    setter(event.target.value)
    setPage(1)
  }

  return (
    <section className="admin-enquiries">
      <div className="admin-page-heading">
        <div>
          <span>CLIENT COMMUNICATION</span>
          <h1>Enquiries</h1>
          <p>Manage client enquiries and property interests.</p>
        </div>
      </div>

      <div className="admin-enquiry-summary">
        <div>
          <MessageSquare size={23} />
          <span>Total Enquiries</span>
          <strong>{pagination?.total ?? 0}</strong>
        </div>
        <div>
          <span>New Enquiries</span>
          <strong>
            {status === 'New' ? pagination?.total ?? 0 : '—'}
          </strong>
        </div>
      </div>

      <div className="admin-enquiry-toolbar">
        <div className="admin-enquiry-search">
          <Search size={19} />
          <input
            type="search"
            placeholder="Search name, email, phone or property..."
            value={search}
            onChange={handleFilterChange(setSearch)}
          />
        </div>

        <select value={status} onChange={handleFilterChange(setStatus)}>
          <option value="All">All Statuses</option>
          <option value="New">New</option>
          <option value="Contacted">Contacted</option>
          <option value="Closed">Closed</option>
        </select>

        <select
          value={enquiryType}
          onChange={handleFilterChange(setEnquiryType)}
        >
          <option value="All">All Enquiry Types</option>
          <option value="Buying">Buying</option>
          <option value="Renting">Renting</option>
          <option value="Leasing">Leasing</option>
          <option value="Investment">Investment</option>
          <option value="Site Visit">Site Visit</option>
        </select>
      </div>

      {isLoading ? (
        <div className="admin-enquiries-message">
          <LoaderCircle className="admin-enquiries-spinner" size={25} />
          <p>Loading client enquiries...</p>
        </div>
      ) : isError ? (
        <div className="admin-enquiries-message error">
          <p>{error.message}</p>
        </div>
      ) : enquiries.length === 0 ? (
        <div className="admin-enquiries-message">
          <MessageSquare size={34} />
          <h3>No enquiries found</h3>
          <p>New client enquiries will appear here.</p>
        </div>
      ) : (
        <>
          <div className="admin-enquiry-table-wrapper">
            <table className="admin-enquiry-table">
              <thead>
                <tr>
                  <th>CLIENT</th>
                  <th>PROPERTY</th>
                  <th>ENQUIRY TYPE</th>
                  <th>DATE RECEIVED</th>
                  <th>STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {enquiries.map((enquiry) => (
                  <tr key={enquiry._id}>
                    <td>
                      <div className="admin-enquiry-client">
                        <strong>{enquiry.name}</strong>
                        <span>{enquiry.email}</span>
                        <small>{enquiry.phone}</small>
                      </div>
                    </td>

                    <td>
                      <div className="admin-enquiry-property">
                        <strong>
                          {enquiry.property?.title || 'Property unavailable'}
                        </strong>
                        <span>
                          {enquiry.property?.location || '—'}
                        </span>
                      </div>
                    </td>

                    <td>{enquiry.enquiryType}</td>

                    <td>{formatDate(enquiry.createdAt)}</td>

                    <td>
                      <span
                        className={`admin-enquiry-status ${enquiry.status.toLowerCase()}`}
                      >
                        {enquiry.status}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="admin-enquiry-view"
                        title="View enquiry"
                        onClick={() => setSelectedEnquiry(enquiry)}
                      >
                        <Eye size={17} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="admin-enquiry-pagination">
            <span>
              Showing {enquiries.length} of {pagination?.total ?? 0} enquiries
            </span>

            <div>
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                <ChevronLeft size={18} />
              </button>

              <span>
                Page {pagination?.page ?? page} of{' '}
                {Math.max(1, pagination?.totalPages ?? 1)}
              </span>

              <button
                type="button"
                disabled={page >= (pagination?.totalPages ?? 1)}
                onClick={() => setPage((current) => current + 1)}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </>
      )}

      {selectedEnquiry && (
        <div
          className="admin-enquiry-modal-backdrop"
          onClick={() => setSelectedEnquiry(null)}
        >
          <div
            className="admin-enquiry-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-enquiry-modal-header">
              <div>
                <span>ENQUIRY DETAILS</span>
                <h2>Client Enquiry</h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedEnquiry(null)}
                aria-label="Close enquiry details"
              >
                <X size={21} />
              </button>
            </div>

            <div className="admin-enquiry-modal-content">
              <div className="admin-enquiry-detail">
                <UserRound size={19} />
                <div>
                  <small>CLIENT NAME</small>
                  <strong>{selectedEnquiry.name}</strong>
                </div>
              </div>

              <div className="admin-enquiry-detail">
                <Mail size={19} />
                <div>
                  <small>EMAIL ADDRESS</small>
                  <a href={`mailto:${selectedEnquiry.email}`}>
                    {selectedEnquiry.email}
                  </a>
                </div>
              </div>

              <div className="admin-enquiry-detail">
                <Phone size={19} />
                <div>
                  <small>PHONE NUMBER</small>
                  <a href={`tel:${selectedEnquiry.phone}`}>
                    {selectedEnquiry.phone}
                  </a>
                </div>
              </div>

              <div className="admin-enquiry-detail">
                <MapPin size={19} />
                <div>
                  <small>PROPERTY</small>
                  <strong>
                    {selectedEnquiry.property?.title || 'Property unavailable'}
                  </strong>
                  <span>
                    {selectedEnquiry.property?.location || '—'}
                  </span>
                </div>
              </div>

              <div className="admin-enquiry-detail">
                <CalendarDays size={19} />
                <div>
                  <small>DATE RECEIVED</small>
                  <strong>{formatDate(selectedEnquiry.createdAt)}</strong>
                </div>
              </div>

              <div className="admin-enquiry-message-content">
                <small>CLIENT MESSAGE</small>
                <p>{selectedEnquiry.message}</p>
              </div>

              <div className="admin-enquiry-status-control">
                <label htmlFor="enquiry-status">Enquiry Status</label>
                <select
                  id="enquiry-status"
                  value={selectedEnquiry.status}
                  disabled={statusMutation.isPending}
                  onChange={(event) =>
                    statusMutation.mutate({
                      id: selectedEnquiry._id,
                      status: event.target.value,
                    })
                  }
                >
                  <option value="New">New</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default AdminEnquiriesPage
