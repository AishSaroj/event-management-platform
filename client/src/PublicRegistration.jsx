
import { useEffect, useState } from 'react';
import {
  CalendarDays,
  Clock,
  MapPin,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  Ticket,
} from 'lucide-react';

import api from './api/axios';

function formatDate(date) {
  if (!date) return 'Date to be announced';

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Date to be announced';
  }

  return parsedDate.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatPrice(price) {
  return Number(price) === 0
    ? 'Free'
    : `₹${Number(price).toLocaleString('en-IN')}`;
}

function PublicRegistration({ eventId }) {
  const [event, setEvent] = useState(null);
  const [form, setForm] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState('');
  const [responses, setResponses] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    const fetchRegistrationForm = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await api.get(
          `/public/events/${eventId}/registration-form`
        );

        setEvent(response.data.event);
        setForm(response.data.form);
        setTickets(response.data.ticketCategories || []);

        const initialResponses = {};

        response.data.form.fields.forEach((field) => {
          initialResponses[field.fieldKey] =
            field.fieldType === 'checkbox' ? false : '';
        });

        setResponses(initialResponses);

        const availableTickets = (
          response.data.ticketCategories || []
        ).filter(ticket => ticket.isAvailable);

        if (availableTickets.length === 1) {
          setSelectedTicket(String(availableTickets[0].id));
        } else {
          setSelectedTicket('');
        }

      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load the registration form.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchRegistrationForm();
  }, [eventId]);

  const handleChange = (field, value) => {
    setResponses((previous) => ({
      ...previous,
      [field.fieldKey]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError('');

      const payload = { responses };

      if (tickets.length > 0) {
        if (!selectedTicket) {
          setError('Please select a ticket category.');
          setSubmitting(false);
          return;
        }

        payload.ticketCategory = selectedTicket;
      }

      const response = await api.post(
        `/public/events/${eventId}/register`,
        payload
      );

      setSuccess(response.data.registration);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Registration failed. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const renderField = (field) => {
    const commonProps = {
      id: field.fieldKey,
      name: field.fieldKey,
      required: field.required,
      placeholder: field.placeholder || '',
      className:
        'mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100',
    };

    if (field.fieldType === 'textarea') {
      return (
        <textarea
          {...commonProps}
          rows={4}
          value={responses[field.fieldKey] ?? ''}
          onChange={(e) =>
            handleChange(field, e.target.value)
          }
        />
      );
    }

    if (field.fieldType === 'dropdown') {
      return (
        <select
          {...commonProps}
          value={responses[field.fieldKey] ?? ''}
          onChange={(e) =>
            handleChange(field, e.target.value)
          }
        >
          <option value="">Select an option</option>

          {(field.options || []).map((option, index) => (
            <option key={index} value={option}>
              {option}
            </option>
          ))}
        </select>
      );
    }

    if (field.fieldType === 'checkbox') {
      return (
        <label className="mt-3 flex items-center gap-3">
          <input
            id={field.fieldKey}
            name={field.fieldKey}
            type="checkbox"
            required={field.required}
            checked={Boolean(responses[field.fieldKey])}
            onChange={(e) =>
              handleChange(field, e.target.checked)
            }
            className="h-4 w-4 accent-violet-600"
          />

          <span className="text-sm text-slate-600">
            {field.placeholder || field.label}
          </span>
        </label>
      );
    }

    const inputType =
      field.fieldType === 'phone' ? 'tel' :
      field.fieldType === 'number' ? 'number' :
      field.fieldType === 'email' ? 'email' :
      'text';

    return (
      <input
        {...commonProps}
        type={inputType}
        value={responses[field.fieldKey] ?? ''}
        onChange={(e) => {
          const value =
            field.fieldType === 'number' && e.target.value !== ''
              ? Number(e.target.value)
              : e.target.value;

          handleChange(field, value);
        }}
      />
    );
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex items-center gap-3 text-slate-500">
          <LoaderCircle className="animate-spin" size={22} />
          Loading registration form...
        </div>
      </div>
    );
  }

  if (error && !form) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-5">
        <div className="max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <AlertCircle className="mx-auto text-red-500" size={36} />

          <h1 className="mt-4 text-xl font-bold text-slate-900">
            Registration unavailable
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {error}
          </p>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-5">
        <div className="w-full max-w-lg rounded-3xl border border-slate-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
            <CheckCircle2 className="text-emerald-600" size={36} />
          </div>

          <h1 className="mt-5 text-2xl font-bold text-slate-900">
            Registration Successful!
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Your registration for {success.eventName} is confirmed.
          </p>

          <div className="mt-6 rounded-2xl bg-violet-50 p-5 text-left">
            <p className="text-xs font-semibold uppercase tracking-wider text-violet-500">
              Registration Number
            </p>

            <p className="mt-2 break-all text-xl font-bold text-violet-800">
              {success.registrationNumber}
            </p>

            <p className="mt-4 text-sm text-slate-600">
              Name: {success.attendeeName}
            </p>

            <p className="mt-1 text-sm text-slate-600">
              Email: {success.attendeeEmail}
            </p>

            {success.ticketName && (
              <>
                <p className="mt-3 text-sm text-slate-600">
                  Ticket: {success.ticketName}
                </p>

                <p className="mt-1 text-sm text-slate-600">
                  Ticket Price: {formatPrice(success.ticketPrice)}
                </p>
              </>
            )}

            <p className="mt-3 text-xs text-slate-500">
              {success.status}
            </p>
          </div>

          <p className="mt-5 text-xs text-slate-400">
            A confirmation email will be sent if email delivery is available.
          </p>
        </div>
      </div>
    );
  }

  const availableTickets = tickets.filter(
    ticket => ticket.isAvailable
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-5 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white">
            <CalendarDays size={22} />
          </div>

          <div>
            <h1 className="text-lg font-bold text-slate-900">
              Eventify
            </h1>

            <p className="text-xs text-slate-400">
              Event Registration
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-10 md:px-6">
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="bg-gradient-to-r from-violet-700 to-indigo-600 px-6 py-9 text-white md:px-9">
            <p className="text-sm font-medium text-violet-100">
              You're invited
            </p>

            <h2 className="mt-2 text-3xl font-bold">
              {event?.eventName}
            </h2>

            {event?.description && (
              <p className="mt-3 max-w-xl text-sm leading-6 text-violet-100">
                {event.description}
              </p>
            )}

            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm text-violet-100">
              <span className="flex items-center gap-2">
                <CalendarDays size={17} />
                {formatDate(event?.eventDate)}
              </span>

              {event?.startTime && (
                <span className="flex items-center gap-2">
                  <Clock size={17} />
                  {event.startTime}
                  {event.endTime ? ` - ${event.endTime}` : ''}
                </span>
              )}

              {event?.venue && (
                <span className="flex items-center gap-2">
                  <MapPin size={17} />
                  {event.venue}
                </span>
              )}
            </div>

            {event?.address && (
              <p className="mt-3 text-sm text-violet-100">
                {event.address}
              </p>
            )}
          </div>

          <div className="p-6 md:p-9">
            <h3 className="text-2xl font-bold text-slate-900">
              {form?.title || 'Event Registration'}
            </h3>

            {form?.description && (
              <p className="mt-2 text-sm leading-6 text-slate-500">
                {form.description}
              </p>
            )}

            <p className="mt-3 text-xs text-slate-400">
              Fields marked with * are required.
            </p>

            {error && (
              <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <AlertCircle size={19} className="mt-0.5 shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-7 space-y-6">

              {/* TICKET CATEGORY SELECTION */}
              {tickets.length > 0 && (
                <div>
                  <div className="mb-4 flex items-center gap-2">
                    <Ticket size={20} className="text-violet-600" />

                    <h4 className="text-lg font-bold text-slate-900">
                      Select Your Ticket
                    </h4>
                  </div>

                  {availableTickets.length === 0 ? (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                      All ticket categories are currently sold out.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {tickets.map((ticket) => {
                        const isSelected =
                          selectedTicket === String(ticket.id);

                        return (
                          <label
                            key={ticket.id}
                            className={`flex cursor-pointer items-start justify-between gap-4 rounded-2xl border p-5 transition ${
                              !ticket.isAvailable
                                ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-60'
                                : isSelected
                                  ? 'border-violet-500 bg-violet-50 ring-2 ring-violet-100'
                                  : 'border-slate-200 hover:border-violet-300'
                            }`}
                          >
                            <div className="flex min-w-0 items-start gap-3">
                              <input
                                type="radio"
                                name="ticketCategory"
                                value={ticket.id}
                                checked={isSelected}
                                disabled={!ticket.isAvailable}
                                onChange={() =>
                                  setSelectedTicket(String(ticket.id))
                                }
                                className="mt-1 h-4 w-4 accent-violet-600"
                              />

                              <div>
                                <p className="font-semibold text-slate-900">
                                  {ticket.name}
                                </p>

                                {ticket.description && (
                                  <p className="mt-1 text-sm text-slate-500">
                                    {ticket.description}
                                  </p>
                                )}

                                <p className="mt-2 text-xs text-slate-400">
                                  {ticket.isAvailable
                                    ? `${ticket.available} tickets available`
                                    : 'Sold out'}
                                </p>
                              </div>
                            </div>

                            <div className="shrink-0 text-right">
                              <p className="font-bold text-violet-700">
                                {formatPrice(ticket.price)}
                              </p>

                              {!ticket.isAvailable && (
                                <span className="mt-1 inline-block text-xs font-semibold text-red-500">
                                  Sold Out
                                </span>
                              )}
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* DYNAMIC REGISTRATION FIELDS */}
              {(form?.fields || []).map((field) => (
                <div key={field.fieldKey}>
                  {field.fieldType !== 'checkbox' && (
                    <label
                      htmlFor={field.fieldKey}
                      className="text-sm font-semibold text-slate-700"
                    >
                      {field.label}

                      {field.required && (
                        <span className="ml-1 text-red-500">*</span>
                      )}
                    </label>
                  )}

                  {renderField(field)}
                </div>
              ))}

              {form?.fields?.length === 0 && (
                <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
                  The organizer has not added any fields to this form yet.
                </p>
              )}

              <button
                type="submit"
                disabled={
                  submitting ||
                  !form?.fields?.length ||
                  (tickets.length > 0 && availableTickets.length === 0)
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" />
                    Submitting...
                  </>
                ) : (
                  'Complete Registration'
                )}
              </button>
            </form>
          </div>
        </section>

        <footer className="py-6 text-center text-xs text-slate-400">
          Powered by Eventify
        </footer>
      </main>
    </div>
  );
}

export default PublicRegistration;
