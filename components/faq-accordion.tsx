"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { Card } from "@/components/ui";

const FAQS = [
  {
    question: "How do you price projects?",
    answer: "Our pricing varies based on the scope, timeline, and complexity of the project. We typically work on a fixed-bid or milestone basis for well-defined scopes, but we also offer weekly retainers for ongoing product development. Reach out via the form above for a tailored estimate."
  },
  {
    question: "What is your typical project timeline?",
    answer: "A standard web application or promotional site takes between 4 to 8 weeks from kickoff to launch. More complex platforms or games can take 3+ months. We will provide a clear, mutually agreed-upon timeline during our discovery phase."
  },
  {
    question: "Do you offer post-launch support and maintenance?",
    answer: "Absolutely. We want your product to thrive long after launch. We offer various support retainers that cover bug fixes, infrastructure updates, and iterative feature enhancements."
  },
  {
    question: "Can you integrate with our existing backend or APIs?",
    answer: "Yes! We frequently integrate with headless CMS systems, custom REST/GraphQL APIs, Stripe, Supabase, AWS, and more. Our front-end architectures are built to consume external services seamlessly."
  }
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="mx-auto mt-12 w-full max-w-3xl space-y-4">
      {FAQS.map((faq, index) => {
        const isOpen = openIndex === index;

        return (
          <Card 
            key={index} 
            className={`cursor-pointer transition-colors hover:border-white/20 p-5 ${isOpen ? 'bg-white/5 border-white/20' : 'bg-transparent'}`}
            onClick={() => setOpenIndex(isOpen ? null : index)}
          >
            <div className="flex items-center justify-between gap-4">
              <h3 className={`text-lg font-bold transition-colors ${isOpen ? 'text-white' : 'text-slate-200'}`}>
                {faq.question}
              </h3>
              <motion.div
                animate={{ rotate: isOpen ? 180 : 0 }}
                transition={{ duration: 0.2 }}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white"
              >
                <ChevronDown size={16} />
              </motion.div>
            </div>
            
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                  className="overflow-hidden"
                >
                  <p className="mt-4 text-sm leading-relaxed text-slate-400">
                    {faq.answer}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>
        );
      })}
    </div>
  );
}
