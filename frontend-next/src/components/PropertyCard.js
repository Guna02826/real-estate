import Link from 'next/link';
import Image from 'next/image';

export default function PropertyCard({ property, isOwner = false, onEdit, onDelete }) {
  return (
    <div className="group flex flex-col bg-white border border-gray-100 shadow-sm rounded-2xl overflow-hidden hover:shadow-xl hover:border-gray-200 transition-all duration-300 transform hover:-translate-y-1 relative">
      <Link href={`/properties/${property.id}`} className="flex-1 flex flex-col">
        <div className="relative h-56 overflow-hidden">
          {property.image_url ? (
            <Image 
              src={property.image_url.startsWith('http') ? property.image_url : `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000'}${property.image_url}`} 
              alt={property.title} 
              fill
              unoptimized={true}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover group-hover:scale-105 transition-transform duration-500" 
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-gray-400 font-medium">
              No Image
            </div>
          )}
          <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-gray-700 uppercase tracking-wider shadow-sm">
            {property.status || 'Active'}
          </div>
        </div>
        
        <div className="p-5 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center text-xs font-semibold text-emerald-600 mb-2 uppercase tracking-wide">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
              {property.city}
            </div>
            <h3 className="text-xl font-bold text-gray-900 leading-tight mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors">
              {property.title}
            </h3>
            <div className="flex items-center text-gray-500 text-sm mb-4 space-x-3">
              <span className="flex items-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
                {property.property_type}
              </span>
              <span className="flex items-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"></path></svg>
                {property.bedrooms || '-'} Beds
              </span>
            </div>
          </div>
          <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
            <span className="text-2xl font-extrabold text-gray-900">₹{property.price.toLocaleString()}</span>
          </div>
        </div>
      </Link>
      
      {isOwner && (
        <div className="px-5 pb-5 flex gap-2">
          <button 
            onClick={(e) => { e.preventDefault(); onEdit(property); }} 
            className="bg-blue-50 text-blue-600 px-4 py-2 rounded-lg text-sm font-bold hover:bg-blue-100 w-full"
          >
            Edit
          </button>
          <button 
            onClick={(e) => { e.preventDefault(); onDelete(property.id); }} 
            className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm font-bold hover:bg-red-100 w-full"
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
