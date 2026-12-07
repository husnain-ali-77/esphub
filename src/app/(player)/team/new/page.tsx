import { requireUser } from "@/lib/auth";
import { gamesOf } from "@/lib/data";
import { CITIES, GAME_NAMES } from "@/lib/games";
import { createTeam } from "@/app/actions";
import { Field, Form, Submit } from "@/components/form";
import { Card, PageHeader } from "@/components/ui";

export const metadata = { title: "Create a team" };

export default async function NewTeam() {
  const u = await requireUser(["player"]);
  const mine = (await gamesOf(u.id)).map((g) => g.game);
  const games = [...mine, ...GAME_NAMES.filter((g) => !mine.includes(g))];
  return (
    <>
      <PageHeader title="Create a team" back="/team" sub="You'll be the captain. Invite players from Find Players." />
      <Card className="max-w-lg">
        <Form action={createTeam}>
          <Field name="name" label="Team name" placeholder="e.g. Team Alpha" required />
          <Field name="game" label="Game" as="select" options={games} defaultValue={games[0]} />
          <Field name="city" label="City" as="select" options={["", ...CITIES]} defaultValue={u.city} />
          <Submit>Create team</Submit>
        </Form>
      </Card>
    </>
  );
}
