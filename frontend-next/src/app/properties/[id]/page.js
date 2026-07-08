import { API_URL } from '../../../utils/api';
import ContactForm from '../../../components/ContactForm';
import Image from 'next/image';

const BACKEND_URL = API_URL.replace('/api', '');

// ISR: Revalidate the page every 60 seconds
export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { id } = await params;
  const data = await fetchPropertyDetails(id);
  
  if (!data || !data.property) {
    return {
      title: 'Property Not Found - 99acres Clone',
      description: 'The requested property could not be found.',
    };
  }

  return {
    title: `${data.property.title} | ${data.property.city} Real Estate`,
    description: data.property.description.substring(0, 150) + '...',
  };
}

export async function generateStaticParams() {
  // Optionally fetch the top 100 properties to pre-render at build time
  // Returning an empty array means all pages will be generated on-demand at runtime
  return [];
}

async function fetchPropertyDetails(id) {
  const res = await fetch(`${API_URL}/properties/${id}`, { next: { revalidate: 60 } });
  if (!res.ok) return null;
  return res.json();
}

export default async function PropertyDetail({ params }) {
  const { id } = await params;
  const data = await fetchPropertyDetails(id);

  if (!data || !data.property) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <h2 className="text-3xl font-extrabold text-gray-900 mb-4">Property Not Found</h2>
        <p className="text-gray-500">The property you are looking for does not exist or has been removed.</p>
      </div>
    );
  }

  const { property, similarProperties } = data;

  return (
    <div className="py-8 max-w-6xl mx-auto">
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mb-12">
        <div className="relative h-[60vh] w-full bg-gray-100">
          {property.image_url ? (
            <Image 
              src={property.image_url.startsWith('http') ? property.image_url : `${BACKEND_URL}${property.image_url}`} 
              alt={property.title} 
              fill
              priority
              unoptimized={true}
              className="object-cover" 
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400 font-medium text-xl">No Image Available</div>
          )}
          <div className="absolute top-6 right-6 bg-white/90 backdrop-blur-md px-4 py-2 rounded-full font-bold text-gray-800 shadow-lg uppercase tracking-widest text-sm">
            {property.status || 'Active'}
          </div>
        </div>

        <div className="p-8 md:p-12">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 mb-8">
            <div className="flex-1">
              <div className="flex items-center text-sm font-semibold text-emerald-600 mb-3 uppercase tracking-wide">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                {property.city} • {property.property_type}
              </div>
              <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 leading-tight mb-4">{property.title}</h1>
              <div className="flex items-center gap-4 text-gray-600">
                <span className="flex items-center bg-gray-50 px-4 py-2 rounded-xl border border-gray-100 font-medium">
                  <svg className="w-5 h-5 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"></path></svg>
                  {property.bedrooms} Bedrooms
                </span>
              </div>
            </div>
            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 p-6 rounded-2xl border border-emerald-100 text-center min-w-[200px]">
              <p className="text-emerald-600 font-medium text-sm mb-1 uppercase tracking-wide">Asking Price</p>
              <h2 className="text-4xl font-extrabold text-emerald-700">₹{property.price.toLocaleString()}</h2>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-8">
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                  <svg className="w-6 h-6 mr-2 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h7"></path></svg>
                  Description
                </h3>
                <p className="text-gray-600 text-lg leading-relaxed whitespace-pre-wrap">{property.description}</p>
              </div>
            </div>
            
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 sticky top-24">
                <h3 className="text-xl font-bold text-gray-900 mb-2">Contact Owner</h3>
                <p className="text-gray-500 text-sm mb-6">Interested in this property? Send an inquiry directly to the owner.</p>
                <ContactForm propertyId={property.id} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {similarProperties && similarProperties.length > 0 && (
        <div className="mb-12">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-3xl font-extrabold text-gray-900">Similar Properties</h3>
            <span className="text-gray-500">In {property.city}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {similarProperties.map(sim => (
              <a href={`/properties/${sim.id}`} key={sim.id} className="group block bg-white border border-gray-100 rounded-2xl p-4 hover:shadow-xl hover:border-gray-200 transition-all transform hover:-translate-y-1">
                <div className="h-40 rounded-xl bg-gray-100 overflow-hidden mb-4 relative">
                  {sim.image_url ? (
                    <Image 
                      src={sim.image_url.startsWith('http') ? sim.image_url : `${BACKEND_URL}${sim.image_url}`} 
                      alt={sim.title} 
                      fill
                      unoptimized={true}
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500" 
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300">No Image</div>
                  )}
                </div>
                <h4 className="font-bold text-gray-900 line-clamp-1 group-hover:text-emerald-600 transition-colors mb-1">{sim.title}</h4>
                <p className="text-emerald-600 font-extrabold">₹{sim.price.toLocaleString()}</p>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
