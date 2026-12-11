
import { useEffect, useState } from 'react';
import {
  X,
  Save,
  Eye,
  Globe,
  GlobeLock,
  Plus,
  Pencil,
  Trash2,
  LayoutTemplate,
  Image,
} from 'lucide-react';

import api from '../api/axios';

const initialForm = {
  template: 'modern',
  heading: '',
  subheading: '',
  heroImage: '',
  highlights: '',
  theme: {
    primaryColor: '#2563EB',
    secondaryColor: '#FFFFFF',
    backgroundColor: '#FFFFFF',
    fontFamily: 'Arial',
  },
};

const sectionTypes = [
  'about',
  'schedule',
  'speakers',
  'sponsors',
  'venue',
  'faqs',
  'contact',
  'highlights',
];

function LandingPageBuilder({ event, onClose }) {
  const [form, setForm] = useState(initialForm);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isPublished, setIsPublished] = useState(false);

  const [sectionForm, setSectionForm] = useState({
    sectionType: 'about',
    title: '',
    content: '',
    isVisible: true,
  });

  const [editingSectionId, setEditingSectionId] = useState(null);
  const [preview, setPreview] = useState(null);

  const eventId = event._id;

  // LOAD LANDING PAGE
  const fetchLandingPage = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get(
        `/events/${eventId}/landing-page`
      );

      const page = response.data.landingPage || {};

      setForm({
        template: page.template || 'modern',
        heading: page.heading || '',
        subheading: page.subheading || '',
        heroImage: page.heroImage || '',
        highlights: (page.highlights || []).join('\n'),
        theme: {
          primaryColor:
            page.theme?.primaryColor || '#2563EB',
          secondaryColor:
            page.theme?.secondaryColor || '#FFFFFF',
          backgroundColor:
            page.theme?.backgroundColor || '#FFFFFF',
          fontFamily:
            page.theme?.fontFamily || 'Arial',
        },
      });

      setSections(page.sections || []);
      setIsPublished(page.isPublished || false);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load landing page.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLandingPage();
  }, [eventId]);

  // HANDLE MAIN FORM CHANGES
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name.startsWith('theme.')) {
      const field = name.split('.')[1];

      setForm((previous) => ({
        ...previous,
        theme: {
          ...previous.theme,
          [field]: value,
        },
      }));
    } else {
      setForm((previous) => ({
        ...previous,
        [name]: value,
      }));
    }
  };

  // SAVE LANDING PAGE
  const handleSave = async () => {
    if (!form.heading.trim()) {
      setError('Please enter a landing page heading.');
      return false;
    }

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const payload = {
        template: form.template,
        heading: form.heading.trim(),
        subheading: form.subheading.trim(),
        heroImage: form.heroImage.trim(),
        highlights: form.highlights
          .split('\n')
          .map((item) => item.trim())
          .filter(Boolean),
        theme: form.theme,
      };

      const response = await api.put(
        `/events/${eventId}/landing-page`,
        payload
      );

      const page = response.data.landingPage;

      setSections(page.sections || []);
      setIsPublished(page.isPublished || false);
      setSuccess('Landing page saved successfully.');

      return true;

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to save landing page.'
      );

      return false;

    } finally {
      setSaving(false);
    }
  };

  // ADD OR UPDATE SECTION
  const handleSectionSubmit = async (e) => {
    e.preventDefault();

    if (!sectionForm.title.trim()) {
      setError('Please enter a section title.');
      return;
    }

    try {
      setError('');
      setSuccess('');

      const payload = {
        ...sectionForm,
        title: sectionForm.title.trim(),
        content: sectionForm.content.trim(),
        order: editingSectionId
          ? sections.findIndex(
              (item) => item._id === editingSectionId
            )
          : sections.length,
      };

      if (editingSectionId) {
        await api.put(
          `/events/${eventId}/landing-page/sections/${editingSectionId}`,
          payload
        );

        setSuccess('Section updated successfully.');
      } else {
        await api.post(
          `/events/${eventId}/landing-page/sections`,
          payload
        );

        setSuccess('Section added successfully.');
      }

      setSectionForm({
        sectionType: 'about',
        title: '',
        content: '',
        isVisible: true,
      });

      setEditingSectionId(null);

      await fetchLandingPage();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to save section.'
      );
    }
  };

  // EDIT SECTION
  const handleEditSection = (section) => {
    setEditingSectionId(section._id);

    setSectionForm({
      sectionType: section.sectionType,
      title: section.title,
      content: section.content || '',
      isVisible: section.isVisible,
    });
  };

  // DELETE SECTION
  const handleDeleteSection = async (sectionId) => {
    if (!window.confirm('Delete this section?')) return;

    try {
      setError('');

      await api.delete(
        `/events/${eventId}/landing-page/sections/${sectionId}`
      );

      setSuccess('Section deleted successfully.');

      if (editingSectionId === sectionId) {
        setEditingSectionId(null);
        setSectionForm({
          sectionType: 'about',
          title: '',
          content: '',
          isVisible: true,
        });
      }

      await fetchLandingPage();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to delete section.'
      );
    }
  };

  // PREVIEW LANDING PAGE
  const handlePreview = async () => {
    try {
      setError('');

      // Save current edits before fetching the preview.
      const saved = await handleSave();

      if (!saved) return;

      const response = await api.get(
        `/events/${eventId}/landing-page/preview`
      );

      setPreview(response.data);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to generate preview.'
      );
    }
  };

  // PUBLISH LANDING PAGE
  const handlePublish = async () => {
    const saved = await handleSave();

    if (!saved) return;

    try {
      setPublishing(true);
      setError('');
      setSuccess('');

      const response = await api.put(
        `/events/${eventId}/landing-page/publish`
      );

      setIsPublished(response.data.isPublished);
      setSuccess('Landing page published successfully.');

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to publish landing page.'
      );
    } finally {
      setPublishing(false);
    }
  };

  // UNPUBLISH LANDING PAGE
  const handleUnpublish = async () => {
    try {
      setPublishing(true);
      setError('');
      setSuccess('');

      const response = await api.put(
        `/events/${eventId}/landing-page/unpublish`
      );

      setIsPublished(response.data.isPublished);
      setSuccess('Landing page unpublished successfully.');

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to unpublish landing page.'
      );
    } finally {
      setPublishing(false);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
        <div className="rounded-xl bg-white p-8">
          Loading landing page...
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-3 sm:p-6">
      <div className="flex max-h-[95vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

        {/* HEADER */}
        <div className="flex items-center justify-between border-b px-5 py-4 sm:px-7">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Landing Page Builder
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {event.eventName}
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={21} />
          </button>
        </div>

        {/* MESSAGES */}
        {error && (
          <div className="mx-5 mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 sm:mx-7">
            {error}
          </div>
        )}

        {success && (
          <div className="mx-5 mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700 sm:mx-7">
            {success}
          </div>
        )}

        {/* EDITOR */}
        <div className="flex-1 space-y-7 overflow-y-auto p-5 sm:p-7">

          {/* BASIC DETAILS */}
          <section>
            <div className="mb-4 flex items-center gap-2">
              <LayoutTemplate size={19} className="text-violet-600" />
              <h3 className="font-semibold text-slate-900">
                Page Design
              </h3>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Template
                </label>

                <select
                  name="template"
                  value={form.template}
                  onChange={handleChange}
                  className="w-full rounded-xl border p-3 text-sm"
                >
                  <option value="modern">Modern</option>
                  <option value="classic">Classic</option>
                  <option value="minimal">Minimal</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Font Family
                </label>

                <select
                  name="theme.fontFamily"
                  value={form.theme.fontFamily}
                  onChange={handleChange}
                  className="w-full rounded-xl border p-3 text-sm"
                >
                  <option value="Arial">Arial</option>
                  <option value="Georgia">Georgia</option>
                  <option value="Verdana">Verdana</option>
                  <option value="Trebuchet MS">Trebuchet MS</option>
                </select>
              </div>

            </div>
          </section>

          {/* HERO CONTENT */}
          <section>
            <h3 className="mb-4 font-semibold text-slate-900">
              Hero Section
            </h3>

            <div className="space-y-4">

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Main Heading *
                </label>

                <input
                  name="heading"
                  value={form.heading}
                  onChange={handleChange}
                  placeholder="Tech Innovation Summit 2027"
                  className="w-full rounded-xl border p-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Subheading
                </label>

                <textarea
                  name="subheading"
                  value={form.subheading}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Describe what makes your event special..."
                  className="w-full rounded-xl border p-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-medium">
                  <Image size={16} />
                  Hero Image URL
                </label>

                <input
                  type="url"
                  name="heroImage"
                  value={form.heroImage}
                  onChange={handleChange}
                  placeholder="https://example.com/event-banner.jpg"
                  className="w-full rounded-xl border p-3 text-sm"
                />

                {form.heroImage && (
                  <img
                    src={form.heroImage}
                    alt="Hero preview"
                    className="mt-3 h-44 w-full rounded-xl object-cover"
                  />
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Event Highlights
                </label>

                <textarea
                  name="highlights"
                  value={form.highlights}
                  onChange={handleChange}
                  rows={5}
                  placeholder={'AI and Machine Learning\nWeb Development\nCloud Computing'}
                  className="w-full rounded-xl border p-3 text-sm"
                />

                <p className="mt-1 text-xs text-slate-400">
                  Enter one highlight per line.
                </p>
              </div>

            </div>
          </section>

          {/* THEME CUSTOMIZATION */}
          <section>
            <h3 className="mb-4 font-semibold text-slate-900">
              Theme Customization
            </h3>

            <div className="grid gap-4 sm:grid-cols-3">

              {[
                ['Primary Color', 'primaryColor'],
                ['Secondary Color', 'secondaryColor'],
                ['Background Color', 'backgroundColor'],
              ].map(([label, field]) => (
                <div key={field}>
                  <label className="mb-2 block text-sm font-medium">
                    {label}
                  </label>

                  <div className="flex items-center gap-3 rounded-xl border p-2">
                    <input
                      type="color"
                      name={`theme.${field}`}
                      value={form.theme[field]}
                      onChange={handleChange}
                      className="h-9 w-12 cursor-pointer"
                    />

                    <span className="text-sm text-slate-600">
                      {form.theme[field]}
                    </span>
                  </div>
                </div>
              ))}

            </div>
          </section>

          {/* CUSTOM SECTIONS */}
          <section>
            <div className="mb-4">
              <h3 className="font-semibold text-slate-900">
                Landing Page Sections
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Add information such as schedule, speakers, FAQs and sponsors.
              </p>
            </div>

            <form
              onSubmit={handleSectionSubmit}
              className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4"
            >
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Section Type
                </label>

                <select
                  value={sectionForm.sectionType}
                  onChange={(e) =>
                    setSectionForm({
                      ...sectionForm,
                      sectionType: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border bg-white p-3 text-sm"
                >
                  {sectionTypes.map((type) => (
                    <option key={type} value={type}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Section Title
                </label>

                <input
                  value={sectionForm.title}
                  onChange={(e) =>
                    setSectionForm({
                      ...sectionForm,
                      title: e.target.value,
                    })
                  }
                  placeholder="About the Event"
                  required
                  className="w-full rounded-lg border bg-white p-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Section Content
                </label>

                <textarea
                  value={sectionForm.content}
                  onChange={(e) =>
                    setSectionForm({
                      ...sectionForm,
                      content: e.target.value,
                    })
                  }
                  rows={4}
                  placeholder="Enter section information..."
                  className="w-full rounded-lg border bg-white p-3 text-sm"
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={sectionForm.isVisible}
                  onChange={(e) =>
                    setSectionForm({
                      ...sectionForm,
                      isVisible: e.target.checked,
                    })
                  }
                />
                Show this section on the public page
              </label>

              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
                >
                  {editingSectionId ? (
                    <Pencil size={16} />
                  ) : (
                    <Plus size={16} />
                  )}

                  {editingSectionId ? 'Update Section' : 'Add Section'}
                </button>

                {editingSectionId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSectionId(null);
                      setSectionForm({
                        sectionType: 'about',
                        title: '',
                        content: '',
                        isVisible: true,
                      });
                    }}
                    className="rounded-lg border px-4 py-2.5 text-sm"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>

            <div className="mt-4 space-y-3">
              {sections.length === 0 ? (
                <p className="rounded-lg border border-dashed p-5 text-center text-sm text-slate-400">
                  No custom sections added yet.
                </p>
              ) : (
                sections.map((section) => (
                  <div
                    key={section._id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-slate-800">
                        {section.title}
                      </p>

                      <p className="mt-1 text-xs capitalize text-slate-500">
                        {section.sectionType} ·{' '}
                        {section.isVisible ? 'Visible' : 'Hidden'}
                      </p>
                    </div>

                    <div className="flex gap-1">
                      <button
                        onClick={() => handleEditSection(section)}
                        title="Edit section"
                        className="rounded-lg p-2 text-slate-500 hover:bg-violet-50 hover:text-violet-600"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        onClick={() => handleDeleteSection(section._id)}
                        title="Delete section"
                        className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* PUBLISH STATUS */}
          <section className="rounded-xl border p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-slate-900">
                  Publishing Status
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {isPublished
                    ? 'Your landing page is published.'
                    : 'Your landing page is not published yet.'}
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  isPublished
                    ? 'bg-green-100 text-green-700'
                    : 'bg-amber-100 text-amber-700'
                }`}
              >
                {isPublished ? 'Published' : 'Draft'}
              </span>
            </div>
          </section>

        </div>

        {/* FOOTER ACTIONS */}
        <div className="flex flex-wrap justify-between gap-3 border-t bg-white px-5 py-4 sm:px-7">

          <button
            onClick={handlePreview}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Eye size={17} />
            Preview
          </button>

          <div className="flex flex-wrap gap-2">

            {isPublished && (
              <button
                onClick={handleUnpublish}
                disabled={publishing}
                className="flex items-center gap-2 rounded-xl border border-amber-200 px-4 py-3 text-sm font-semibold text-amber-700 hover:bg-amber-50 disabled:opacity-50"
              >
                <GlobeLock size={17} />
                Unpublish
              </button>
            )}

            <button
              onClick={handleSave}
              disabled={saving || publishing}
              className="flex items-center gap-2 rounded-xl border border-violet-200 px-4 py-3 text-sm font-semibold text-violet-700 hover:bg-violet-50 disabled:opacity-50"
            >
              <Save size={17} />
              {saving ? 'Saving...' : 'Save'}
            </button>

            <button
              onClick={handlePublish}
              disabled={saving || publishing}
              className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50"
            >
              <Globe size={17} />
              {publishing ? 'Publishing...' : 'Publish'}
            </button>

          </div>
        </div>
      </div>

      {/* PREVIEW MODAL */}
      {preview && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-3 sm:p-6">
          <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white">

            <div className="flex items-center justify-between border-b p-4">
              <h3 className="font-bold text-slate-900">
                Landing Page Preview
              </h3>

              <button
                onClick={() => setPreview(null)}
                className="rounded-lg p-2 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div
              className="overflow-y-auto"
              style={{
                backgroundColor:
                  preview.landingPage.theme?.backgroundColor || '#FFFFFF',
                fontFamily:
                  preview.landingPage.theme?.fontFamily || 'Arial',
              }}
            >
              <div
                className="p-8 text-center"
                style={{
                  backgroundColor:
                    preview.landingPage.theme?.primaryColor || '#2563EB',
                  color:
                    preview.landingPage.theme?.secondaryColor || '#FFFFFF',
                }}
              >
                {preview.landingPage.heroImage && (
                  <img
                    src={preview.landingPage.heroImage}
                    alt="Event"
                    className="mx-auto mb-6 max-h-64 w-full rounded-xl object-cover"
                  />
                )}

                <p className="mb-2 text-sm opacity-80">
                  {preview.event.eventName}
                </p>

                <h1 className="text-3xl font-bold">
                  {preview.landingPage.heading}
                </h1>

                <p className="mx-auto mt-4 max-w-2xl">
                  {preview.landingPage.subheading}
                </p>
              </div>

              {preview.landingPage.highlights?.length > 0 && (
                <section className="p-8">
                  <h2 className="mb-4 text-xl font-bold">
                    Event Highlights
                  </h2>

                  <ul className="list-inside list-disc space-y-2">
                    {preview.landingPage.highlights.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </section>
              )}

              {preview.landingPage.sections?.map((section) => (
                <section
                  key={section._id}
                  className="border-t p-8"
                >
                  <h2 className="mb-3 text-xl font-bold">
                    {section.title}
                  </h2>

                  <p className="whitespace-pre-wrap text-slate-600">
                    {section.content}
                  </p>
                </section>
              ))}
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

export default LandingPageBuilder;
