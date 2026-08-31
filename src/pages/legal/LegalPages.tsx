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
      If you observe fraudulent listings, mistreated livestock, restricted species trade, or spam accounts, please report directly to the platform moderation team at <span className="font-mono text-cyanGlow">support@aquakudla.in</span>.
    </p>
  </LegalLayout>
);

export const PromotionTermsPage: React.FC = () => (
  <LegalLayout
    title="Seller Promotion & Visibility Terms"
    subtitle="Terms governing paid listing boosts, featured breeder spots, and visibility packages"
    badge="Commercial Policy"
  >
    <h3 className="text-base font-bold text-white">1. Voluntary Nature of Promotions</h3>
    <p>
      Standard marketplace listings, search presence, and direct buyer inquiries remain 100% free for all registered breeders in Dakshina Kannada and Udupi. Promotion packages are completely voluntary visibility enhancements.
    </p>

    <h3 className="text-base font-bold text-white">2. Moderation & Editorial Quality Standards</h3>
    <p>
      All promoted listings must comply with standard catalog rules. A paid campaign does not exempt any listing from health, pricing, or species restriction moderation. If a promoted listing goes out of stock or is suspended, its promotion campaign is automatically paused until resolved.
    </p>

    <h3 className="text-base font-bold text-white">3. Clear Consumer Disclosure</h3>
    <p>
      Every boosted or featured listing is distinctly marked with visible "Sponsored" or "Featured" badges to maintain complete transparency with buyers.
    </p>

    <h3 className="text-base font-bold text-white">4. Offline Pilot Payments & Refund Policy</h3>
    <p>
      During the initial platform rollout, promotion fees are verified manually via UPI or cash with platform administration. If a seller experiences an operational issue (e.g. batch mortality before campaign launch), pro-rata credit or refund may be requested from the administration team.
    </p>
  </LegalLayout>
);

export const AdvertisingDisclosurePage: React.FC = () => (
  <LegalLayout
    title="Public Advertising Disclosure"
    subtitle="Transparency on advertising networks, Google AdSense, and affiliate relationships"
    badge="Public Disclosure"
  >
    <h3 className="text-base font-bold text-white">1. Third-Party Advertising & AdSense</h3>
    <p>
      Aqua Hobbyists Kudla may display third-party advertisements via Google AdSense and accredited regional aquatic sponsors to sustain platform operational costs and development.
    </p>

    <h3 className="text-base font-bold text-white">2. No Deceptive Content</h3>
    <p>
      All third-party ads are strictly segregated from organic breeder listings and labeled with clear "Advertisement" disclosures. We do not engage in fake buttons, pop-under traps, or deceptive click incentives.
    </p>

    <h3 className="text-base font-bold text-white">3. Separation of Editorial Demand & Market Analytics</h3>
    <p>
      Commercial sponsorships and external ads are strictly segregated from our algorithmic Market Intelligence demand metrics. Paid traffic does not alter organic popularity ranks or community opportunity scores.
    </p>
  </LegalLayout>
);
