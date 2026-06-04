/* eslint-disable @next/next/no-img-element */
"use client";
import { useUserStore } from "../store/useUserStore";

export default function SettingsPage() {
  const { user } = useUserStore();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Settings</h1>
          <p className="text-gray-500 mt-1 text-sm">Manage your account settings and preferences.</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          
          <div className="p-6 sm:p-8 space-y-8">
            {/* Profile Section */}
            <div className="space-y-6">
              <h2 className="text-lg font-medium text-gray-900">Profile</h2>
              
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center text-xl font-medium text-gray-600 overflow-hidden border border-gray-200">
                  {user?.profilePhotUrl ? (
                    <img src={user.profilePhotUrl} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    user?.username?.substring(0, 2).toUpperCase() || "U"
                  )}
                </div>
                <div className="space-y-2">
                  <button className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors shadow-sm">
                    Change avatar
                  </button>
                  <p className="text-xs text-gray-500">JPG, GIF or PNG. Max size of 800K</p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-6 pt-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Username</label>
                  <input 
                    type="text" 
                    defaultValue={user?.username || ""} 
                    disabled
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-gray-900 text-sm outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Email address</label>
                  <input 
                    type="email" 
                    defaultValue={user?.email || ""} 
                    disabled
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-gray-900 text-sm outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="h-px bg-gray-200" />

            {/* Danger Zone */}
            <div className="space-y-4">
              <h2 className="text-lg font-medium text-red-600">Danger Zone</h2>
              <p className="text-sm text-gray-500">Once you delete your account, there is no going back. Please be certain.</p>
              <button className="px-4 py-2 bg-white border border-red-200 text-red-600 rounded-lg text-sm font-medium hover:bg-red-50 hover:border-red-300 transition-colors shadow-sm">
                Delete Account
              </button>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
