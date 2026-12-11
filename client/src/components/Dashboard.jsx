
import {
  CalendarDays,
  CalendarCheck,
  ClipboardList,
  Users,
  UserCheck,
  Plus,
  ArrowUpRight,
  MapPin,
  Clock,
  MoreHorizontal,
  IndianRupee,
  Ticket,
  TrendingUp,
  CheckCircle,
  XCircle,
} from 'lucide-react';

// Dashboard statistic configuration
const statConfig = [
  {
    title: 'Total Events',
    key: 'totalEvents',
    icon: CalendarDays,
    color: 'bg-violet-100 text-violet-600',
    section: 'statistics',
  },
  {
    title: 'Published Events',
    key: 'publishedEvents',
    icon: CalendarCheck,
    color: 'bg-emerald-100 text-emerald-600',
    section: 'statistics',
  },
  {
    title: 'Total Registrations',
    key: 'totalRegistrations',
    icon: ClipboardList,
    color: 'bg-blue-100 text-blue-600',
    section: 'registrationStatistics',
  },
  {
    title: 'Total Attendees',
    key: 'totalAttendees',
    icon: Users,
    color: 'bg-orange-100 text-orange-600',
    section: 'registrationStatistics',
  },
  {
    title: 'Confirmed Registrations',
    key: 'confirmedRegistrations',
    icon: UserCheck,
    color: 'bg-teal-100 text-teal-600',
    section: 'registrationStatistics',
  },
  {
    title: 'Cancelled Events',
    key: 'cancelledEvents',
    icon: XCircle,
    color: 'bg-red-100 text-red-600',
    section: 'statistics',
  },
];

// Format dates
function formatDate(date) {
  if (!date) return 'Date not available';

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Date not available';
  }

  return parsedDate.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

// Format numbers
function formatNumber(value) {
  return Number(value || 0).toLocaleString('en-IN');
}

// Event status styling
function getStatusStyle(status) {
  switch (status) {
    case 'Published':
    case 'Confirmed':
      return 'bg-emerald-50 text-emerald-700';

    case 'Cancelled':
      return 'bg-red-50 text-red-700';

    case 'Pending':
      return 'bg-orange-50 text-orange-700';

    default:
      return 'bg-gray-100 text-gray-600';
  }
}

function Dashboard({
  organizationName,
  dashboardData,
  loading,
  error,
  handleNavigation,
}) {
  const statistics = dashboardData?.statistics || {};
  const registrationStats =
    dashboardData?.registrationStatistics || {};

  const ticketStats = dashboardData?.ticketStatistics || {};
  const revenueStats = dashboardData?.revenueStatistics || {};

  const recentEvents = dashboardData?.recentEvents || [];
  const recentRegistrations =
    dashboardData?.recentRegistrations || [];

  const eventWiseStats = dashboardData?.eventWiseStats || [];

  return (
    <div className="mx-auto max-w-7xl space-y-7 p-4 md:p-8">

      {/* Welcome Section */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Welcome, {organizationName}!
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Here's what's happening with your events today.
          </p>
        </div>

        <button
          onClick={() => handleNavigation('Events')}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700"
        >
          <Plus size={18} />
          Create Event
        </button>
      </section>

      {/* Loading */}
      {loading && (
        <div className="rounded-xl bg-white p-5 text-sm text-slate-500">
          Loading your dashboard...
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Dashboard Content */}
      {!loading && !error && (
        <>
          {/* Statistics Cards */}
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {statConfig.map((stat) => {
              const Icon = stat.icon;

              const value =
                stat.section === 'statistics'
                  ? statistics[stat.key]
                  : registrationStats[stat.key];

              return (
                <div
                  key={stat.key}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div className={`rounded-xl p-3 ${stat.color}`}>
                      <Icon size={21} />
                    </div>

                    <ArrowUpRight
                      size={18}
                      className="text-slate-300"
                    />
                  </div>

                  <p className="mt-5 text-sm text-slate-500">
                    {stat.title}
                  </p>

                  <h3 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
                    {formatNumber(value)}
                  </h3>
                </div>
              );
            })}
          </section>

          {/* Revenue and Ticket Overview */}
          <section className="grid gap-5 md:grid-cols-2">

            {/* Revenue */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Total Revenue
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-slate-900">
                    {formatNumber(revenueStats.totalRevenue)}
                  </h2>

                  <p className="mt-2 text-xs text-slate-400">
                    From confirmed registrations
                  </p>
                </div>

                <div className="rounded-xl bg-emerald-100 p-4 text-emerald-600">
                  <IndianRupee size={26} />
                </div>
              </div>

              <div className="mt-6 flex items-center gap-2 text-sm text-emerald-600">
                <TrendingUp size={17} />
                <span>
                  {formatNumber(registrationStats.confirmedRegistrations)} confirmed registrations
                </span>
              </div>
            </div>

            {/* Ticket Inventory */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Ticket Inventory
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-slate-900">
                    {formatNumber(ticketStats.ticketsSold)}
                    <span className="text-lg font-medium text-slate-400">
                      {' '}/ {formatNumber(ticketStats.totalCapacity)}
                    </span>
                  </h2>

                  <p className="mt-2 text-xs text-slate-400">
                    Tickets sold out of total capacity
                  </p>
                </div>

                <div className="rounded-xl bg-violet-100 p-4 text-violet-600">
                  <Ticket size={26} />
                </div>
              </div>

              <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-violet-600 transition-all"
                  style={{
                    width: `${
                      ticketStats.totalCapacity > 0
                        ? Math.min(
                            (ticketStats.ticketsSold /
                              ticketStats.totalCapacity) *
                              100,
                            100
                          )
                        : 0
                    }%`,
                  }}
                />
              </div>

              <div className="mt-3 flex justify-between text-xs">
                <span className="text-slate-500">
                  Available: {formatNumber(ticketStats.availableTickets)}
                </span>

                <span className="font-semibold text-violet-600">
                  {ticketStats.totalCapacity > 0
                    ? Math.round(
                        (ticketStats.ticketsSold /
                          ticketStats.totalCapacity) *
                          100
                      )
                    : 0}
                  % sold
                </span>
              </div>
            </div>
          </section>

          {/* Registration Status */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="font-bold text-slate-900">
              Registration Overview
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              Current registration status across your events
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">

              <div className="rounded-xl bg-emerald-50 p-4">
                <div className="flex items-center gap-2 text-emerald-700">
                  <CheckCircle size={19} />
                  <span className="text-sm font-medium">
                    Confirmed
                  </span>
                </div>

                <p className="mt-3 text-2xl font-bold text-emerald-800">
                  {formatNumber(registrationStats.confirmedRegistrations)}
                </p>
              </div>

              <div className="rounded-xl bg-orange-50 p-4">
                <div className="flex items-center gap-2 text-orange-700">
                  <Clock size={19} />
                  <span className="text-sm font-medium">
                    Pending
                  </span>
                </div>

                <p className="mt-3 text-2xl font-bold text-orange-800">
                  {formatNumber(registrationStats.pendingRegistrations)}
                </p>
              </div>

              <div className="rounded-xl bg-red-50 p-4">
                <div className="flex items-center gap-2 text-red-700">
                  <XCircle size={19} />
                  <span className="text-sm font-medium">
                    Cancelled
                  </span>
                </div>

                <p className="mt-3 text-2xl font-bold text-red-800">
                  {formatNumber(registrationStats.cancelledRegistrations)}
                </p>
              </div>

            </div>
          </section>

          {/* Recent Events */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5 md:px-6">
              <div>
                <h3 className="font-bold text-slate-900">
                  Recent Events
                </h3>

                <p className="mt-1 text-xs text-slate-400">
                  Overview of your latest events
                </p>
              </div>

              <button
                onClick={() => handleNavigation('Events')}
                className="text-sm font-semibold text-violet-600 hover:text-violet-700"
              >
                View all
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Event</th>
                    <th className="px-6 py-4 font-semibold">Date</th>
                    <th className="px-6 py-4 font-semibold">Location</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 font-semibold">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {recentEvents.map((event) => {
                    const eventName =
                      event.eventName || 'Untitled Event';

                    const status = event.status || 'Draft';

                    return (
                      <tr
                        key={event._id}
                        className="hover:bg-slate-50/70"
                      >
                        <td className="px-6 py-4">
                          <p className="font-semibold text-slate-800">
                            {eventName}
                          </p>
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-500">
                          <span className="flex items-center gap-2">
                            <CalendarDays size={15} />
                            {formatDate(event.eventDate)}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-500">
                          <span className="flex items-center gap-2">
                            <MapPin size={15} />
                            {event.venue || 'Not specified'}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(status)}`}
                          >
                            {status}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <button
                            onClick={() => handleNavigation('Events')}
                            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            aria-label={`View ${eventName}`}
                          >
                            <MoreHorizontal size={19} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                  {recentEvents.length === 0 && (
                    <tr>
                      <td colSpan="5" className="px-6 py-12 text-center">
                        <CalendarDays
                          size={32}
                          className="mx-auto text-slate-300"
                        />

                        <p className="mt-3 font-semibold text-slate-700">
                          No events yet
                        </p>

                        <p className="mt-1 text-sm text-slate-400">
                          Create your first event to get started.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Recent Registrations */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5 md:px-6">
              <div>
                <h3 className="font-bold text-slate-900">
                  Recent Registrations
                </h3>

                <p className="mt-1 text-xs text-slate-400">
                  Latest attendees who registered for your events
                </p>
              </div>

              <button
                onClick={() => handleNavigation('Registrations')}
                className="text-sm font-semibold text-violet-600 hover:text-violet-700"
              >
                View all
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Attendee</th>
                    <th className="px-6 py-4 font-semibold">Event</th>
                    <th className="px-6 py-4 font-semibold">Ticket</th>
                    <th className="px-6 py-4 font-semibold">Price</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {recentRegistrations.map((registration) => (
                    <tr
                      key={registration._id}
                      className="hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-800">
                          {registration.attendeeName || 'Unknown'}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {registration.attendeeEmail}
                        </p>
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {registration.event?.eventName || 'Event unavailable'}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {registration.ticketName || 'General'}
                      </td>

                      <td className="px-6 py-4 text-sm font-semibold text-slate-700">
                        {formatNumber(registration.ticketPrice)}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(registration.status)}`}
                        >
                          {registration.status}
                        </span>
                      </td>
                    </tr>
                  ))}

                  {recentRegistrations.length === 0 && (
                    <tr>
                      <td colSpan="5" className="px-6 py-12 text-center">
                        <Users
                          size={32}
                          className="mx-auto text-slate-300"
                        />

                        <p className="mt-3 font-semibold text-slate-700">
                          No registrations yet
                        </p>

                        <p className="mt-1 text-sm text-slate-400">
                          Registrations will appear here.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Event-wise Performance */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-5 md:px-6">
              <h3 className="font-bold text-slate-900">
                Event-wise Performance
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                Registration and revenue breakdown for each event
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Event</th>
                    <th className="px-6 py-4 font-semibold">Registrations</th>
                    <th className="px-6 py-4 font-semibold">Confirmed</th>
                    <th className="px-6 py-4 font-semibold">Pending</th>
                    <th className="px-6 py-4 font-semibold">Revenue</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {eventWiseStats.map((event) => (
                    <tr
                      key={event.eventId}
                      className="hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-4 font-semibold text-slate-800">
                        {event.eventName}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {formatNumber(event.totalRegistrations)}
                      </td>

                      <td className="px-6 py-4 text-sm text-emerald-600">
                        {formatNumber(event.confirmed)}
                      </td>

                      <td className="px-6 py-4 text-sm text-orange-600">
                        {formatNumber(event.pending)}
                      </td>

                      <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                        {formatNumber(event.revenue)}
                      </td>
                    </tr>
                  ))}

                  {eventWiseStats.length === 0 && (
                    <tr>
                      <td colSpan="5" className="px-6 py-10 text-center text-sm text-slate-400">
                        No event performance data available yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Quick Actions */}
          <section className="grid gap-6 xl:grid-cols-3">

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
              <h3 className="font-bold text-slate-900">
                Registration Management
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                Manage registrations and attendees for your events.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center py-5 text-center">
                <Users size={36} className="text-violet-300" />

                <p className="mt-3 font-semibold text-slate-700">
                  Your registration workspace
                </p>

                <p className="mt-1 max-w-sm text-sm text-slate-400">
                  View attendees, manage registration statuses and
                  monitor your event registrations.
                </p>

                <button
                  onClick={() => handleNavigation('Registrations')}
                  className="mt-4 rounded-xl bg-violet-50 px-4 py-2 text-sm font-semibold text-violet-700 hover:bg-violet-100"
                >
                  Manage Registrations
                </button>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="font-bold text-slate-900">
                Quick Actions
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                Common tasks at your fingertips
              </p>

              <div className="mt-5 space-y-3">

                <button
                  onClick={() => handleNavigation('Events')}
                  className="flex w-full items-center gap-3 rounded-xl border border-slate-200 p-3 text-left transition hover:border-violet-200 hover:bg-violet-50"
                >
                  <div className="rounded-lg bg-violet-100 p-2 text-violet-600">
                    <Plus size={19} />
                  </div>

                  <div className="flex-1">
                    <p className="text-sm font-semibold">
                      Create an event
                    </p>
                    <p className="text-xs text-slate-400">
                      Set up a new event
                    </p>
                  </div>

                  <ArrowUpRight size={17} className="text-slate-400" />
                </button>

                <button
                  onClick={() => handleNavigation('Attendees')}
                  className="flex w-full items-center gap-3 rounded-xl border border-slate-200 p-3 text-left transition hover:border-blue-200 hover:bg-blue-50"
                >
                  <div className="rounded-lg bg-blue-100 p-2 text-blue-600">
                    <Users size={19} />
                  </div>

                  <div className="flex-1">
                    <p className="text-sm font-semibold">
                      Manage attendees
                    </p>
                    <p className="text-xs text-slate-400">
                      View attendee details
                    </p>
                  </div>

                  <ArrowUpRight size={17} className="text-slate-400" />
                </button>

                <button
                  onClick={() => handleNavigation('Registrations')}
                  className="flex w-full items-center gap-3 rounded-xl border border-slate-200 p-3 text-left transition hover:border-emerald-200 hover:bg-emerald-50"
                >
                  <div className="rounded-lg bg-emerald-100 p-2 text-emerald-600">
                    <ClipboardList size={19} />
                  </div>

                  <div className="flex-1">
                    <p className="text-sm font-semibold">
                      Registration forms
                    </p>
                    <p className="text-xs text-slate-400">
                      Configure attendee forms
                    </p>
                  </div>

                  <ArrowUpRight size={17} className="text-slate-400" />
                </button>

              </div>

              <div className="mt-5 rounded-xl bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-slate-600">
                  <Clock size={16} />

                  <p className="text-xs font-semibold">
                    Your workspace is ready
                  </p>
                </div>

                <p className="mt-2 text-xs leading-5 text-slate-500">
                  Start managing your events from one place.
                </p>
              </div>
            </div>
          </section>

          {/* Footer */}
          <footer className="pb-3 text-center text-xs text-slate-400">
            © 2026 Eventify. All rights reserved.
          </footer>
        </>
      )}
    </div>
  );
}

export default Dashboard;
