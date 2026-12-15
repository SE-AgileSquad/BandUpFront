"use client";

import { useTranslate } from "@/i18n/language";

import { useCopy } from "@/i18n/language";
import { useCallback, useEffect } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Italic, Link2, List, ListOrdered, Underline } from "lucide-react";
import { createEditorCopy } from "../constants/editor";

type EssayTextareaProps = {
    value: string;
    onChange: (value: string) => void;
    readOnly: boolean;
    describedBy: string;
};

export function EssayTextarea({ value, onChange, readOnly, describedBy }: EssayTextareaProps) {
    const t = useTranslate();
    const EDITOR_COPY = useCopy(createEditorCopy);
    const updateValue = useCallback((html: string) => onChange(html), [onChange]);

    const editor = useEditor({
        extensions: [StarterKit],
        content: value,
        editable: !readOnly,
        immediatelyRender: false,
        editorProps: {
            attributes: {
                "aria-label": EDITOR_COPY.textareaLabel,
                "aria-describedby": describedBy,
                class: "min-h-[240px] px-[21px] py-[18px] text-[16px] leading-[27px] text-foreground outline-none [&_p]:my-0 [&_p+p]:mt-3 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:text-primary [&_a]:underline",
            },
        },
        onUpdate: ({ editor: current }) => {
            updateValue(current.getHTML());
        },
    }, [describedBy, updateValue]);

    useEffect(() => {
        if (editor && editor.getHTML() !== value) {
            editor.commands.setContent(value || "<p></p>", { emitUpdate: false });
        }
    }, [editor, value]);

    useEffect(() => {
        editor?.setEditable(!readOnly);
    }, [editor, readOnly]);

    const active = useEditorState({
        editor,
        selector: ({ editor: current }) => ({
            bold: current?.isActive("bold") ?? false,
            italic: current?.isActive("italic") ?? false,
            underline: current?.isActive("underline") ?? false,
            bulletList: current?.isActive("bulletList") ?? false,
            orderedList: current?.isActive("orderedList") ?? false,
            link: current?.isActive("link") ?? false,
        }),
    });

    const buttons = editor ? [
        { label: "Bold", icon: Bold, active: active?.bold ?? false, run: () => editor.chain().focus().toggleBold().run() },
        { label: "Italic", icon: Italic, active: active?.italic ?? false, run: () => editor.chain().focus().toggleItalic().run() },
        { label: "Underline", icon: Underline, active: active?.underline ?? false, run: () => editor.chain().focus().toggleUnderline().run() },
        { label: "Bulleted list", icon: List, active: active?.bulletList ?? false, run: () => editor.chain().focus().toggleBulletList().run() },
        { label: "Numbered list", icon: ListOrdered, active: active?.orderedList ?? false, run: () => editor.chain().focus().toggleOrderedList().run() },
        {
            label: "Insert link", icon: Link2, active: active?.link ?? false, run: () => {
                const entered = window.prompt(t("Enter a web address for this link"));
                if (!entered) return;
                const href = /^(https?:|mailto:)/i.test(entered) ? entered : `https://${entered}`;
                try {
                    const parsed = new URL(href);
                    if (!(parsed.protocol === "https:" || parsed.protocol === "http:" || parsed.protocol === "mailto:")) return;
                } catch {
                    return;
                }

                const selection = editor.state.selection;
                if (selection.empty) {
                    editor.chain().focus().insertContent({
                        type: "text",
                        text: entered,
                        marks: [{ type: "link", attrs: { href } }],
                    }).run();
                } else {
                    editor.chain().focus().setLink({ href }).run();
                }
            },
        },
    ] : [];

    return (
        <div className="overflow-hidden rounded-[14px] border border-border bg-primary-soft transition-colors focus-within:border-primary">
            <div dir="ltr" lang="en" className="relative h-[320px] overflow-y-auto overscroll-contain sm:h-[380px]">
                <EditorContent editor={editor} />
                {!value && !editor?.isFocused && (
                    <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 px-[21px] py-[18px] text-[16px] leading-[27px] text-muted-foreground">
                        {EDITOR_COPY.placeholder}
                    </span>
                )}
            </div>
            <div className="flex items-center gap-1 border-t border-border bg-card/60 px-3 py-2" role="toolbar" aria-label={t("Essay formatting")}>
                {buttons.map(({ label, icon: Icon, active, run }, index) => (
                    <button
                        key={label}
                        type="button"
                        title={t(label)}
                        aria-label={t(label)}
                        aria-pressed={active}
                        disabled={readOnly || !editor}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={run}
                        className={`inline-flex size-8 items-center justify-center rounded-md text-foreground hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50 ${active ? "bg-primary-soft text-primary" : ""} ${index === 3 ? "ms-2 border-s border-border ps-2" : ""}`}
                    >
                        <Icon className="size-[17px]" aria-hidden="true" />
                    </button>
                ))}
                <span className="ms-auto text-[12px] leading-5 text-muted-foreground">{editor?.getText().length ?? 0} {t("chars")}</span>
            </div>
        </div>
    );
}
