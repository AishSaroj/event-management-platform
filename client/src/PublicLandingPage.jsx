
import { useEffect, useState } from 'react';
import { CalendarDays, Clock, MapPin, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from './api/axios';

function PublicLandingPage({ eventId }) {
  const [event, setEvent] = useState(null);
  const [landingPage, setLandingPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchLandingPage = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await api.get(
          `/public/events/${eventId}/landing-page`
        );

        setEvent(response.data.event);
        setLandingPage(response.data.landingPage);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load this event. It may not be published.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchLandingPage();
  }, [eventId]);

  const handleRegister = () => {
    window.location.assign(`/events/${eventId}/register`);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading event...
      </div>
    );
  }

  if (error || !event || !landingPage) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <h1 className="text-2xl font-bold">Event Unavailable</h1>
        <p className="text-slate-500">
          {error || 'This event could not be found.'}
        </p>
        <button
          onClick={() => window.location.assign('/')}
          className="rounded-lg bg-violet-600 px-5 py-3 text-white"
        >
          Go to Home
        </button>
      </div>
    );
  }

  const theme = landingPage.theme || {};

  const primaryColor = theme.primaryColor || '#2563EB';
  const secondaryColor = theme.secondaryColor || '#FFFFFF';
  const backgroundColor = theme.backgroundColor || '#FFFFFF';
  const fontFamily = theme.fontFamily || 'Arial';

  const eventDate = event.eventDate
    ? new Date(event.eventDate).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : 'Date to be announced';

  const visibleSections = [...(landingPage.sections || [])]
    .filter((section) => section.isVisible)
    .sort((a, b) => a.order - b.order);

  return (
    <div
      className="min-h-screen text-slate-800"
      style={{
        backgroundColor,
        fontFamily,
      }}
    >
      {/* HERO */}
      <section
        className="relative overflow-hidden px-6 py-20 text-center sm:py-28"
        style={{
          backgroundColor: primaryColor,
          color: secondaryColor,
        }}
      >
        {landingPage.heroImage && (
          <img
            src={landingPage.heroImage}
            alt={event.eventName}
            className="absolute inset-0 h-full w-full object-cover opacity-25"
          />
        )}

        <div className="relative mx-auto max-w-4xl">
          <p className="mb-4 text-sm font-semibold uppercase tracking-widest opacity-80">
            {event.eventName}
          </p>

          <h1 className="text-4xl font-bold leading-tight sm:text-6xl">
            {landingPage.heading || event.eventName}
          </h1>

          {landingPage.subheading && (
            <p className="mx-auto mt-6 max-w-2xl text-lg opacity-90">
              {landingPage.subheading}
            </p>
          )}

          <button
            onClick={handleRegister}
            className="mt-9 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-4 font-bold shadow-lg transition hover:scale-105"
            style={{ color: primaryColor }}
          >
            Register Now
            <ArrowRight size={19} />
          </button>
        </div>
      </section>

      {/* EVENT DETAILS */}
      <section className="mx-auto grid max-w-5xl gap-5 px-6 py-12 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-xl border bg-white p-5">
          <CalendarDays style={{ color: primaryColor }} />
          <div>
            <p className="text-sm text-slate-500">Event Date</p>
            <p className="font-semibold">{eventDate}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border bg-white p-5">
          <Clock style={{ color: primaryColor }} />
          <div>
            <p className="text-sm text-slate-500">Event Time</p>
            <p className="font-semibold">
              {event.startTime || 'TBA'}
              {event.endTime ? ` - ${event.endTime}` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border bg-white p-5">
          <MapPin style={{ color: primaryColor }} />
          <div>
            <p className="text-sm text-slate-500">Venue</p>
            <p className="font-semibold">
              {event.venue || event.address || 'To be announced'}
            </p>
          </div>
        </div>
      </section>

      {/* DESCRIPTION */}
      {event.description && (
        <section className="mx-auto max-w-5xl px-6 py-8">
          <h2 className="mb-5 text-3xl font-bold">
            About This Event
          </h2>
          <p className="whitespace-pre-wrap leading-8 text-slate-600">
            {event.description}
          </p>
        </section>
      )}

      {/* HIGHLIGHTS */}
      {landingPage.highlights?.length > 0 && (
        <section className="mx-auto max-w-5xl px-6 py-12">
          <h2 className="mb-6 text-3xl font-bold">
            Event Highlights
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            {landingPage.highlights.map((item, index) => (
              <div
                key={index}
                className="rounded-xl border bg-white p-5"
              >
                <span
                  className="mb-2 block text-xl"
                  style={{ color: primaryColor }}
                >
                  ✦
                </span>
                <p className="font-medium">{item}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* CUSTOM SECTIONS */}
      {visibleSections.map((section) => (
        <section
          key={section._id}
          className="mx-auto max-w-5xl border-t px-6 py-12"
        >
          <h2 className="mb-5 text-3xl font-bold">
            {section.title}
          </h2>

          <p className="whitespace-pre-wrap leading-8 text-slate-600">
            {section.content}
          </p>
        </section>
      ))}

      {/* BOTTOM REGISTRATION CTA */}
      <section
        className="px-6 py-16 text-center"
        style={{
          backgroundColor: primaryColor,
          color: secondaryColor,
        }}
      >
        <h2 className="text-3xl font-bold">
          Don't Miss This Event!
        </h2>

        <p className="mt-3 opacity-90">
          Reserve your place today.
        </p>

        <button
          onClick={handleRegister}
          className="mt-7 rounded-xl bg-white px-8 py-4 font-bold"
          style={{ color: primaryColor }}
        >
          Register Now
        </button>
      </section>

      <footer className="border-t px-6 py-6 text-center text-sm text-slate-500">
        Powered by Event Management Platform
      </footer>
    </div>
  );
}

export default PublicLandingPage;
