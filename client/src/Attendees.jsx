
import { useEffect, useMemo, useState } from 'react';
import {
  Users,
  Search,
  RefreshCw,
  Eye,
  Trash2,
  X,
  Mail,
  Phone,
  CalendarDays,
  Ticket,
  UserCheck,
  Clock,
  UserX,
} from 'lucide-react';

import api from './api/axios';

function Attendees() {
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('');

  const [attendees, setAttendees] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadingAttendees, setLoadingAttendees] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [selectedAttendee, setSelectedAttendee] = useState(null);

  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  // Fetch all events
  const fetchEvents = async () => {
    try {
      setLoadingEvents(true);
      setError('');

      const response = await api.get('/events');
      const eventList = response.data.events || [];

      setEvents(eventList);

      if (eventList.length > 0) {
        setSelectedEventId(eventList[0]._id);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to fetch events.'
      );
    } finally {
      setLoadingEvents(false);
    }
  };

  // Fetch attendees for selected event
  const fetchAttendees = async (eventId = selectedEventId) => {
    if (!eventId) {
      setAttendees([]);
      return;
    }

    try {
      setLoadingAttendees(true);
      setError('');

      const response = await api.get(
        `/events/${eventId}/attendees`
      );

      setAttendees(response.data.attendees || []);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to fetch attendees.'
      );
      setAttendees([]);
    } finally {
      setLoadingAttendees(false);
    }
  };

  // Initial event loading
  useEffect(() => {
    fetchEvents();
  }, []);

  // Fetch attendees whenever selected event changes
  useEffect(() => {
    if (selectedEventId) {
      fetchAttendees(selectedEventId);
    } else {
      setAttendees([]);
    }
  }, [selectedEventId]);

  // Search and status filtering
  const filteredAttendees = useMemo(() => {
    return attendees.filter((attendee) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        (attendee.attendeeName || '')
          .toLowerCase()
          .includes(searchText) ||
        (attendee.attendeeEmail || '')
          .toLowerCase()
          .includes(searchText) ||
        (attendee.registrationNumber || '')
          .toLowerCase()
          .includes(searchText);

      const matchesStatus =
        statusFilter === 'All' ||
        attendee.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [attendees, search, statusFilter]);

  // Dashboard statistics
  const totalAttendees = attendees.length;

  const confirmedCount = attendees.filter(
    (attendee) => attendee.status === 'Confirmed'
  ).length;

  const pendingCount = attendees.filter(
    (attendee) => attendee.status === 'Pending'
  ).length;

  const cancelledCount = attendees.filter(
    (attendee) => attendee.status === 'Cancelled'
  ).length;

  // Format registration date
  const formatDate = (date) => {
    if (!date) return '—';

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  // Status badge styling
  const statusStyle = (status) => {
    switch (status) {
      case 'Confirmed':
        return 'bg-green-100 text-green-700';

      case 'Pending':
        return 'bg-amber-100 text-amber-700';

      case 'Cancelled':
        return 'bg-red-100 text-red-700';

      default:
        return 'bg-slate-100 text-slate-600';
    }
  };

  // Update attendee status
  const handleStatusChange = async (registrationId, status) => {
    try {
      setUpdatingId(registrationId);
      setError('');

      await api.put(
        `/events/${selectedEventId}/attendees/${registrationId}/status`,
        { status }
      );

      await fetchAttendees(selectedEventId);

      if (selectedAttendee?._id === registrationId) {
        setSelectedAttendee((previous) => ({
          ...previous,
          status,
        }));
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to update attendee status.'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Delete attendee
  const handleDelete = async (attendee) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${attendee.attendeeName}'s registration?`
    );

    if (!confirmed) return;

    try {
      setError('');

      await api.delete(
        `/events/${selectedEventId}/attendees/${attendee._id}`
      );

      if (selectedAttendee?._id === attendee._id) {
        setSelectedAttendee(null);
      }

      await fetchAttendees(selectedEventId);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to delete attendee.'
      );
    }
  };

  const selectedEvent = events.find(
    (event) => event._id === selectedEventId
  );

  // Loading events
  if (loadingEvents) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
        <RefreshCw
          size={28}
          className="mx-auto animate-spin text-violet-600"
        />
        <p className="mt-3 text-sm text-slate-500">
          Loading events...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Attendees
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage registrations and attendee information.
          </p>
        </div>

        <button
          onClick={() => fetchAttendees()}
          disabled={!selectedEventId || loadingAttendees}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loadingAttendees ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center justify-between rounded-xl bg-red-50 p-4 text-sm text-red-600">
          <span>{error}</span>

          <button onClick={() => setError('')}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* Event Selection */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <label className="mb-2 block text-sm font-semibold text-slate-700">
          Select Event
        </label>

        {events.length === 0 ? (
          <p className="text-sm text-slate-500">
            No events available. Create an event first.
          </p>
        ) : (
          <select
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500 sm:max-w-md"
          >
            {events.map((event) => (
              <option key={event._id} value={event._id}>
                {event.eventName}
              </option>
            ))}
          </select>
        )}

        {selectedEvent && (
          <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <CalendarDays size={14} />
              {formatDate(selectedEvent.eventDate)}
            </span>

            <span>{selectedEvent.venue}</span>
          </div>
        )}
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">
                Total Attendees
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {totalAttendees}
              </h2>
            </div>

            <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
              <Users size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">
                Confirmed
              </p>

              <h2 className="mt-2 text-3xl font-bold text-green-600">
                {confirmedCount}
              </h2>
            </div>

            <div className="rounded-xl bg-green-100 p-3 text-green-600">
              <UserCheck size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">
                Pending
              </p>

              <h2 className="mt-2 text-3xl font-bold text-amber-600">
                {pendingCount}
              </h2>
            </div>

            <div className="rounded-xl bg-amber-100 p-3 text-amber-600">
              <Clock size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">
                Cancelled
              </p>

              <h2 className="mt-2 text-3xl font-bold text-red-600">
                {cancelledCount}
              </h2>
            </div>

            <div className="rounded-xl bg-red-100 p-3 text-red-600">
              <UserX size={23} />
            </div>
          </div>
        </div>

      </div>

      {/* Attendee Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">

        {/* Table Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="font-semibold text-slate-900">
              Registered Attendees
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {filteredAttendees.length} attendee(s) found
            </p>
          </div>

          {/* Search */}
          <div className="relative w-full sm:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email or ID..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-violet-500"
            />
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-6 py-4">
          {['All', 'Confirmed', 'Pending', 'Cancelled'].map(
            (status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                  statusFilter === status
                    ? 'bg-violet-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {status}
              </button>
            )
          )}
        </div>

        {/* Table Content */}
        {loadingAttendees ? (
          <div className="p-12 text-center">
            <RefreshCw
              size={25}
              className="mx-auto animate-spin text-violet-600"
            />

            <p className="mt-3 text-sm text-slate-500">
              Loading attendees...
            </p>
          </div>
        ) : !selectedEventId ? (
          <div className="p-12 text-center">
            <Users
              size={38}
              className="mx-auto text-slate-300"
            />

            <p className="mt-3 font-semibold text-slate-700">
              No event selected
            </p>
          </div>
        ) : filteredAttendees.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <Users
              size={40}
              className="mx-auto text-slate-300"
            />

            <h3 className="mt-4 font-semibold text-slate-800">
              No attendees found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">

              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4">Attendee</th>
                  <th className="px-6 py-4">Registration ID</th>
                  <th className="px-6 py-4">Registered On</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredAttendees.map((attendee) => (
                  <tr
                    key={attendee._id}
                    className="hover:bg-slate-50"
                  >
                    {/* Attendee */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-100 font-semibold text-violet-700">
                          {attendee.attendeeName
                            ?.charAt(0)
                            .toUpperCase() || 'A'}
                        </div>

                        <div>
                          <p className="font-semibold text-slate-800">
                            {attendee.attendeeName}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {attendee.attendeeEmail}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Registration ID */}
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                      {attendee.registrationNumber}
                    </td>

                    {/* Registration Date */}
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                      {formatDate(attendee.createdAt)}
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <select
                        value={attendee.status}
                        disabled={updatingId === attendee._id}
                        onChange={(e) =>
                          handleStatusChange(
                            attendee._id,
                            e.target.value
                          )
                        }
                        className={`rounded-full border-0 px-3 py-2 text-xs font-semibold outline-none ${statusStyle(
                          attendee.status
                        )}`}
                      >
                        <option value="Confirmed">
                          Confirmed
                        </option>

                        <option value="Pending">
                          Pending
                        </option>

                        <option value="Cancelled">
                          Cancelled
                        </option>
                      </select>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            setSelectedAttendee(attendee)
                          }
                          title="View details"
                          className="rounded-lg p-2 text-slate-500 hover:bg-violet-50 hover:text-violet-600"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          onClick={() => handleDelete(attendee)}
                          title="Delete registration"
                          className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}
      </div>

      {/* Attendee Details Modal */}
      {selectedAttendee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-8 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-xl">

            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Attendee Details
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Registration information
                </p>
              </div>

              <button
                onClick={() => setSelectedAttendee(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">

              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-violet-100 text-xl font-bold text-violet-700">
                  {selectedAttendee.attendeeName
                    ?.charAt(0)
                    .toUpperCase()}
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {selectedAttendee.attendeeName}
                  </h3>

                  <span
                    className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                      selectedAttendee.status
                    )}`}
                  >
                    {selectedAttendee.status}
                  </span>
                </div>
              </div>

              <div className="space-y-4 rounded-xl bg-slate-50 p-4">

                <div className="flex items-start gap-3">
                  <Mail
                    size={18}
                    className="mt-0.5 text-slate-400"
                  />

                  <div>
                    <p className="text-xs text-slate-500">
                      Email Address
                    </p>

                    <p className="mt-1 break-all text-sm font-medium text-slate-800">
                      {selectedAttendee.attendeeEmail}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone
                    size={18}
                    className="mt-0.5 text-slate-400"
                  />

                  <div>
                    <p className="text-xs text-slate-500">
                      Phone Number
                    </p>

                    <p className="mt-1 text-sm font-medium text-slate-800">
                      {selectedAttendee.attendeePhone}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Ticket
                    size={18}
                    className="mt-0.5 text-slate-400"
                  />

                  <div>
                    <p className="text-xs text-slate-500">
                      Registration Number
                    </p>

                    <p className="mt-1 text-sm font-medium text-slate-800">
                      {selectedAttendee.registrationNumber}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CalendarDays
                    size={18}
                    className="mt-0.5 text-slate-400"
                  />

                  <div>
                    <p className="text-xs text-slate-500">
                      Registration Date
                    </p>

                    <p className="mt-1 text-sm font-medium text-slate-800">
                      {formatDate(selectedAttendee.createdAt)}
                    </p>
                  </div>
                </div>

              </div>

              {/* Custom Registration Responses */}
              <div>
                <h3 className="mb-3 font-semibold text-slate-900">
                  Additional Responses
                </h3>

                {selectedAttendee.responses &&
                Object.keys(selectedAttendee.responses).length > 0 ? (
                  <div className="space-y-3">
                    {Object.entries(
                      selectedAttendee.responses
                    ).map(([question, answer]) => (
                      <div
                        key={question}
                        className="rounded-xl border border-slate-200 p-4"
                      >
                        <p className="text-xs font-medium text-slate-500">
                          {question}
                        </p>

                        <p className="mt-2 break-words text-sm text-slate-800">
                          {typeof answer === 'object'
                            ? JSON.stringify(answer)
                            : String(answer ?? '—')}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                    No additional responses submitted.
                  </p>
                )}
              </div>

              <div className="flex justify-end border-t border-slate-100 pt-4">
                <button
                  onClick={() => setSelectedAttendee(null)}
                  className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700"
                >
                  Close
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default Attendees;
