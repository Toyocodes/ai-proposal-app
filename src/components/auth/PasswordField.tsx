"use client";

import { useState } from "react";
import { TextField } from "@/components/ui/Field";

type PasswordFieldProps = { id: string; label: string; placeholder?: string; autoComplete: string };

export function PasswordField(props: PasswordFieldProps) {
  const [shown, setShown] = useState(false);
  return (
    <div className="relative">
      <TextField {...props} name={props.id} type={shown ? "text" : "password"} className="pr-[74px]" />
      <button
        type="button"
        aria-label={shown ? "Hide password" : "Show password"}
        onClick={() => setShown(!shown)}
        className="absolute right-px bottom-px h-11 rounded-[11px] px-3.5 text-sm font-semibold text-link"
      >
        {shown ? "Hide" : "Show"}
      </button>
    </div>
  );
}
