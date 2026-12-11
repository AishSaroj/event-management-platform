
import { useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  MapPin,
  Copy,
  ExternalLink,
  Share2,
  Check,
  Ticket,
  LayoutTemplate,
} from 'lucide-react';

import api from './api/axios';
import TicketCategories from './components/TicketCategories';
import LandingPageBuilder from './components/LandingPageBuilder';

const emptyForm = {
  eventName: '',
  description: '',
  eventDate: '',
  startTime: '',
  endTime: '',
  venue: '',
  address: '',
  banner: '',
  status: 'Draft',
};

function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  // Selected event for ticket management
  const [ticketEvent, setTicketEvent] = useState(null);

  // Selected event for landing page management
  const [landingPageEvent, setLandingPageEvent] = useState(null);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/events');
      setEvents(response.data.events || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to fetch events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const openCreateForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (event) => {
    setEditingId(event._id);

    setForm({
      eventName: event.eventName || '',
      description: event.description || '',
      eventDate: event.eventDate
        ? new Date(event.eventDate).toISOString().slice(0, 10)
        : '',
      startTime: event.startTime || '',
      endTime: event.endTime || '',
      venue: event.venue || '',
      address: event.address || '',
      banner: event.banner || '',
      status: event.status || 'Draft',
    });

    setShowForm(true);
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      if (editingId) {
        await api.put(`/events/${editingId}`, form);
      } else {
        await api.post('/events', form);
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);

      await fetchEvents();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save event.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this event?'
    );

    if (!confirmed) return;

    try {
      await api.delete(`/events/${id}`);
      await fetchEvents();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete event.');
    }
  };

  // Generate public registration URL
  const getPublicLink = (event) => {
    return `${window.location.origin}/events/${event._id}`;
  };

  // Copy public registration URL
  const handleCopyLink = async (event) => {
    try {
      await navigator.clipboard.writeText(getPublicLink(event));
      setCopiedId(event._id);

      setTimeout(() => {
        setCopiedId(null);
      }, 2000);
    } catch (err) {
      setError('Unable to copy the link. Please copy it manually.');
    }
  };

  // Open public event page
  const handleViewPage = (event) => {
    window.open(getPublicLink(event), '_blank', 'noopener,noreferrer');
  };

  // Share public event link
  const handleShare = async (event) => {
    const link = getPublicLink(event);

    const shareData = {
      title: event.eventName,
      text: `Register for ${event.eventName}!`,
      url: link,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(link);
        setCopiedId(event._id);

        setTimeout(() => {
          setCopiedId(null);
        }, 2000);
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError('Unable to share the event link.');
      }
    }
  };

  const formatDate = (date) => {
    if (!date) return '—';

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const statusStyle = (status) => {
    if (status === 'Published') {
      return 'bg-green-100 text-green-700';
    }

    if (status === 'Cancelled') {
      return 'bg-red-100 text-red-700';
    }

    return 'bg-amber-100 text-amber-700';
  };

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Events
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Create and manage your organization's events.
          </p>
        </div>

        <button
          onClick={openCreateForm}
          className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-700"
        >
          <Plus size={18} />
          Create Event
        </button>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="flex items-center justify-between rounded-xl bg-red-50 p-4 text-sm text-red-600">
          <span>{error}</span>

          <button
            onClick={() => setError('')}
            className="font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* EVENTS TABLE */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="font-semibold text-slate-900">
            All Events ({events.length})
          </h2>
        </div>

        {loading ? (
          <p className="p-8 text-center text-sm text-slate-500">
            Loading events...
          </p>
        ) : events.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <CalendarDays
              size={40}
              className="mx-auto text-slate-300"
            />

            <h3 className="mt-4 font-semibold text-slate-800">
              No events yet
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Create your first event to get started.
            </p>

            <button
              onClick={openCreateForm}
              className="mt-5 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700"
            >
              Create your first event
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4">Event</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Venue</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {events.map((event) => (
                  <tr key={event._id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-800">
                        {event.eventName}
                      </p>

                      <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                        {event.description}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                      {formatDate(event.eventDate)}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      <div className="flex items-center gap-2">
                        <MapPin size={15} />
                        {event.venue || '—'}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyle(event.status)}`}
                      >
                        {event.status}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">

                        {/* MANAGE TICKETS */}
                        <button
                          onClick={() => setTicketEvent(event)}
                          title="Manage tickets"
                          className="rounded-lg p-2 text-slate-500 hover:bg-violet-50 hover:text-violet-600"
                        >
                          <Ticket size={17} />
                        </button>

                        {/* LANDING PAGE BUILDER */}
                        <button
                          onClick={() => setLandingPageEvent(event)}
                          title="Manage landing page"
                          className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                        >
                          <LayoutTemplate size={17} />
                        </button>

                        {/* PUBLIC EVENT ACTIONS */}
                        {event.status === 'Published' && (
                          <>
                            <button
                              onClick={() => handleCopyLink(event)}
                              title="Copy registration link"
                              className="rounded-lg p-2 text-slate-500 hover:bg-violet-50 hover:text-violet-600"
                            >
                              {copiedId === event._id ? (
                                <Check size={17} />
                              ) : (
                                <Copy size={17} />
                              )}
                            </button>

                            <button
                              onClick={() => handleViewPage(event)}
                              title="View public page"
                              className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                            >
                              <ExternalLink size={17} />
                            </button>

                            <button
                              onClick={() => handleShare(event)}
                              title="Share event"
                              className="rounded-lg p-2 text-slate-500 hover:bg-green-50 hover:text-green-600"
                            >
                              <Share2 size={17} />
                            </button>
                          </>
                        )}

                        {/* EDIT EVENT */}
                        <button
                          onClick={() => openEditForm(event)}
                          title="Edit event"
                          className="rounded-lg p-2 text-slate-500 hover:bg-violet-50 hover:text-violet-600"
                        >
                          <Pencil size={17} />
                        </button>

                        {/* DELETE EVENT */}
                        <button
                          onClick={() => handleDelete(event._id)}
                          title="Delete event"
                          className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>

                      {copiedId === event._id && (
                        <p className="mt-1 text-right text-xs text-green-600">
                          Link copied!
                        </p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE / EDIT EVENT MODAL */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-8 w-full max-w-2xl rounded-2xl bg-white shadow-xl">

            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {editingId ? 'Edit Event' : 'Create New Event'}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Enter your event information below.
                </p>
              </div>

              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Event Name *
                </label>

                <input
                  name="eventName"
                  value={form.eventName}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Technology Conference 2027"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Description *
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  required
                  rows="3"
                  placeholder="Describe your event..."
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Event Date *
                  </label>

                  <input
                    type="date"
                    name="eventDate"
                    value={form.eventDate}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Start Time *
                  </label>

                  <input
                    type="time"
                    name="startTime"
                    value={form.startTime}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    End Time *
                  </label>

                  <input
                    type="time"
                    name="endTime"
                    value={form.endTime}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Venue *
                </label>

                <input
                  name="venue"
                  value={form.venue}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Convention Centre"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Full Address
                </label>

                <input
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Enter complete address"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Banner Image URL
                </label>

                <input
                  type="url"
                  name="banner"
                  value={form.banner}
                  onChange={handleChange}
                  placeholder="https://example.com/banner.jpg"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Status
                </label>

                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
                >
                  <option value="Draft">Draft</option>
                  <option value="Published">Published</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-60"
                >
                  {saving
                    ? 'Saving...'
                    : editingId
                      ? 'Update Event'
                      : 'Create Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TICKET CATEGORIES MODAL */}
      {ticketEvent && (
        <TicketCategories
          event={ticketEvent}
          onClose={() => setTicketEvent(null)}
        />
      )}

      {/* LANDING PAGE BUILDER MODAL */}
      {landingPageEvent && (
        <LandingPageBuilder
          event={landingPageEvent}
          onClose={() => setLandingPageEvent(null)}
        />
      )}

    </div>
  );
}

export default Events;
