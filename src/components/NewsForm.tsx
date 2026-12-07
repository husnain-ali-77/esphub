import { postNews } from "@/app/actions";
import { Field, Form, Submit } from "./form";

export function NewsForm({ disabled }: { disabled?: boolean }) {
  return (
    <Form action={postNews}>
      <Field name="title" label="Headline" placeholder="e.g. FAST Campus Cup registration is open" required />
      <Field name="game" label="Topic" as="select" options={["Events", "PUBG Mobile", "Valorant", "Free Fire", "COD Mobile", "Platform"]} defaultValue="Events" />
      <Field name="body" label="Story" as="textarea" placeholder="Write a few short paragraphs." required />
      {disabled ? <p className="text-sm text-muted">You can post news after your account is approved.</p> : <Submit>Post news</Submit>}
    </Form>
  );
}
