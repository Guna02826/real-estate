export default function Loading() {
  return (
    <div className="py-8 max-w-6xl mx-auto animate-pulse">
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mb-12">
        <div className="h-[60vh] w-full bg-gray-200"></div>
        <div className="p-8 md:p-12">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 mb-8">
            <div className="flex-1 w-full">
              <div className="h-4 bg-gray-200 rounded w-32 mb-4"></div>
              <div className="h-12 bg-gray-200 rounded w-3/4 mb-6"></div>
              <div className="h-10 bg-gray-200 rounded w-40"></div>
            </div>
            <div className="bg-gray-100 p-6 rounded-2xl w-full md:w-64 h-32"></div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-4">
              <div className="h-8 bg-gray-200 rounded w-48 mb-6"></div>
              <div className="h-4 bg-gray-200 rounded w-full"></div>
              <div className="h-4 bg-gray-200 rounded w-full"></div>
              <div className="h-4 bg-gray-200 rounded w-5/6"></div>
              <div className="h-4 bg-gray-200 rounded w-full"></div>
              <div className="h-4 bg-gray-200 rounded w-4/6"></div>
            </div>
            
            <div className="lg:col-span-1">
              <div className="bg-gray-50 rounded-2xl p-6 h-96"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
