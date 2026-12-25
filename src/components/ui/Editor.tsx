"use client";
import { useState } from "react";
import { UploadField } from "./UploadField";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { fields, schema } from "@/features/portfolio/fields";
import type { Entry, Section } from "@/features/portfolio/data";
export function Editor({
  section,
  entry,
  onSave,
}: {
  section: Section;
  entry?: Entry;
  onSave: (values: Entry) => Promise<boolean>;
}) {
  const [uploading, setUploading] = useState(false);
  const {
    register,
    setValue,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Entry>({
    resolver: zodResolver(schema(section)),
    values: entry,
  });
  return (
    <form
      noValidate
      onSubmit={handleSubmit(async (values) => {
        if (uploading || !(await onSave(values))) return;
        if (section === "messages") reset();
      })}
      className="grid gap-4 sm:grid-cols-2"
    >
      {fields[section].map(([key, label, type, optional]) => {
        const props = {
          ...register(key),
          defaultValue: entry?.[key],
          autoComplete:
            section === "messages" && (key === "name" || key === "email")
              ? key
              : undefined,
          "aria-invalid": !!errors[key],
          "aria-describedby": errors[key] ? key + "-error" : undefined,
        };
        return (
          <div
            key={key}
            className={
              type === "area" || key === "subject" ? "sm:col-span-2" : ""
            }
          >
            <label>
              {label}
              {optional && " (optional)"}
              {type === "area" ? (
                <textarea rows={4} {...props} />
              ) : Array.isArray(type) ? (
                <select {...props}>
                  {type.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              ) : (
                <input type={type ?? "text"} {...props} />
              )}
              {errors[key] && (
                <span id={key + "-error"} className="text-error" role="alert">
                  {errors[key]?.message}
                </span>
              )}
            </label>
            {(key === "image" || key === "resume") && (
              <UploadField
                key={entry?.[key]}
                field={key}
                disabled={uploading || isSubmitting}
                setBusy={setUploading}
                onReady={(url) =>
                  setValue(key, url, {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }
              />
            )}
          </div>
        );
      })}
      <div className="sm:col-span-2">
        <button disabled={isSubmitting || uploading} className="btn primary">
          {section === "messages" ? "Send message" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
