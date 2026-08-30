import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowLeft } from 'lucide-react';

interface LegalLayoutProps {
  title: string;
  subtitle: string;
  badge?: string;
  children: React.ReactNode;
}

const LegalLayout: React.FC<LegalLayoutProps> = ({ title, subtitle, badge = 'Legal & Policy', children }) => {
  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-ocean-800">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-cyanGlow"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
          <span className="text-xs text-slate-500">Aqua Hobbyists Hub • Dakshina Kannada & Udupi</span>
        </div>

        <div className="glass-panel-glow rounded-3xl p-6 sm:p-10 space-y-6">
          <div className="space-y-2 border-b border-ocean-800 pb-6">
            <span className="text-xs font-bold uppercase tracking-wider text-cyanGlow bg-aqua-950 px-2.5 py-1 rounded-full border border-aqua-500/30">
              {badge}
            </span>
            <h1 className="text-3xl font-extrabold text-white font-heading mt-2">{title}</h1>
            <p className="text-xs sm:text-sm text-slate-300">{subtitle}</p>
          </div>

          <div className="p-4 rounded-2xl bg-ocean-950/80 border border-ocean-800 text-[11px] text-amber-300/80 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <span>
              <strong>Notice:</strong> This is a foundation placeholder document for Aqua Hobbyists Hub (Phase 1). This text is for structural demonstration and should be reviewed with qualified legal counsel prior to commercial scaling.
            </span>
          </div>

          <div className="prose prose-invert max-w-none text-xs sm:text-sm text-slate-300 leading-relaxed space-y-4">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export const PrivacyPolicyPage: React.FC = () => (
  <LegalLayout
    title="Privacy Policy & Data Governance"
    subtitle="How Aqua Hobbyists Kudla protects your identity, location, and privacy across Dakshina Kannada & Udupi"
  >
    <h3 className="text-base font-bold text-white">1. Account Information</h3>
    <p>
      Aqua Hobbyists Kudla collects basic registration information including Full Name, Mobile Number (verified via SMS OTP), and optional email for account safety. This information is strictly protected and never shared or sold to third parties.
    </p>

    <h3 className="text-base font-bold text-white">2. Coarse Location Privacy</h3>
    <p>
      To connect you with nearby breeders and shops across coastal Karnataka, we store coarse geographic references (such as your Taluk, Town, or Locality). Precise GPS coordinates are never made public or displayed to sellers.
    </p>

    <h3 className="text-base font-bold text-white">3. First-Party Telemetry & No Third-Party Trackers</h3>
    <p>
      Our marketplace operates entirely on internal, first-party analytics. We do NOT use third-party tracking pixels or behavioral data brokers. Behavioral event logs (such as searches, category browsing, and restock requests) are tagged with anonymous session IDs and never contain passwords, OTPs, phone numbers, or private personal information.
    </p>

    <h3 className="text-base font-bold text-white">4. Data Minimization & Security</h3>
    <p>
      We practice strict data minimization. Direct communication between buyers and breeders via WhatsApp or phone occurs securely and directly between parties; conversation contents are never intercepted, recorded, or stored on our servers.
    </p>

    <h3 className="text-base font-bold text-white">5. Data Retention & Erasure</h3>
    <p>
      Users can request account deletion at any time. Upon deletion, all personally identifying registration records are permanently erased, while non-identifying aggregate demand patterns are preserved for regional marketplace health.
    </p>
  </LegalLayout>
);

export const TermsPage: React.FC = () => (
  <LegalLayout
    title="Terms & Conditions"
    subtitle="General platform terms of use for Aqua Hobbyists Hub"
  >
    <h3 className="text-base font-bold text-white">1. Community Marketplace Scope</h3>
    <p>
      Aqua Hobbyists Hub is a free local directory connecting aquarium enthusiasts, hobby breeders, and retail shops. We do not charge listing fees or sales commissions in Phase 1.
    </p>
    <h3 className="text-base font-bold text-white">2. Local Compliance & Ethics</h3>
    <p>
      All users agree to treat living aquatic organisms with high standards of animal welfare. Transactions, health inspections, and handovers take place directly between buyer and seller.
    </p>
  </LegalLayout>
);

export const SellerTermsPage: React.FC = () => (
  <LegalLayout
    title="Seller Guidelines & Terms"
    subtitle="Standards for ornamental fish breeders, aquarium shops, and aquatic plant nurseries"
  >
    <h3 className="text-base font-bold text-white">1. Verification & Farm Legitimacy</h3>
    <p>
      All sellers must submit accurate business/farm details for admin review. Newly registered sellers begin in PENDING status and must not represent themselves as approved until official administrative verification.
    </p>
    <h3 className="text-base font-bold text-white">2. Accurate Representation</h3>
    <p>
      Breeders must accurately describe fish varieties, strains, morphs, pair genetics, and health conditions. Misrepresentation or listing diseased livestock results in account suspension.
    </p>
  </LegalLayout>
);

export const BuyerTermsPage: React.FC = () => (
  <LegalLayout
    title="Buyer Terms"
    subtitle="Guidelines for aquarium hobbyists and purchasing members"
  >
    <h3 className="text-base font-bold text-white">1. Direct Communication</h3>
    <p>
      Buyers communicate directly with breeders and verified stores. Always ensure suitable aquarium tank parameters (filtration, cycling, water temperature) prior to acquiring livestock.
    </p>
  </LegalLayout>
);

export const CookiePolicyPage: React.FC = () => (
  <LegalLayout
    title="Cookie & Analytics Policy"
    subtitle="How local session tokens and storage are utilized"
  >
    <h3 className="text-base font-bold text-white">1. Local Storage Usage</h3>
    <p>
      We utilize standard browser LocalStorage to maintain your authentication session and saved locality preference (e.g. Mangalore/Kadri).
    </p>
  </LegalLayout>
);

export const RestrictedSpeciesPage: React.FC = () => (
  <LegalLayout
    title="Restricted & Protected Species Policy"
    subtitle="Guidelines regarding wildlife protection and invasive species prevention"
    badge="Wildlife Protection"
  >
    <h3 className="text-base font-bold text-white">1. Wildlife & Native Biodiversity Protection</h3>
    <p>
      Aqua Hobbyists Hub strictly prohibits the listing or trade of wild-harvested protected freshwater species, scheduled endemic wildlife under the Indian Wildlife Protection Act, or unauthorized exotic invasive species that endanger Western Ghats river basins.
    </p>
    <h3 className="text-base font-bold text-white">2. Admin Enforcement</h3>
    <p>
      Certain species (e.g. Arowana or CITES-listed species) carry restricted tags requiring authorized documentation. Admin reserves the right to suspend any listing in violation of environmental guidelines.
    </p>
  </LegalLayout>
);

export const ReportListingPage: React.FC = () => (
  <LegalLayout
    title="Report a Listing or Seller"
    subtitle="Help maintain a safe and ethical aquatic community"
  >
    <p>
      If you observe fraudulent listings, mistreated livestock, restricted species trade, or spam accounts, please report directly to the platform moderation team at <span className="font-mono text-cyanGlow">support@aquakudla.com</span>.
    </p>
  </LegalLayout>
);
