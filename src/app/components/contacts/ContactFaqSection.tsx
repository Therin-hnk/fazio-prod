'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface FaqItem {
  question: string;
  response: string;
}

interface ContactFaqSectionProps {
  faqItems: FaqItem[];
  title?: string;
  subtitle?: string;
}

const ContactFaqSection: React.FC<ContactFaqSectionProps> = ({
  faqItems,
  title = 'Questions fréquentes',
  subtitle = 'Trouvez rapidement des réponses aux questions les plus courantes sur les votes et les événements.',
}) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="bg-white py-16 lg:py-24 border-t border-[#E4E7EC]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-12">
          <span className="inline-block text-[11px] font-bold uppercase tracking-[0.22em] text-orange-600">
            Centre d’aide
          </span>
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#101828] tracking-tight">
            {title}
          </h2>
          <p className="text-sm sm:text-base text-[#475467] max-w-2xl mx-auto">
            {subtitle}
          </p>
        </div>

        <div className="space-y-3">
          {faqItems.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className={`rounded-2xl border transition-colors duration-200 ${
                  isOpen
                    ? 'border-orange-500/40 bg-[#FAFAF9]'
                    : 'border-[#E4E7EC] bg-white hover:border-[#101828]/25'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 focus:outline-none"
                  aria-expanded={isOpen}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 transition-colors ${
                        isOpen ? 'bg-orange-500 text-white' : 'bg-[#F2F4F7] text-[#475467]'
                      }`}
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="font-display font-bold text-base sm:text-lg text-[#101828]">
                      {item.question}
                    </span>
                  </div>

                  <ChevronDown
                    className={`w-5 h-5 flex-shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-orange-600' : 'text-[#667085]'
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-5 sm:px-6 pb-6 pl-[4.25rem] text-sm sm:text-base text-[#475467] leading-relaxed">
                    {item.response}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ContactFaqSection;
