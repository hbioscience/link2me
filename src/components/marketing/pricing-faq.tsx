'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { variants, springs } from '@/lib/motion';

interface FaqItem {
  question: string;
  answer: string;
}

const faqs: FaqItem[] = [
  {
    question: 'Can I try Link2Me for free?',
    answer:
      'Absolutely! Our Free plan gives you everything you need to get started: custom links, 20+ themes, basic analytics, and a mobile-optimized profile page. No credit card required.',
  },
  {
    question: 'Can I upgrade or downgrade at any time?',
    answer:
      'Yes, you can change your plan at any time. When you upgrade, you will be charged the prorated difference. When you downgrade, the change takes effect at the end of your current billing period.',
  },
  {
    question: 'What happens to my data if I cancel?',
    answer:
      'Your profile stays active and accessible on the Free plan. You will keep your links and basic themes. Premium features like custom domains and advanced analytics will be paused but your data is never deleted.',
  },
  {
    question: 'Do you offer refunds?',
    answer:
      'We offer a 14-day money-back guarantee on all paid plans. If you are not satisfied, contact us within 14 days of your purchase for a full refund.',
  },
  {
    question: 'Is there a discount for annual billing?',
    answer:
      'Yes! When you choose annual billing, you save approximately 22% compared to monthly billing. That is $7/month for Pro (instead of $9) and $24/month for Business (instead of $29).',
  },
  {
    question: 'What payment methods do you accept?',
    answer:
      'We accept all major credit and debit cards (Visa, Mastercard, American Express) through our secure payment provider, Stripe. All transactions are encrypted and PCI-compliant.',
  },
];

function FaqAccordionItem({ item }: { item: FaqItem }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-gray-200">
      <button
        className="flex w-full items-center justify-between py-5 text-left"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
      >
        <span className="text-base font-medium text-gray-900">
          {item.question}
        </span>
        <ChevronDown
          className={cn(
            'h-5 w-5 shrink-0 text-gray-400 transition-transform duration-200',
            isOpen && 'rotate-180'
          )}
        />
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <p className="pb-5 text-sm leading-relaxed text-gray-500">
              {item.answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function PricingFaq() {
  return (
    <section className="bg-gray-50 py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center"
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, margin: '-100px' }}
          variants={variants.fadeUp}
          transition={springs.smooth}
        >
          <h2 className="font-display text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Frequently asked questions
          </h2>
          <p className="mt-3 text-gray-500">
            Everything you need to know about Link2Me pricing.
          </p>
        </motion.div>

        <motion.div
          className="mt-12"
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          variants={{
            animate: { transition: { staggerChildren: 0.05 } },
          }}
        >
          {faqs.map((faq) => (
            <motion.div
              key={faq.question}
              variants={variants.staggerChild}
              transition={springs.smooth}
            >
              <FaqAccordionItem item={faq} />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
