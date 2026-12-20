import {
  Building2,
  MessageSquare,
  TrendingUp,
  Eye,
} from 'lucide-react'

import './AdminDashboardPage.css'

function AdminDashboardPage() {
  const statistics = [
    {
      title: 'Total Properties',
      value: '06',
      description: 'Properties currently listed',
      icon: Building2,
    },
    {
      title: 'Total Enquiries',
      value: '—',
      description: 'Enquiries received',
      icon: MessageSquare,
    },
    {
      title: 'Featured Properties',
      value: '03',
      description: 'Featured listings',
      icon: Eye,
    },
    {
      title: 'New Enquiries',
      value: '—',
      description: 'Awaiting follow-up',
      icon: TrendingUp,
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