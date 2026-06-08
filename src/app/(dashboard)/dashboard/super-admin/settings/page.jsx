"use client";

import { useState } from "react";
import { Settings2, Save, Shield, Mail, Globe, Bell } from "lucide-react";

export default function SuperAdminSettings() {
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState({
    platformName: "WorkAxis HRMS",
    supportEmail: "support@workaxis.com",
    language: "en",
    maintenanceMode: false,
    enableSignups: true,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    setLoading(true);
    // Mock save delay
    setTimeout(() => {
      setLoading(false);
      alert("Platform settings saved successfully!");
    }, 800);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center border border-indigo-200">
            <Settings2 className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Platform Settings</h1>
            <p className="text-slate-500 text-sm">Configure global platform preferences</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Navigation/Tabs */}
        <div className="col-span-1 space-y-2">
          <button className="w-full flex items-center gap-3 px-4 py-3 bg-indigo-50 text-indigo-700 font-bold rounded-xl border border-indigo-100 transition-colors">
            <Globe className="w-5 h-5" />
            General Settings
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 text-slate-600 hover:bg-white hover:text-slate-900 font-medium rounded-xl transition-colors">
            <Shield className="w-5 h-5" />
            Security & Access
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 text-slate-600 hover:bg-white hover:text-slate-900 font-medium rounded-xl transition-colors">
            <Mail className="w-5 h-5" />
            Email Configuration
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 text-slate-600 hover:bg-white hover:text-slate-900 font-medium rounded-xl transition-colors">
            <Bell className="w-5 h-5" />
            Notifications
          </button>
        </div>

        {/* Right Column - Form */}
        <div className="col-span-1 lg:col-span-2">
          <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6">
            <form onSubmit={handleSave} className="space-y-6">
              
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">General Information</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-sm font-semibold text-slate-700">Platform Name</label>
                    <input
                      type="text"
                      name="platformName"
                      value={settings.platformName}
                      onChange={handleChange}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-sm font-semibold text-slate-700">Support Email</label>
                    <input
                      type="email"
                      name="supportEmail"
                      value={settings.supportEmail}
                      onChange={handleChange}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-sm font-semibold text-slate-700">Default Language</label>
                  <select
                    name="language"
                    value={settings.language}
                    onChange={handleChange}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition cursor-pointer"
                  >
                    <option value="en">English</option>
                    <option value="hi">Hindi</option>
                    <option value="mr">Marathi</option>
                  </select>
                </div>
              </div>

              <div className="space-y-4 pt-4">
                <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">Platform Controls</h2>
                
                <div className="space-y-3">
                  <label className="flex items-center gap-3 cursor-pointer p-3 border border-slate-200 rounded-xl hover:bg-slate-50 transition">
                    <input
                      type="checkbox"
                      name="enableSignups"
                      checked={settings.enableSignups}
                      onChange={handleChange}
                      className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <div>
                      <p className="font-semibold text-slate-900 text-sm">Enable Public Organization Signups</p>
                      <p className="text-xs text-slate-500">Allow new organizations to register via the /register page.</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer p-3 border border-red-100 bg-red-50/30 rounded-xl hover:bg-red-50/80 transition">
                    <input
                      type="checkbox"
                      name="maintenanceMode"
                      checked={settings.maintenanceMode}
                      onChange={handleChange}
                      className="w-5 h-5 rounded border-red-300 text-red-600 focus:ring-red-500"
                    />
                    <div>
                      <p className="font-semibold text-red-700 text-sm">Maintenance Mode</p>
                      <p className="text-xs text-red-500/80">Temporarily disable access to all organizations and users.</p>
                    </div>
                  </label>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100 flex justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-70 text-white px-6 py-2.5 rounded-xl font-bold transition shadow-sm"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  Save Changes
                </button>
              </div>

            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
