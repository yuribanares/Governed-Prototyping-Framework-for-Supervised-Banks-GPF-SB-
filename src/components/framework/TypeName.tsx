// SPDX-License-Identifier: Apache-2.0
import { Fragment } from "react";

/** A prototype type's name that never breaks inside a hyphenated word, such as "Low-code". */
export function TypeName({ name }: { name: string }) {
  return <span>{name.split(" ").map((w, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      {w.includes("-") ? <span className="whitespace-nowrap">{w}</span> : w}
    </Fragment>
  ))}</span>;
}
