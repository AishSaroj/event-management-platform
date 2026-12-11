
import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  Pencil,
  Save,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  ClipboardList,
  X,
  CheckCircle2,
  Type,
  Mail,
  Phone,
  Hash,
  AlignLeft,
  List,
  CheckSquare,
  RefreshCw
} from 'lucide-react';

import api from './api/axios';

const fieldTypes = [
  { value: 'text', label: 'Short Text', icon: Type },
  { value: 'email', label: 'Email', icon: Mail },
  { value: 'number', label: 'Number', icon: Hash },
  { value: 'phone', label: 'Phone', icon: Phone },
  { value: 'textarea', label: 'Long Text', icon: AlignLeft },
  { value: 'dropdown', label: 'Dropdown', icon: List },
  { value: 'checkbox', label: 'Checkbox', icon: CheckSquare }
];

const emptyField = {
  label: '',
  fieldKey: '',
  fieldType: 'text',
  placeholder: '',
  required: false,
  options: [],
  order: 0
};

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || fallback;

const getEventList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.events)) return data.events;
  if (Array.isArray(data.data)) return data.data;
  return [];
};

const makeFieldKey = (label) =>
  label
    .trim()
    .replace(/[^a-zA-Z0-9 ]/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .map((word, index) =>
      index === 0
        ? word.charAt(0).toLowerCase() + word.slice(1)
        : word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join('');

export default function Registrations() {
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('');

  const [form, setForm] = useState(null);
  const [formExists, setFormExists] = useState(false);

  const [title, setTitle] = useState('Event Registration Form');
  const [description, setDescription] = useState('');

  const [field, setField] = useState(emptyField);
  const [editingFieldId, setEditingFieldId] = useState(null);
  const [optionsText, setOptionsText] = useState('');

  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadingForm, setLoadingForm] = useState(false);
  const [savingForm, setSavingForm] = useState(false);
  const [savingField, setSavingField] = useState(false);

  const [showPreview, setShowPreview] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const sortedFields = useMemo(
    () =>
      [...(form?.fields || [])].sort(
        (a, b) => (a.order || 0) - (b.order || 0)
      ),
    [form]
  );

  const selectedEvent = events.find(
    (event) => event._id === selectedEventId
  );

  // FETCH EVENTS
  const fetchEvents = async () => {
    try {
      setLoadingEvents(true);
      setError('');

      const response = await api.get('/events');
      const eventList = getEventList(response.data);

      setEvents(eventList);

      if (eventList.length > 0) {
        setSelectedEventId((current) =>
          eventList.some((event) => event._id === current)
            ? current
            : eventList[0]._id
        );
      } else {
        setSelectedEventId('');
        setForm(null);
        setFormExists(false);
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to fetch events.'));
    } finally {
      setLoadingEvents(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // RESET FIELD EDITOR
  const resetField = () => {
    setField({
      ...emptyField,
      order: form?.fields?.length || 0
    });
    setOptionsText('');
    setEditingFieldId(null);
  };

  // FETCH REGISTRATION FORM
  const fetchForm = async () => {
    if (!selectedEventId) return;

    try {
      setLoadingForm(true);
      setError('');
      setMessage('');

      const response = await api.get(
        `/events/${selectedEventId}/registration-form`
      );

      const fetchedForm = response.data.form;

      setForm(fetchedForm);
      setFormExists(true);
      setTitle(fetchedForm.title || 'Event Registration Form');
      setDescription(fetchedForm.description || '');
    } catch (err) {
      if (err.response?.status === 404) {
        setForm({
          fields: [],
          isActive: true
        });
        setFormExists(false);
        setTitle('Event Registration Form');
        setDescription('');
      } else {
        setError(
          getErrorMessage(err, 'Unable to fetch registration form.')
        );
        setForm(null);
        setFormExists(false);
      }
    } finally {
      setLoadingForm(false);
      resetField();
    }
  };

  useEffect(() => {
    fetchForm();
  }, [selectedEventId]);

  // SAVE FORM DETAILS
  const saveForm = async () => {
    if (!selectedEventId) return;

    if (!title.trim()) {
      setError('Please enter a form title.');
      return;
    }

    try {
      setSavingForm(true);
      setError('');
      setMessage('');

      let response;

      if (formExists) {
        response = await api.put(
          `/events/${selectedEventId}/registration-form`,
          {
            title: title.trim(),
            description: description.trim()
          }
        );
      } else {
        response = await api.post(
          `/events/${selectedEventId}/registration-form`,
          {
            title: title.trim(),
            description: description.trim()
          }
        );

        setFormExists(true);
      }

      setForm(response.data.form);

      setMessage(
        response.data.message || 'Registration form saved successfully.'
      );
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to save registration form.'));
    } finally {
      setSavingForm(false);
    }
  };

  // ADD OR UPDATE FIELD
  const saveField = async (event) => {
    event.preventDefault();

    if (!formExists) {
      setError('Save the registration form before adding fields.');
      return;
    }

    if (!field.label.trim()) {
      setError('Please enter a field label.');
      return;
    }

    const fieldKey = field.fieldKey.trim() || makeFieldKey(field.label);

    if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(fieldKey)) {
      setError(
        'Field key must start with a letter and contain only letters, numbers and underscores.'
      );
      return;
    }

    const options =
      field.fieldType === 'dropdown'
        ? optionsText
            .split('\n')
            .map((option) => option.trim())
            .filter(Boolean)
        : [];

    if (field.fieldType === 'dropdown' && options.length === 0) {
      setError('Please add at least one dropdown option.');
      return;
    }

    const payload = {
      label: field.label.trim(),
      fieldKey,
      fieldType: field.fieldType,
      placeholder: field.placeholder.trim(),
      required: field.required,
      options,
      order: field.order
    };

    try {
      setSavingField(true);
      setError('');
      setMessage('');

      let response;

      if (editingFieldId) {
        response = await api.put(
          `/events/${selectedEventId}/registration-form/fields/${editingFieldId}`,
          payload
        );

        setForm((current) => ({
          ...current,
          fields: current.fields.map((item) =>
            item._id === editingFieldId
              ? response.data.field
              : item
          )
        }));

        setMessage('Field updated successfully.');
      } else {
        response = await api.post(
          `/events/${selectedEventId}/registration-form/fields`,
          payload
        );

        setForm(response.data.form);
        setMessage('Field added successfully.');
      }

      resetField();
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to save field.'));
    } finally {
      setSavingField(false);
    }
  };

  // EDIT FIELD
  const editField = (item) => {
    setEditingFieldId(item._id);

    setField({
      label: item.label || '',
      fieldKey: item.fieldKey || '',
      fieldType: item.fieldType || 'text',
      placeholder: item.placeholder || '',
      required: item.required || false,
      options: item.options || [],
      order: item.order || 0
    });

    setOptionsText((item.options || []).join('\n'));

    setError('');
    setMessage('');
  };

  // DELETE FIELD
  const deleteField = async (fieldId) => {
    if (!window.confirm('Are you sure you want to delete this field?')) {
      return;
    }

    try {
      setError('');
      setMessage('');

      await api.delete(
        `/events/${selectedEventId}/registration-form/fields/${fieldId}`
      );

      setForm((current) => ({
        ...current,
        fields: current.fields.filter(
          (item) => item._id !== fieldId
        )
      }));

      if (editingFieldId === fieldId) {
        resetField();
      }

      setMessage('Field deleted successfully.');
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to delete field.'));
    }
  };

  // ACTIVATE / DEACTIVATE FORM
  const toggleFormStatus = async () => {
    if (!formExists) return;

    try {
      setError('');
      setMessage('');

      const response = await api.put(
        `/events/${selectedEventId}/registration-form`,
        {
          isActive: !form.isActive
        }
      );

      setForm(response.data.form);

      setMessage(
        response.data.message || 'Form status updated successfully.'
      );
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to update form status.'));
    }
  };

  // RENDER PREVIEW FIELD
  const renderPreviewField = (item) => {
    const commonClasses =
      'w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500';

    switch (item.fieldType) {
      case 'textarea':
        return (
          <textarea
            className={commonClasses}
            placeholder={item.placeholder || ''}
            rows={3}
            disabled
          />
        );

      case 'dropdown':
        return (
          <select className={commonClasses} disabled>
            <option value="">Select an option</option>
            {(item.options || []).map((option, index) => (
              <option key={index} value={option}>
                {option}
              </option>
            ))}
          </select>
        );

      case 'checkbox':
        return (
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input type="checkbox" disabled />
            {item.label}
            {item.required && (
              <span className="text-red-500">*</span>
            )}
          </label>
        );

      default:
        return (
          <input
            type={item.fieldType === 'phone' ? 'tel' : item.fieldType}
            className={commonClasses}
            placeholder={item.placeholder || ''}
            disabled
          />
        );
    }
  };

  if (loadingEvents) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">

      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Registrations
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Build and manage registration forms for your events.
          </p>
        </div>

        <button
          onClick={fetchEvents}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* NOTIFICATIONS */}
      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
          <button
            onClick={() => setError('')}
            className="ml-auto"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {message && (
        <div className="flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          {message}
          <button
            onClick={() => setMessage('')}
            className="ml-auto"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* NO EVENTS */}
      {events.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white px-6 py-16 text-center">
          <ClipboardList className="mx-auto h-12 w-12 text-gray-300" />

          <h2 className="mt-4 text-lg font-semibold text-gray-900">
            No events found
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Create an event first to build its registration form.
          </p>
        </div>
      ) : (
        <>
          {/* EVENT SELECTOR */}
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Select Event
            </label>

            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 sm:max-w-xl"
            >
              {events.map((event) => (
                <option key={event._id} value={event._id}>
                  {event.eventName || event.title || 'Untitled Event'}
                </option>
              ))}
            </select>

            {selectedEvent && (
              <p className="mt-2 text-xs text-gray-500">
                Managing the registration form for{' '}
                <strong>
                  {selectedEvent.eventName || selectedEvent.title}
                </strong>
              </p>
            )}
          </div>

          {loadingForm ? (
            <div className="flex min-h-[300px] items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
            </div>
          ) : (
            <>
              {/* FORM DETAILS */}
              <div className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
                <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">
                      Form Details
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      Set the title and description attendees will see.
                    </p>
                  </div>

                  {formExists && (
                    <span
                      className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                        form.isActive
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {form.isActive ? 'Active' : 'Inactive'}
                    </span>
                  )}
                </div>

                <div className="grid gap-5">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Form Title
                    </label>

                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Enter form title"
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Description
                    </label>

                    <textarea
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Tell attendees what information you need..."
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    onClick={saveForm}
                    disabled={savingForm}
                    className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                  >
                    {savingForm ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Save size={16} />
                    )}

                    {formExists ? 'Save Changes' : 'Create Form'}
                  </button>

                  {formExists && (
                    <button
                      onClick={toggleFormStatus}
                      className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                      {form.isActive ? (
                        <EyeOff size={16} />
                      ) : (
                        <Eye size={16} />
                      )}

                      {form.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  )}

                  {formExists && (
                    <button
                      onClick={() => setShowPreview(!showPreview)}
                      className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                      <Eye size={16} />
                      {showPreview ? 'Hide Preview' : 'Show Preview'}
                    </button>
                  )}
                </div>
              </div>

              {/* BUILDER + LIVE PREVIEW */}
              {formExists && (
                <div
                  className={`grid grid-cols-1 items-start gap-6 ${
                    showPreview ? 'xl:grid-cols-2' : 'xl:grid-cols-1'
                  }`}
                >
                  {/* LEFT: FORM BUILDER */}
                  <div className="space-y-6">

                    {/* FIELDS LIST */}
                    <div className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
                      <div className="mb-5 flex items-center justify-between gap-3">
                        <div>
                          <h2 className="text-lg font-bold text-gray-900">
                            Form Fields
                          </h2>

                          <p className="mt-1 text-sm text-gray-500">
                            {sortedFields.length} field(s) added
                          </p>
                        </div>

                        <button
                          onClick={resetField}
                          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                        >
                          <Plus size={16} />
                          Add Field
                        </button>
                      </div>

                      {sortedFields.length === 0 ? (
                        <div className="rounded-lg border border-dashed border-gray-300 px-4 py-12 text-center">
                          <ClipboardList className="mx-auto h-10 w-10 text-gray-300" />

                          <h3 className="mt-3 font-semibold text-gray-800">
                            No fields added yet
                          </h3>

                          <p className="mt-1 text-sm text-gray-500">
                            Start building your form by adding a field.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {sortedFields.map((item, index) => {
                            const TypeIcon =
                              fieldTypes.find(
                                (type) => type.value === item.fieldType
                              )?.icon || Type;

                            return (
                              <div
                                key={item._id}
                                className="flex flex-col justify-between gap-3 rounded-lg border border-gray-200 p-4 sm:flex-row sm:items-center"
                              >
                                <div className="flex min-w-0 items-start gap-3">
                                  <div className="rounded-lg bg-indigo-50 p-2.5 text-indigo-600">
                                    <TypeIcon size={19} />
                                  </div>

                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <h3 className="font-semibold text-gray-900">
                                        {index + 1}. {item.label}
                                      </h3>

                                      {item.required && (
                                        <span className="rounded bg-red-50 px-2 py-0.5 text-xs text-red-600">
                                          Required
                                        </span>
                                      )}
                                    </div>

                                    <p className="mt-1 text-xs text-gray-500">
                                      {item.fieldType} · {item.fieldKey}
                                    </p>

                                    {item.fieldType === 'dropdown' && (
                                      <p className="mt-1 text-xs text-gray-500">
                                        Options: {(item.options || []).join(', ')}
                                      </p>
                                    )}
                                  </div>
                                </div>

                                <div className="flex shrink-0 gap-2">
                                  <button
                                    onClick={() => editField(item)}
                                    title="Edit field"
                                    className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 hover:text-indigo-600"
                                  >
                                    <Pencil size={16} />
                                  </button>

                                  <button
                                    onClick={() => deleteField(item._id)}
                                    title="Delete field"
                                    className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-red-50 hover:text-red-600"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* FIELD EDITOR */}
                    <div className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
                      <div className="mb-5 flex items-center justify-between">
                        <div>
                          <h2 className="text-lg font-bold text-gray-900">
                            {editingFieldId ? 'Edit Field' : 'Add New Field'}
                          </h2>

                          <p className="mt-1 text-sm text-gray-500">
                            Configure your field properties.
                          </p>
                        </div>

                        {editingFieldId && (
                          <button
                            onClick={resetField}
                            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                          >
                            <X size={18} />
                          </button>
                        )}
                      </div>

                      <form onSubmit={saveField} className="space-y-4">
                        <div>
                          <label className="mb-2 block text-sm font-medium text-gray-700">
                            Field Label *
                          </label>

                          <input
                            type="text"
                            value={field.label}
                            onChange={(e) => {
                              const value = e.target.value;

                              setField((current) => ({
                                ...current,
                                label: value,
                                fieldKey: editingFieldId
                                  ? current.fieldKey
                                  : makeFieldKey(value)
                              }));
                            }}
                            placeholder="e.g. Full Name"
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                            required
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-medium text-gray-700">
                            Field Key *
                          </label>

                          <input
                            type="text"
                            value={field.fieldKey}
                            onChange={(e) =>
                              setField((current) => ({
                                ...current,
                                fieldKey: e.target.value
                              }))
                            }
                            placeholder="e.g. fullName"
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                            required
                          />

                          <p className="mt-1 text-xs text-gray-400">
                            Used internally to store attendee responses.
                          </p>
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-medium text-gray-700">
                            Field Type *
                          </label>

                          <select
                            value={field.fieldType}
                            onChange={(e) =>
                              setField((current) => ({
                                ...current,
                                fieldType: e.target.value
                              }))
                            }
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                          >
                            {fieldTypes.map((type) => (
                              <option key={type.value} value={type.value}>
                                {type.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        {field.fieldType !== 'checkbox' && (
                          <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                              Placeholder
                            </label>

                            <input
                              type="text"
                              value={field.placeholder}
                              onChange={(e) =>
                                setField((current) => ({
                                  ...current,
                                  placeholder: e.target.value
                                }))
                              }
                              placeholder="Enter placeholder text"
                              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                            />
                          </div>
                        )}

                        {field.fieldType === 'dropdown' && (
                          <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                              Dropdown Options *
                            </label>

                            <textarea
                              rows={4}
                              value={optionsText}
                              onChange={(e) => setOptionsText(e.target.value)}
                              placeholder={'Option 1\nOption 2\nOption 3'}
                              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                            />

                            <p className="mt-1 text-xs text-gray-400">
                              Enter one option per line.
                            </p>
                          </div>
                        )}

                        <label className="flex cursor-pointer items-center gap-3 rounded-lg bg-gray-50 p-3">
                          <input
                            type="checkbox"
                            checked={field.required}
                            onChange={(e) =>
                              setField((current) => ({
                                ...current,
                                required: e.target.checked
                              }))
                            }
                            className="h-4 w-4 accent-indigo-600"
                          />

                          <span className="text-sm font-medium text-gray-700">
                            This field is required
                          </span>
                        </label>

                        <div className="flex gap-2 pt-2">
                          <button
                            type="submit"
                            disabled={savingField}
                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                          >
                            {savingField ? (
                              <Loader2 size={16} className="animate-spin" />
                            ) : (
                              <Save size={16} />
                            )}

                            {editingFieldId ? 'Update Field' : 'Add Field'}
                          </button>

                          {editingFieldId && (
                            <button
                              type="button"
                              onClick={resetField}
                              className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </form>
                    </div>
                  </div>

                  {/* RIGHT: LIVE PREVIEW */}
                  {showPreview && (
                    <div className="xl:sticky xl:top-6">
                      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
                        <div className="mb-6 flex items-center justify-between border-b border-gray-200 pb-4">
                          <div>
                            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-indigo-600">
                              Live Preview
                            </p>

                            <h2 className="text-lg font-bold text-gray-900">
                              Registration Form
                            </h2>
                          </div>

                          <Eye size={20} className="text-indigo-600" />
                        </div>

                        <div className="rounded-lg border border-gray-100 bg-gray-50 p-4 sm:p-5">
                          <div className="mb-6">
                            <h3 className="text-xl font-bold text-gray-900">
                              {title || 'Event Registration Form'}
                            </h3>

                            {description && (
                              <p className="mt-2 text-sm leading-relaxed text-gray-500">
                                {description}
                              </p>
                            )}

                            {selectedEvent && (
                              <p className="mt-3 text-xs font-medium text-indigo-600">
                                {selectedEvent.eventName || selectedEvent.title}
                              </p>
                            )}
                          </div>

                          {sortedFields.length === 0 ? (
                            <div className="rounded-lg border border-dashed border-gray-300 bg-white px-4 py-10 text-center">
                              <ClipboardList className="mx-auto h-9 w-9 text-gray-300" />

                              <p className="mt-3 text-sm font-medium text-gray-700">
                                Your form is empty
                              </p>

                              <p className="mt-1 text-xs text-gray-500">
                                Add fields using the builder to see them here.
                              </p>
                            </div>
                          ) : (
                            <div className="space-y-5">
                              {sortedFields.map((item) => (
                                <div key={item._id}>
                                  {item.fieldType !== 'checkbox' && (
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                      {item.label}

                                      {item.required && (
                                        <span className="ml-1 text-red-500">
                                          *
                                        </span>
                                      )}
                                    </label>
                                  )}

                                  {renderPreviewField(item)}
                                </div>
                              ))}
                            </div>
                          )}

                          <button
                            type="button"
                            disabled
                            className="mt-6 w-full cursor-not-allowed rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white opacity-90"
                          >
                            Submit Registration
                          </button>

                          <p className="mt-4 text-center text-xs text-gray-400">
                            Preview only. Form submission is available on the public registration page.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
