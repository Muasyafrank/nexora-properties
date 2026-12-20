import { useQuery } from '@tanstack/react-query'
import {
  Building2,
  MessageSquare,
  TrendingUp,
  Eye,
  CheckCircle,
  Clock,
  XCircle,
  Globe,
} from 'lucide-react'

import { getAdminDashboard } from '../../services/admin/dashboardService'
import './AdminDashboardPage.css'

function AdminDashboardPage() {
  const {
    data: response,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: getAdminDashboard,
    staleTime: 60 * 1000,
  })

  const dashboard = response?.data

  const statistics = [
    {
      title: 'Total Properties',
      value: dashboard?.properties?.total ?? 0,
      description: 'Properties in your portfolio',
      icon: Building2,
    },
    {
      title: 'Total Enquiries',
      value: dashboard?.enquiries?.total ?? 0,
      description: 'Enquiries received',
      icon: MessageSquare,
    },
    {
      title: 'Featured Properties',
      value: dashboard?.properties?.featured ?? 0,
      description: 'Featured listings',
      icon: Eye,
    },
    {
      title: 'New Enquiries',
      value: dashboard?.enquiries?.new ?? 0,
      description: 'Awaiting follow-up',
      icon: TrendingUp,
    },
  ]

  const enquiryStatuses = [
    {
      title: 'New',
      value: dashboard?.enquiries?.new ?? 0,
      icon: Clock,
    },
    {
      title: 'Contacted',
      value: dashboard?.enquiries?.contacted ?? 0,
      icon: CheckCircle,
    },
    {
      title: 'Closed',
      value: dashboard?.enquiries?.closed ?? 0,
      icon: XCircle,
    },
  ]

  return (
    <section className="admin-dashboard">
      <div className="admin-page-heading">
        <div>
          <span>OVERVIEW</span>
          <h1>Dashboard</h1>
          <p>Welcome to your NEXORA management dashboard.</p>
        </div>

        <div className="admin-date">
          {new Date().toLocaleDateString('en-KE', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </div>
      </div>

      {isLoading ? (
        <div className="admin-dashboard-state">
          Loading dashboard statistics...
        </div>
      ) : isError ? (
        <div className="admin-dashboard-state admin-dashboard-error">
          {error?.message || 'Unable to load dashboard statistics.'}
        </div>
      ) : (
        <>
          <div className="admin-statistics">
            {statistics.map((item) => {
              const Icon = item.icon

              return (
                <div className="admin-stat-card" key={item.title}>
                  <div className="admin-stat-top">
                    <span>{item.title}</span>
                    <Icon size={21} />
                  </div>

                  <h2>{item.value}</h2>

                  <p>{item.description}</p>
                </div>
              )
            })}
          </div>

          <div className="admin-dashboard-secondary">
            <div className="admin-dashboard-section-heading">
              <div>
                <span>PORTFOLIO</span>
                <h2>Property Overview</h2>
              </div>
            </div>

            <div className="admin-overview-grid">
              <div>
                <Globe size={20} />
                <span>Published</span>
                <strong>{dashboard?.properties?.published ?? 0}</strong>
              </div>

              <div>
                <Building2 size={20} />
                <span>Unpublished</span>
                <strong>{dashboard?.properties?.unpublished ?? 0}</strong>
              </div>
            </div>
          </div>

          <div className="admin-dashboard-secondary">
            <div className="admin-dashboard-section-heading">
              <div>
                <span>ENQUIRY MANAGEMENT</span>
                <h2>Enquiry Overview</h2>
              </div>
            </div>

            <div className="admin-overview-grid">
              {enquiryStatuses.map((item) => {
                const Icon = item.icon

                return (
                  <div key={item.title}>
                    <Icon size={20} />
                    <span>{item.title}</span>
                    <strong>{item.value}</strong>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="admin-dashboard-secondary">
            <div className="admin-dashboard-section-heading">
              <div>
                <span>RECENT ACTIVITY</span>
                <h2>Recent Enquiries</h2>
              </div>
            </div>

            {dashboard?.recentEnquiries?.length ? (
              <div className="admin-recent-enquiries">
                {dashboard.recentEnquiries.map((enquiry) => (
                  <div key={enquiry._id} className="admin-recent-enquiry">
                    <div>
                      <strong>{enquiry.name}</strong>
                      <span>
                        {enquiry.property?.title || 'Property unavailable'}
                      </span>
                    </div>

                    <span className={`enquiry-status enquiry-status-${enquiry.status?.toLowerCase()}`}>
                      {enquiry.status}
                    </span>

                    <time>
                      {new Date(enquiry.createdAt).toLocaleDateString('en-KE')}
                    </time>
                  </div>
                ))}
              </div>
            ) : (
              <p className="admin-empty-activity">
                No enquiries have been received yet.
              </p>
            )}
          </div>
        </>
      )}

      <div className="admin-welcome-card">
        <span>WELCOME TO NEXORA</span>
        <h2>Beyond Ordinary Living.</h2>
        <p>
          Manage your property portfolio, monitor enquiries and
          oversee your real estate operations from one place.
        </p>
      </div>
    </section>
  )
}

export default AdminDashboardPage