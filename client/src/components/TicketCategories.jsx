
import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Ticket } from 'lucide-react';
import api from '../api/axios';

const emptyForm = {
  name: '',
  description: '',
  price: 0,
  capacity: 1,
};

function TicketCategories({ event, onClose }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get(`/events/${event._id}/tickets`);
      setTickets(response.data.tickets || []);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to fetch ticket categories.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [event._id]);

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setError('');
  };

  const openEditForm = (ticket) => {
    setEditingId(ticket._id);
    setForm({
      name: ticket.name,
      description: ticket.description || '',
      price: ticket.price,
      capacity: ticket.capacity,
    });
    setShowForm(true);
    setError('');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      name: form.name.trim(),
      description: form.description,
      price: Number(form.price),
      capacity: Number(form.capacity),
    };

    try {
      if (editingId) {
        await api.put(
          `/events/${event._id}/tickets/${editingId}`,
          payload
        );
      } else {
        await api.post(`/events/${event._id}/tickets`, payload);
      }

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);

      await fetchTickets();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to save ticket category.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (ticket) => {
    const confirmed = window.confirm(
      `Delete the "${ticket.name}" ticket category?`
    );

    if (!confirmed) return;

    try {
      setError('');
      await api.delete(
        `/events/${event._id}/tickets/${ticket._id}`
      );
      await fetchTickets();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to delete ticket category.'
      );
    }
  };

  const handleToggleActive = async (ticket) => {
    try {
      setError('');

      await api.put(
        `/events/${event._id}/tickets/${ticket._id}`,
        { isActive: !ticket.isActive }
      );

      await fetchTickets();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to update ticket status.'
      );
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
      <div className="my-8 w-full max-w-4xl rounded-2xl bg-white shadow-xl">

        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Ticket Categories
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage tickets for {event.eventName}.
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-5 p-6">

          {/* ERROR */}
          {error && (
            <div className="flex items-center justify-between rounded-xl bg-red-50 p-3 text-sm text-red-600">
              <span>{error}</span>
              <button onClick={() => setError('')}>
                <X size={16} />
              </button>
            </div>
          )}

          {/* ADD BUTTON */}
          {!showForm && (
            <div className="flex justify-end">
              <button
                onClick={openAddForm}
                className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-700"
              >
                <Plus size={17} />
                Add Ticket Category
              </button>
            </div>
          )}

          {/* ADD / EDIT FORM */}
          {showForm && (
            <form
              onSubmit={handleSubmit}
              className="space-y-4 rounded-xl border border-violet-100 bg-violet-50/50 p-5"
            >
              <h3 className="font-semibold text-slate-800">
                {editingId ? 'Edit Ticket Category' : 'New Ticket Category'}
              </h3>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Category Name *
                </label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="e.g. General Admission, VIP, Early Bird"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Description
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="2"
                  placeholder="Describe what this ticket includes..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Total Capacity *
                  </label>
                  <input
                    type="number"
                    name="capacity"
                    value={form.capacity}
                    onChange={handleChange}
                    min="1"
                    step="1"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                    setForm(emptyForm);
                  }}
                  className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600"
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
                      ? 'Update Category'
                      : 'Add Category'}
                </button>
              </div>
            </form>
          )}

          {/* TICKET LIST */}
          {loading ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Loading ticket categories...
            </p>
          ) : tickets.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 py-12 text-center">
              <Ticket size={36} className="mx-auto text-slate-300" />
              <h3 className="mt-3 font-semibold text-slate-800">
                No ticket categories yet
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Add your first ticket category for this event.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Capacity</th>
                    <th className="px-4 py-3">Available</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {tickets.map((ticket) => (
                    <tr key={ticket._id}>
                      <td className="px-4 py-4">
                        <p className="font-semibold text-slate-800">
                          {ticket.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {ticket.description || '—'}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-700">
                        {ticket.price === 0
                          ? 'Free'
                          : `₹${ticket.price}`}
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-700">
                        {ticket.capacity}
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-700">
                        {ticket.available}
                      </td>

                      <td className="px-4 py-4">
                        <button
                          onClick={() => handleToggleActive(ticket)}
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            ticket.isActive
                              ? 'bg-green-100 text-green-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {ticket.isActive ? 'Active' : 'Inactive'}
                        </button>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openEditForm(ticket)}
                            title="Edit category"
                            className="rounded-lg p-2 text-slate-500 hover:bg-violet-50 hover:text-violet-600"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            onClick={() => handleDelete(ticket)}
                            title="Delete category"
                            className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={16} />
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
      </div>
    </div>
  );
}

export default TicketCategories;
