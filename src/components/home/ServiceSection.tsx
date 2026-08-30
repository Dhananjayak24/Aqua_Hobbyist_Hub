import React from 'react';
import { Link } from 'react-router-dom';
import { Wrench, Sparkles, Droplets, ShieldCheck, ArrowRight } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export const ServiceSection: React.FC = () => {
  const { showToast } = useToast();

  const services = [
    {
      title: 'Aquascaping & Tank Setup',
      desc: 'Nature aquariums, Iwagumi style layouts, planted tanks, and custom nano rimless builds.',
      icon: <Sparkles className="w-6 h-6 text-cyanGlow" />,
      tag: 'Custom Design',
    },
    {
      title: 'Routine Maintenance & Water Care',
      desc: 'Scheduled water changes, deep filter cleaning, water parameter testing (pH, TDS, Ammonia, NO2/NO3).',
      icon: <Droplets className="w-6 h-6 text-aqua-400" />,
      tag: 'Home / Office Care',
    },
    {
      title: 'Algae & Fish Disease Management',
      desc: 'Expert diagnosis of fish sickness, Ich / Velvet treatment, and black beard algae (BBA) eradication.',
      icon: <ShieldCheck className="w-6 h-6 text-emerald-400" />,
      tag: 'Health & Recovery',
    },
  ];

  const handleBookService = (title: string) => {
    showToast({
      type: 'info',
      title: `${title}`,
      message: 'Direct service booking and provider scheduling will launch in Phase 2.',
    });
  };

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-ocean-800/60">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
        
        {/* Left Column: Heading & CTA */}
        <div className="space-y-4">
          <span className="text-xs uppercase tracking-widest font-bold text-indigo-400 bg-indigo-950/80 px-3 py-1 rounded-full border border-indigo-500/30">
            Aquarium Services
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            Need Expert Aquarium Setup or Maintenance?
          </h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            Connect with verified local aquarium technicians across Mangalore, Udupi, and surrounding coastal towns for tank maintenance, aquascaping, and water conditioning.
          </p>
          <div className="pt-2">
            <Link
              to="/signup?role=seller"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-ocean-850 hover:bg-ocean-800 border border-aqua-500/40 text-cyanGlow text-xs sm:text-sm font-semibold transition-all shadow-sm"
            >
              <Wrench className="w-4 h-4" />
              <span>Are You a Service Provider? Join Free</span>
            </Link>
          </div>
        </div>

        {/* Right 2 Columns: Cards */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {services.map((srv) => (
            <div
              key={srv.title}
              className="p-5 rounded-2xl glass-panel border border-ocean-700/80 hover:border-indigo-500/50 transition-all duration-300 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-ocean-900/90 w-fit border border-ocean-700">
                  {srv.icon}
                </div>
                <span className="text-[10px] font-bold text-indigo-300 bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-500/20">
                  {srv.tag}
                </span>
                <h3 className="text-base font-bold text-white font-heading">{srv.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{srv.desc}</p>
              </div>

              <button
                type="button"
                onClick={() => handleBookService(srv.title)}
                className="w-full text-left inline-flex items-center justify-between text-xs font-semibold text-aqua-400 hover:text-cyanGlow pt-3 border-t border-ocean-800/80"
              >
                <span>Request Service</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
