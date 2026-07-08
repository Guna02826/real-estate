import Link from 'next/link';

export default function Home() {
  return (
    <div className="relative flex flex-col items-center justify-center min-h-[80vh] overflow-hidden rounded-3xl bg-gradient-to-br from-teal-50 via-white to-emerald-50 mt-6 shadow-sm border border-gray-100">
      
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-emerald-400 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob"></div>
      <div className="absolute top-0 right-0 w-96 h-96 bg-teal-400 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-32 left-20 w-96 h-96 bg-slate-300 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-4000"></div>

      <div className="relative z-10 flex flex-col items-center text-center px-6">
        <h1 className="text-6xl md:text-7xl font-extrabold mb-6 tracking-tight text-gray-900 drop-shadow-sm">
          Find Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-700">Dream Home</span>
        </h1>
        <p className="text-lg md:text-xl text-gray-600 mb-10 max-w-2xl font-light leading-relaxed">
          The most trusted real estate platform inspired by 99acres and NoBroker. 
          Search from over <span className="font-semibold text-gray-800">50,000+ verified properties</span> today.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-5 w-full sm:w-auto">
          <Link href="/properties" className="group relative px-8 py-4 bg-gradient-to-r from-emerald-600 to-teal-700 text-white font-semibold rounded-2xl shadow-lg hover:shadow-teal-600/30 transition-all transform hover:-translate-y-1 overflow-hidden">
            <span className="relative z-10 flex items-center justify-center">
              Browse Properties
              <svg className="w-5 h-5 ml-2 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
            </span>
          </Link>
          <Link href="/register" className="px-8 py-4 bg-white/70 backdrop-blur-md border-2 border-teal-100 text-teal-700 font-semibold rounded-2xl shadow-sm hover:bg-teal-50 hover:border-teal-200 transition-all transform hover:-translate-y-1 flex items-center justify-center">
            Post a Property
          </Link>
        </div>
      </div>
    </div>
  );
}
