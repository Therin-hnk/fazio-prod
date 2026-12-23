'use client';

import React from 'react';
import { Facebook, Instagram, Linkedin, Send, Youtube, ArrowUpRight } from 'lucide-react';

interface ContactInfoItem {
  logo: React.ReactNode;
  title: string;
  content: string;
}

interface SocialLink {
  network: 'facebook' | 'twitter' | 'instagram' | 'linkedin' | 'youtube';
  link: string;
}

interface ContactSectionProps {
  contactInfo: ContactInfoItem[];
  socialLinks: SocialLink[];
  privacyPolicyLink?: string;
  contactEmail?: string;
}

const TwitterXIcon: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const getSocialIcon = (network: SocialLink['network']) => {
  switch (network) {
    case 'facebook':
      return <Facebook className="w-4 h-4" />;
    case 'twitter':
      return <TwitterXIcon size={16} />;
    case 'instagram':
      return <Instagram className="w-4 h-4" />;
    case 'linkedin':
      return <Linkedin className="w-4 h-4" />;
    case 'youtube':
      return <Youtube className="w-4 h-4" />;
    default:
      return null;
  }
};

const ContactAdressSection: React.FC<ContactSectionProps> = ({
  contactInfo,
  socialLinks,
  contactEmail = 'fazioprod.inter@gmail.com',
}) => {
  const handleContactClick = () => {
    const subject = encodeURIComponent("Demande d'information — Fazio Prod");
    const body = encodeURIComponent(
      "Bonjour,\n\nJ'aimerais obtenir plus d'informations concernant...\n\nMerci,\nCordialement,"
    );
    window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
  };

  return (
    <section id="contact-info" className="bg-[#FAFAF9] py-14 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        {/* Left: Coordinates Grid */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E4E7EC] p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
          <div className="space-y-8">
            <div className="space-y-2">
              <span className="inline-block text-[11px] font-bold uppercase tracking-[0.22em] text-orange-600">
                Coordonnées
              </span>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#101828] tracking-tight">
                Informations de contact
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {contactInfo.map((info, index) => (
                <div
                  key={index}
                  className="p-5 rounded-xl bg-[#F9FAFB] border border-[#E4E7EC] hover:border-orange-500/40 transition-colors space-y-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
                    {info.logo}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#101828] mb-1">{info.title}</h3>
                    <p className="text-sm text-[#475467] whitespace-pre-line leading-relaxed break-words">
                      {info.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Social Links */}
          {socialLinks.length > 0 && (
            <div className="mt-8 pt-6 border-t border-[#E4E7EC] flex flex-wrap items-center justify-between gap-4">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#667085]">
                Suivez-nous
              </span>
              <div className="flex items-center gap-2.5">
                {socialLinks.map((social) => (
                  <a
                    key={social.network}
                    href={social.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.network}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#E4E7EC] text-xs font-semibold text-[#344054] hover:border-orange-500 hover:text-orange-600 hover:bg-orange-50/40 transition-colors capitalize"
                  >
                    {getSocialIcon(social.network)}
                    <span>{social.network}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Editorial CTA Card (Shine a Light + Zekin dark card) */}
        <div className="lg:col-span-5 bg-[#0A0A0B] text-white rounded-2xl border border-white/10 p-6 sm:p-8 lg:p-10 flex flex-col justify-between relative overflow-hidden">
          <div
            className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-orange-500/15 blur-[90px]"
            aria-hidden="true"
          />

          <div className="relative z-10 space-y-5">
            <span className="inline-block text-[11px] font-bold uppercase tracking-[0.22em] text-[#F5A524]">
              Promoteurs & Partenaires
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl leading-tight tracking-tight">
              Vous souhaitez organiser un événement ou un concours ?
            </h2>
            <p className="text-sm sm:text-base text-white/75 leading-relaxed">
              Écrivez-nous directement par e-mail. Notre équipe vous accompagne pour configurer votre émission, vos phases de vote et vos visuels publicitaires.
            </p>
          </div>

          <div className="relative z-10 pt-8 space-y-4">
            <button
              type="button"
              onClick={handleContactClick}
              className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm shadow-lg shadow-orange-500/20 transition-all duration-200 active:translate-y-px"
            >
              <Send className="w-4 h-4" />
              <span>Envoyer un e-mail</span>
            </button>
            <p className="text-xs text-center text-white/50">
              Réponse moyenne sous 24h ouvrées · {contactEmail}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactAdressSection;
