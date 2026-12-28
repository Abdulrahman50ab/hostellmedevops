export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <div className="mt-6 bg-white rounded-xl border p-6 space-y-2">
          <p>City: Lahore</p>
          <p>Language: English</p>
          <p className="text-gray-600">Students use HostellMe free. Owners pay the subscription.</p>
        </div>
      </div>
    </div>
  );
}
