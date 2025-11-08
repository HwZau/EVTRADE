
import { SuggestSearch } from '../../components/ui';

export default function Home() {
  return (
    <div>
      <section className="bg-gradient-to-br from-primary-50 to-white p-8 rounded-lg shadow-sm mb-8">
        <div className="md:flex md:items-center md:justify-between gap-6">
          <div className="md:flex-1">
            <h1 className="text-3xl md:text-4xl font-extrabold mb-3">
              Second-hand EV & Battery Trading
            </h1>
            <p className="text-gray-700 max-w-xl">
              A secure marketplace to buy and sell used electric vehicles and battery packs. Fast
              listings, trusted transactions, and admin verification.
            </p>
            <div className="mt-6 flex gap-3">
              <a href="/search" className="btn btn-primary">
                Search
              </a>
              <a href="/post" className="btn btn-ghost">
                Post a listing
              </a>
            </div>
            <div className="mt-6">
              <SuggestSearch placeholder="Search listings, models, price..." />
            </div>
          </div>
          <div className="hidden md:block md:w-1/3">
            <div className="rounded-lg overflow-hidden shadow-lg">
              <div className="placeholder h-48">Marketplace preview</div>
            </div>
          </div>
        </div>
     
</section>
      
    </div>
  );
}
