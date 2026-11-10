import { siteConfig } from "@/config/site";
import { Section, SectionHeader } from "@/components/layout/section";
import { Reveal } from "@/components/layout/reveal";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { FaqJsonLd } from "./faq-json-ld";

export function Faq() {
  const faqList = siteConfig.faq || [];

  return (
    <Section id="faq" className="py-16 sm:py-24">
      <FaqJsonLd />
      <Reveal>
        <SectionHeader
          eyebrow="FAQ"
          title="Common questions."
        />

        <div className="mx-auto max-w-3xl">
          <Accordion className="flex flex-col gap-4">
            {faqList.map((item, index) => (
              <AccordionItem
                key={item.id || item.question}
                value={`faq-${index}`}
                className="rounded-2xl border border-[var(--border-soft)] bg-[var(--sand)] px-5 py-2 sm:px-6 shadow-[var(--shadow-card)]"
              >
                <AccordionTrigger className="font-sans text-sm sm:text-base font-medium text-foreground py-3 text-left hover:no-underline">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="font-sans text-sm sm:text-base font-normal leading-relaxed text-[var(--text-secondary)] pb-4">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </Reveal>
    </Section>
  );
}

