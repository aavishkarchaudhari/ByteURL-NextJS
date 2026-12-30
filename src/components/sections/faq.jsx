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
          title="Common"
          accent="questions."
        />

        <div className="mx-auto max-w-3xl">
          <Accordion className="flex flex-col gap-3.5">
            {faqList.map((item, index) => (
              <AccordionItem
                key={item.id || item.question}
                value={`faq-${index}`}
                className="rounded-2xl border border-white/85 bg-[#fcfaf6]/72 backdrop-blur-xl px-5 py-1.5 sm:px-6 shadow-[0_12px_32px_-16px_rgba(23,24,21,0.14)] transition-colors hover:bg-[#fcfaf6]/85 not-last:border-b"
              >
                <AccordionTrigger className="font-sans text-sm sm:text-base font-medium text-[#171815] py-3.5 text-left hover:no-underline cursor-pointer">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="font-sans text-sm sm:text-[15px] font-normal leading-relaxed text-[#3b3d35] pb-4">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          <p className="mt-8 text-center text-xs font-medium text-[#2b2d26]">
            Have more questions? Explore the source code or open an issue on{" "}
            <a
              href={siteConfig.brand.creator.url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="font-semibold text-[#171815] underline decoration-[#8cc600] decoration-2 underline-offset-4 hover:text-[#4a6900]"
            >
              GitHub
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            .
          </p>
        </div>
      </Reveal>
    </Section>
  );
}

