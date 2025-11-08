

export default function AdminDashboard() {
  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Admin Dashboard</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="p-4 bg-white rounded shadow">
          <div className="text-sm text-gray-500">Total listings</div>
          <div className="text-2xl font-bold">—</div>
        </div>
        <div className="p-4 bg-white rounded shadow">
          <div className="text-sm text-gray-500">Pending</div>
          <div className="text-2xl font-bold">—</div>
        </div>
        <div className="p-4 bg-white rounded shadow">
          <div className="text-sm text-gray-500">Approved</div>
          <div className="text-2xl font-bold">—</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-4 rounded shadow">
          <h3 className="font-semibold mb-2">Recent activity</h3>
          <div className="text-sm text-gray-600">(Placeholder for activity feed / charts)</div>
        </div>
        <aside className="bg-white p-4 rounded shadow">
          <h3 className="font-semibold mb-2">Quick actions</h3>
          <ul className="space-y-2 text-sm">
            <li>- Review pending listings</li>
            <li>- Manage users</li>
            <li>- View reports</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
