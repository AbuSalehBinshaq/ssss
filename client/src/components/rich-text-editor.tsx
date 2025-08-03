import { useEffect, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { 
  Bold, 
  Italic, 
  Underline, 
  List, 
  ListOrdered, 
  Link, 
  Image 
} from "lucide-react";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function RichTextEditor({ value, onChange, placeholder = "اكتب المحتوى هنا..." }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value;
    }
  }, [value]);

  const execCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const handleInput = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const toolbarButtons = [
    { command: 'bold', icon: Bold, label: 'عريض' },
    { command: 'italic', icon: Italic, label: 'مائل' },
    { command: 'underline', icon: Underline, label: 'تحته خط' },
    { command: 'insertUnorderedList', icon: List, label: 'قائمة نقطية' },
    { command: 'insertOrderedList', icon: ListOrdered, label: 'قائمة مرقمة' },
    { command: 'createLink', icon: Link, label: 'رابط', prompt: true },
    { command: 'insertImage', icon: Image, label: 'صورة', prompt: true },
  ];

  const handleButtonClick = (button: typeof toolbarButtons[0]) => {
    if (button.prompt) {
      const url = prompt(
        button.command === 'createLink' ? 'أدخل رابط URL:' : 'أدخل رابط الصورة:'
      );
      if (url) {
        execCommand(button.command, url);
      }
    } else {
      execCommand(button.command);
    }
  };

  return (
    <div className="border border-border rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="border-b border-border bg-accent/50 p-2 flex items-center space-x-1 space-x-reverse" dir="ltr">
        {toolbarButtons.map((button, index) => {
          const Icon = button.icon;
          return (
            <Button
              key={index}
              variant="ghost"
              size="sm"
              onClick={() => handleButtonClick(button)}
              className="h-8 w-8 p-0"
              title={button.label}
            >
              <Icon className="h-4 w-4" />
            </Button>
          );
        })}
      </div>

      {/* Editor */}
      <div
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        className="min-h-[200px] p-4 focus:outline-none prose prose-sm max-w-none"
        style={{ direction: 'rtl' }}
        data-placeholder={placeholder}
        dangerouslySetInnerHTML={{ __html: value }}
      />

      <style jsx>{`
        [contenteditable]:empty:before {
          content: attr(data-placeholder);
          color: #9ca3af;
          pointer-events: none;
        }
      `}</style>
    </div>
  );
}
