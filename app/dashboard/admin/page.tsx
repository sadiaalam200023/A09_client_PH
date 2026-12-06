

export default function AdminDashboard() {
  return (
    <div className="space-y-6">

      {/* Page Heading */}
     



      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

        <div className="bg-white border border-[#E9DDCC] rounded-xl p-6">
          <p className="text-sm text-[#8B7968]">
            Total Users
          </p>
          <h2 className="text-3xl font-bold mt-2">
            0
          </h2>
        </div>

        <div className="bg-white border border-[#E9DDCC] rounded-xl p-6">
          <p className="text-sm text-[#8B7968]">
            Total Technicians
          </p>
          <h2 className="text-3xl font-bold mt-2">
            0
          </h2>
        </div>

        <div className="bg-white border border-[#E9DDCC] rounded-xl p-6">
          <p className="text-sm text-[#8B7968]">
            Pending Services
          </p>
          <h2 className="text-3xl font-bold mt-2">
            0
          </h2>
        </div>

      </div>

      {/* Quick Actions */}
    

    </div>
  );
}
