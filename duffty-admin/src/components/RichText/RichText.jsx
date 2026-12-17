// Small rich-text editor (TipTap): bold, italic, headings, lists, links
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import styles from './RichText.module.scss';

export default function RichText({ value, onChange }) {
  const editor = useEditor({
    extensions: [StarterKit.configure({ link: false }), Link.configure({ openOnClick: false })],
    content: value,
    onUpdate: ({ editor: e }) => onChange(e.getHTML() === '<p></p>' ? '' : e.getHTML()),
  });
  if (!editor) return null;
  const btn = (label, action, active) => <button type="button" className={active ? styles.on : ''} onClick={action}>{label}</button>;
  const link = () => { const url = window.prompt('Link URL', editor.getAttributes('link').href || 'https://'); if (url === null) return; if (!url) editor.chain().focus().unsetLink().run(); else editor.chain().focus().setLink({ href: url }).run(); };
  return (
    <div className={styles.wrap}>
      <div className={styles.bar}>
        {btn(<b>B</b>, () => editor.chain().focus().toggleBold().run(), editor.isActive('bold'))}
        {btn(<i>I</i>, () => editor.chain().focus().toggleItalic().run(), editor.isActive('italic'))}
        {btn('H2', () => editor.chain().focus().toggleHeading({ level: 2 }).run(), editor.isActive('heading', { level: 2 }))}
        {btn('H3', () => editor.chain().focus().toggleHeading({ level: 3 }).run(), editor.isActive('heading', { level: 3 }))}
        {btn('• List', () => editor.chain().focus().toggleBulletList().run(), editor.isActive('bulletList'))}
        {btn('1. List', () => editor.chain().focus().toggleOrderedList().run(), editor.isActive('orderedList'))}
        {btn('Link', link, editor.isActive('link'))}
        {btn('↺', () => editor.chain().focus().undo().run())}
      </div>
      <EditorContent editor={editor} className={styles.content} />
    </div>
  );
}
