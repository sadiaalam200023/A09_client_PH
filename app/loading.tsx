
export default function Loading() {
  return (
    <main className="min-h-[75vh] bg-[#FFF8EC] px-5 py-16 animate-pulse">
      <div className="max-w-7xl mx-auto">

        {/* Heading skeleton */}
        <div className="mb-10">
          <div className="h-4 w-40 bg-[#EAD5BC] rounded mb-4" />
          <div className="h-9 w-64 max-w-full bg-[#EAD5BC] rounded-lg" />
          <div className="h-4 w-80 max-w-full bg-[#F0E3D2] rounded mt-4" />
        </div>

        {/* Search and filter skeleton */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="h-12 flex-1 bg-white border border-[#E9DDCC] rounded-xl" />
          <div className="h-12 w-full sm:w-48 bg-[#EAD5BC] rounded-xl" />
        </div>

        {/* Service card skeletons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="bg-white border border-[#E9DDCC] rounded-2xl overflow-hidden"
            >
              <div className="h-52 bg-[#EAD5BC]" />

              <div className="p-5 space-y-4">
                <div className="h-5 w-24 bg-[#F0E3D2] rounded-full" />
                <div className="h-6 w-3/4 bg-[#EAD5BC] rounded" />
                <div className="h-4 w-1/2 bg-[#F0E3D2] rounded" />

                <div className="flex justify-between items-center pt-4">
                  <div className="h-7 w-20 bg-[#EAD5BC] rounded" />
                  <div className="h-9 w-28 bg-[#FFC928] rounded-lg" />
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </main>
  );
}
