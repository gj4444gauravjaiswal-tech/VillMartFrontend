import { Link } from "react-router-dom";
import "./AboutPage.scss";

const STATS = [
  { value: "100%", label: "Certified Organic" },
  { value: "50+", label: "Partner Local Farms" },
  { value: "15K+", label: "Happy Families" },
  { value: "24h", label: "Farm-to-Door Delivery" },
];

const VALUES = [
  {
    icon: "🌱",
    title: "Pesticide-Free Harvests",
    desc: "Every fruit, vegetable, and grain is grown naturally without synthetic fertilizers or harmful chemicals.",
  },
  {
    icon: "🚜",
    title: "Direct From Local Farmers",
    desc: "We partner directly with certified organic growers so farmers earn fair prices and you get peak freshness.",
  },
  {
    icon: "♻️",
    title: "Eco-Friendly Packaging",
    desc: "Zero single-use plastics—your groceries arrive in biodegradable, recyclable kraft and compostable packs.",
  },
  {
    icon: "❄️",
    title: "Cold-Chain Freshness",
    desc: "Temperature-controlled delivery ensures crisp greens and fresh cold-pressed juices reach your doorstep intact.",
  },
];

export function AboutPage() {
  return (
    <div className="eco-about bg-white text-slate-800">
      {/* 1. Pastel Mint Page Header */}
      <section className="eco-about__hero py-14 sm:py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto text-center max-w-3xl">
          <span className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider text-lime-800 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-lime-600"></span>
            Our Organic Story
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 mt-5 leading-tight">
            Bringing Pure, Farm-Fresh <br />
            <span className="text-lime-700">Organic Living</span> to Every Home
          </h1>
          <p className="text-slate-700 text-base sm:text-lg mt-4 leading-relaxed">
            At VillageMart, we believe healthy eating and everyday convenience start with trusted local shops. Since day one, our mission has been to connect families directly with neighborhood stores and certified organic growers in 10 minutes.
          </p>
        </div>
      </section>

      {/* 2. Stats Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-8 relative z-10">
        <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6 sm:p-8 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          {STATS.map((stat) => (
            <div key={stat.label} className="space-y-1">
              <p className="text-3xl sm:text-4xl font-extrabold text-lime-600">{stat.value}</p>
              <p className="text-xs sm:text-sm font-semibold text-slate-600">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Mission Split Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-12">
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=85"
              alt="Fresh Organic Vegetables Basket"
              className="w-full rounded-3xl shadow-xl object-cover aspect-[4/3]"
            />
            <div className="hidden sm:block absolute -bottom-5 -right-5 bg-lime-600 text-white p-5 rounded-2xl shadow-lg max-w-[210px]">
              <p className="text-2xl font-extrabold">10+ Years</p>
              <p className="text-xs text-lime-100 mt-1">
                Of delivering 100% certified organic produce with trust.
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <p className="text-lime-600 font-bold text-sm uppercase tracking-wider">
              Why Choose VillageMart
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
              Harvested Today, Delivered to Your Kitchen Tomorrow
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Unlike conventional supermarkets where produce sits in storage for weeks, our partner farms harvest only after your order is placed. Every batch undergoes strict quality checks so you enjoy nutrient-rich fruits, crisp vegetables, and cold-pressed juices.
            </p>

            <ul className="space-y-3 pt-2">
              {[
                "100% Lab-tested & USDA/India Organic certified farms",
                "Zero artificial preservatives, wax coatings, or ripening agents",
                "Easy 9-day hassle-free returns & instant freshness guarantee",
              ].map((point) => (
                <li key={point} className="flex items-center gap-3 text-sm font-semibold text-slate-800">
                  <span className="w-5 h-5 rounded-full bg-lime-100 text-lime-700 flex items-center justify-center text-xs font-bold shrink-0">
                    ✓
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="pt-4 flex flex-wrap gap-4">
              <Link
                to="/shop"
                className="eco-about__cta px-7 py-3.5 rounded-full text-white font-bold text-sm shadow-lg shadow-lime-600/20"
              >
                Explore Fresh Shop
              </Link>
              <Link
                to="/contact"
                className="px-7 py-3.5 rounded-full border border-slate-200 hover:border-lime-600 text-slate-800 hover:text-lime-700 font-bold text-sm transition"
              >
                Contact Our Team
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Core Values Grid */}
      <section className="bg-slate-50/80 border-t border-slate-100 py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-lime-600 font-semibold text-sm">Our Promise</p>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-1">
              What Makes Us Different
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {VALUES.map((item) => (
              <div
                key={item.title}
                className="eco-about__card bg-white rounded-2xl border border-slate-100 p-6 space-y-3"
              >
                <div className="w-12 h-12 rounded-2xl bg-lime-50 text-2xl flex items-center justify-center">
                  {item.icon}
                </div>
                <h3 className="font-bold text-slate-900 text-base">{item.title}</h3>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default AboutPage;
