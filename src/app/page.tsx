import { StartScreen } from "@/components/start-screen";
import { currentSession } from "@/db/session";

/**
 * A new visitor chooses: Maya's morning, with their own copy of her 8 weeks (DEMO-01), or their own
 * sign-up and an empty diary (DEMO-02). A returning tester goes straight back to where they were.
 * No redirect() here: the phone demo re-runs this page in the browser once the session exists.
 */
export default async function StartPage() {
  return <StartScreen hasSession={Boolean(await currentSession())} />;
}
