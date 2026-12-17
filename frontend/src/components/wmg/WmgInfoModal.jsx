import React from 'react';
import { X, Building2, Mail, Phone, MapPin, ShieldCheck, Briefcase, Sparkles, Compass, ArrowRight } from 'lucide-react';

const INFO_CONTENT = {
  about: {
    badge: 'Company Overview',
    title: 'About SmartShaadi.com',
    subtitle: 'India\'s Luxury Multi-Faith Wedding Planning & Vendor Concierge Platform',
    sections: [
      {
        heading: 'Our Mission',
        body: 'SmartShaadi.com empowers families across Hindu, Muslim, Sikh, Christian, Jain, and Interfaith traditions to plan extraordinary celebrations with verified pricing, trusted vendors, and dual-signatory escrow safety.'
      },
      {
        heading: 'Why 2.5M+ Families Trust Us',
        body: 'From heritage palace venues in Udaipur & Jaipur to certified celebrity makeup artists and pure Satvik/Halal/Jain caterers, every partner is physically vetted and protected by our Price Shield Guarantee.'
      }
    ]
  },
  careers: {
    badge: 'Join Our Team',
    title: 'Careers at SmartShaadi.com',
    subtitle: 'Shape the future of India\'s ₹10 Lakh Crore wedding technology ecosystem',
    sections: [
      {
        heading: 'Open Roles (Gurgaon HQ & Remote)',
        body: '• Senior Full-Stack MERN Engineer (React 18, Node.js, MongoDB)\n• Wedding Concierge Genie Specialist (Delhi NCR, Mumbai, Udaipur)\n• Luxury Venue Partnerships Lead (Rajasthan & Goa)\n• Editorial & Bridal Styling Curator'
      },
      {
        heading: 'How to Apply',
        body: 'Send your portfolio or resume to careers@smartshaadi.com with the subject line matching the role you want to lead.'
      }
    ]
  },
  contact: {
    badge: '24/7 Concierge Desk',
    title: 'Contact SmartShaadi.com',
    subtitle: 'Reach our couple concierge advisors or vendor partnership executives',
    sections: [
      {
        heading: 'Registered Corporate Office',
        body: 'Second Floor, Ocus Technopolis, Sector 54, Golf Course Road, Gurugram, Haryana - 122002, India'
      },
      {
        heading: 'Helplines & Support Email',
        body: '• Couple Concierge: info@smartshaadi.com | 0124-6812345\n• Vendor Partner Desk: vendors@smartshaadi.com | 0124-6812346\n• WhatsApp Concierge Desk: +91 124-6812347'
      }
    ]
  },
  terms: {
    badge: 'Legal & Compliance',
    title: 'Terms & Conditions',
    subtitle: 'Effective 2026 • Applicable across all SmartShaadi.com services',
    sections: [
      {
        heading: '1. Platform Role & Price Shield',
        body: 'SmartShaadi.com connects couples with independently vetted venues and wedding service providers. Quotes locked through our Formal Quote Desk carry our Price Shield Guarantee against unannounced seasonal surcharges.'
      },
      {
        heading: '2. Dual-Signatory Escrow Custody',
        body: 'Milestone deposits processed via our Escrow Desk are disbursed only after Host Couple Consent (Signatory 1) and Admin Chief Auditor Approval (Signatory 2).'
      }
    ]
  },
  privacy: {
    badge: 'Data Protection',
    title: 'Privacy Policy',
    subtitle: 'Your family guest lists, budgets, and ceremony timelines remain strictly private',
    sections: [
      {
        heading: 'Confidential Wedding Workspace',
        body: 'Private Wedding Desk budgets, guest phone numbers, dietary requirements, and family boards are encrypted and never shared publicly or sold to third-party telemarketers.'
      },
      {
        heading: 'Control Over Your Data',
        body: 'Couples may export or request deletion of their RSVP rosters, uploaded guest memories, and booking inquiries anytime via info@smartshaadi.com.'
      }
    ]
  },
  cancellation: {
    badge: 'Booking Protection',
    title: 'Cancellation & Rescheduling Policy',
    subtitle: 'Transparent terms covering auspicious date shifts and force majeure events',
    sections: [
      {
        heading: '48-Hour Free Muhurat Date Hold',
        body: 'Couples using SmartShaadi.com Venue Booking Protection can hold eligible Shubh Muhurat dates for up to 48 hours without non-refundable token penalties.'
      },
      {
        heading: 'Milestone Refund Schedule',
        body: 'Rescheduling requests submitted 90+ days prior to the wedding date are eligible for complimentary credit transfer to the next available date with participating verified partners.'
      }
    ]
  },
  sitemap: {
    badge: 'Platform Directory',
    title: 'SmartShaadi.com Site Map',
    subtitle: 'Quick jump to every section, directory, and interactive planning tool',
    sections: []
  }
};

export default function WmgInfoModal({ topic, onClose, onNavigate, onScrollToSection }) {
  if (!topic || !INFO_CONTENT[topic]) return null;
  const info = INFO_CONTENT[topic];

  const sitemapLinks = [
    { label: 'Home Portal Showcase', action: () => onNavigate('discover') },
    { label: 'Wedding Venues Directory', action: () => onNavigate('venues') },
    { label: 'Wedding Vendors Directory', action: () => onNavigate('vendors') },
    { label: 'Inspiration Photo Gallery', action: () => onNavigate('photos-gallery') },
    { label: 'Real Wedding Stories', action: () => onNavigate('real-weddings-page') },
    { label: 'Wedding Blog & Trends', action: () => onNavigate('blog-page') },
    { label: 'Digital E-Invites Studio', action: () => onNavigate('e-invites-page') },
    { label: 'SmartShaadi.com Free Genie', action: () => onNavigate('genie-page') },
    { label: 'Budget & Checklist Planner', action: () => onNavigate('planner') },
    { label: 'Guest List & RSVP Hub', action: () => onNavigate('guests') },
    { label: 'Floor Seating CAD Atelier', action: () => onNavigate('seating') },
    { label: '0% Fee Digital Shagun UPI', action: () => onNavigate('shagun') },
    { label: 'Live QR Photo Drop', action: () => onNavigate('photos') },
    { label: 'Sangeet DJ Playlist Room', action: () => onNavigate('playlist') },
    { label: 'Couple Wedding Website', action: () => onNavigate('website') },
    { label: 'AI Multi-Faith Concierge', action: () => onNavigate('ai') }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 font-sans animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-100 relative">
        <div className="bg-gradient-to-r from-[#E72E77] to-[#B60056] text-white p-6 rounded-t-3xl flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest bg-white/20 px-2.5 py-0.5 rounded-full mb-2">
              <Sparkles className="w-3 h-3 text-[#FFE088]" />
              {info.badge}
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold">{info.title}</h2>
            <p className="text-xs text-pink-100 mt-1">{info.subtitle}</p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-5">
          {info.sections.map((sec, idx) => (
            <div key={idx} className="p-4 rounded-2xl bg-[#FAF8F5] border border-gray-200/80 space-y-1.5">
              <h3 className="font-bold text-sm text-[#1A1715]">{sec.heading}</h3>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed whitespace-pre-line">{sec.body}</p>
            </div>
          ))}

          {topic === 'sitemap' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {sitemapLinks.map((item) => (
                <button
                  key={item.label}
                  onClick={() => {
                    item.action();
                    onClose();
                  }}
                  className="p-3 rounded-xl bg-[#FAF8F5] hover:bg-pink-50 border border-gray-200 hover:border-[#E72E77] text-left text-xs font-bold text-[#1A1715] hover:text-[#E72E77] transition flex items-center justify-between"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ))}
            </div>
          )}

          <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
            <button
              onClick={() => {
                onClose();
                onScrollToSection?.('catalog-marketplace');
              }}
              className="text-[#E72E77] font-bold hover:underline"
            >
              Browse Verified Vendors →
            </button>
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl bg-[#E72E77] hover:bg-[#d11f67] text-white font-bold transition shadow-xs"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
