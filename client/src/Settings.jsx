
import { useEffect, useState } from 'react';
import {
  Building2,
  Mail,
  Phone,
  Globe,
  Save,
  Loader2,
  FileText,
} from 'lucide-react';

import api from './api/axios';

function Settings() {
  const [formData, setFormData] = useState({
    organizationName: '',
    email: '',
    phone: '',
    website: '',
    description: '',
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Fetch organization profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await api.get('/organization/profile');

        const organization =
          response.data.organization || response.data;

        setFormData({
          organizationName: organization.organizationName || '',
          email: organization.email || '',
          phone: organization.phone || '',
          website: organization.website || '',
          description: organization.description || '',
        });

      } catch (err) {
        console.error('Profile Fetch Error:', err);
        console.error('Server Response:', err.response?.data);

        setError(
          err.response?.data?.message ||
          err.message ||
          'Unable to load organization profile.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setSuccess('');
    setError('');
  };

  // Update organization profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const response = await api.put(
        '/organization/profile',
        formData
      );

      const updatedOrganization =
        response.data.organization || formData;

      const existingOrganization = JSON.parse(
        localStorage.getItem('organization') || '{}'
      );

      const updatedData = {
        ...existingOrganization,
        ...updatedOrganization,
      };

      localStorage.setItem(
        'organization',
        JSON.stringify(updatedData)
      );

      setFormData({
        organizationName: updatedData.organizationName || '',
        email: updatedData.email || '',
        phone: updatedData.phone || '',
        website: updatedData.website || '',
        description: updatedData.description || '',
      });

      setSuccess(
        response.data.message ||
        'Organization profile updated successfully!'
      );

    } catch (err) {
      console.error('Settings Update Error:', err);
      console.error('Server Response:', err.response?.data);
      console.error('HTTP Status:', err.response?.status);

      setError(
        err.response?.data?.message ||
        err.message ||
        'Unable to update organization profile.'
      );

    } finally {
      setSaving(false);
    }
  };

  const fields = [
    {
      name: 'organizationName',
      label: 'Organization Name',
      icon: Building2,
      type: 'text',
      placeholder: 'Enter organization name',
    },
    {
      name: 'email',
      label: 'Organization Email',
      icon: Mail,
      type: 'email',
      placeholder: 'Enter organization email',
    },
    {
      name: 'phone',
      label: 'Phone Number',
      icon: Phone,
      type: 'tel',
      placeholder: 'Enter phone number',
    },
    {
      name: 'website',
      label: 'Website',
      icon: Globe,
      type: 'url',
      placeholder: 'https://example.com',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500">
        <Loader2 className="mr-2 animate-spin" size={20} />
        Loading organization profile...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">

      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Organization Settings
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Manage your organization's information and contact details.
        </p>
      </div>

      {/* Organization Profile Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-100 p-6">
          <div className="flex items-center gap-4">

            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
              <Building2 size={27} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">
                Organization Profile
              </h2>

              <p className="text-sm text-slate-500">
                Update your organization details.
              </p>
            </div>

          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 p-6">

          {/* Error Message */}
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
              {success}
            </div>
          )}

          {/* Input Fields */}
          <div className="grid gap-6 md:grid-cols-2">

            {fields.map((field) => {
              const Icon = field.icon;

              return (
                <div key={field.name}>

                  <label
                    htmlFor={field.name}
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    {field.label}
                  </label>

                  <div className="flex items-center rounded-xl border border-slate-200 px-3 transition focus-within:border-violet-500 focus-within:ring-2 focus-within:ring-violet-100">

                    <Icon
                      size={18}
                      className="text-slate-400"
                    />

                    <input
                      id={field.name}
                      type={field.type}
                      name={field.name}
                      value={formData[field.name]}
                      onChange={handleChange}
                      placeholder={field.placeholder}
                      className="w-full bg-transparent px-3 py-3 text-sm outline-none"
                    />

                  </div>
                </div>
              );
            })}

          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="description"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Organization Description
            </label>

            <div className="flex items-start rounded-xl border border-slate-200 px-3 transition focus-within:border-violet-500 focus-within:ring-2 focus-within:ring-violet-100">

              <FileText
                size={18}
                className="mt-3 text-slate-400"
              />

              <textarea
                id="description"
                name="description"
                rows={4}
                value={formData.description}
                onChange={handleChange}
                placeholder="Tell us about your organization..."
                className="w-full resize-none bg-transparent px-3 py-3 text-sm outline-none"
              />

            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end border-t border-slate-100 pt-5">

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
            >

              {saving ? (
                <Loader2
                  size={18}
                  className="animate-spin"
                />
              ) : (
                <Save size={18} />
              )}

              {saving ? 'Saving...' : 'Save Changes'}

            </button>

          </div>

        </form>
      </div>

    </div>
  );
}

export default Settings;
