// SPDX-License-Identifier: Apache-2.0
import type { ReactNode } from "react";

/** A reading page in the shell: one centred card of plain sections. */
export function ContentPage({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  return (
    <main id="main" className="mx-auto w-full max-w-[880px] flex-1 px-4 pb-10 pt-4 sm:px-8 lg:pt-6">
      <article className="rounded-[32px] bg-surface px-6 py-8 shadow-2 sm:px-12 sm:py-12">
        <h1 tabIndex={-1} data-autofocus className="text-display text-ink outline-none max-sm:text-[30px] max-sm:leading-[38px]">
          {title}
        </h1>
        <p className="mt-3 max-w-[62ch] text-body-lg text-ink-muted">{lead}</p>
        <div className="prose-gpf mt-8 space-y-8">{children}</div>
      </article>
    </main>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-heading text-ink max-sm:text-[24px] max-sm:leading-[32px]">{title}</h2>
      <div className="mt-3 max-w-[66ch] space-y-3 text-body-lg text-ink">{children}</div>
    </section>
  );
}
