import { BookOpen, Bot, Heart, Layers, SearchX, Smartphone, Eye, MessagesSquare, Mic, Moon, Rocket, Stethoscope, Target, Timer, Users, ClipboardList, Megaphone, Star } from "lucide-react";
import { Cite, FigRef, Figure, H3, Prose, Section, TableRef, Term, Todo } from "@/components/blog/primitives";
import { Scrolly } from "@/components/blog/Scrolly";
import { LookingBack } from "@/components/blog/LookingBack";
import { Blocks, Callout, CardGrid, GoodBad, LinkRows, Path, Reasons, StatCard } from "@/components/blog/blocks";
import { ProblemStory } from "@/figures/MemoryFilter";
import { StakeholderMap } from "@/figures/StakeholderMap";
import { WhyChose } from "@/figures/WhyChose";
import { AffinityBoard } from "@/figures/AffinityBoard";
import { Compare } from "@/figures/IdeasFigures";
import { IdeaJourney } from "@/figures/IdeaJourney";
import { TextCuts, Timeline } from "@/figures/IterationFigures";
import { StoryToDiary } from "@/figures/StoryToDiary";
import { CardsFlow } from "@/figures/CardsFlow";
import { FeedbackTable, GoalsScorecard, TestingStory } from "@/figures/EvaluationFigures";
import { FinalPrototype } from "@/figures/FinalPrototype";

export function Problem() {
  return (
    <Section id="problem" kicker="Why this matters" lede="See what gets lost between one patient’s visits.">
      <Scrolly
        id="memory"
        caption="Maya's twelve weeks between two visits, drawn with illustrative data (not a real patient). Each step changes the picture. Statistics from Morin et al. (2024), Clegg-Kraynok et al. (2023) and Ontario Health (2025)."
        graphic={(step) => <ProblemStory step={step} />}
        steps={[
          {
            title: "Meet Maya",
            body: (
              <p>
                Maya is a fictional university student with insomnia. She sees her <Term k="pcp">primary care provider</Term> every few months.
              </p>
            ),
          },
          {
            title: "84 nights later",
            body: (
              <p>
                Some nights are fine; some, like an exam week, are terrible. 16.3% of adults in Canada meet the criteria for insomnia disorder <Cite ids="morin2024" />.
              </p>
            ),
          },
          { title: "The visit", body: <p>In a short appointment, the provider asks: how have you been sleeping?</p> },
          {
            title: "What memory keeps",
            body: (
              <p>
                Research shows memory favours the worst and latest moments, a pattern called <Term k="peakend">peak-end bias</Term> <Cite ids="horwitz2023" />.
              </p>
            ),
          },
          {
            title: "The decision",
            body: (
              <p>
                From those nights, the provider decides whether to adjust the medication or refer Maya to cognitive behavioural therapy (<Term k="cbti">CBT-I</Term>), the first-line treatment <Cite ids="ontario2025" />.
              </p>
            ),
          },
          {
            title: "The usual tools fall short",
            body: (
              <p>
                Paper <Term k="diary">sleep diaries</Term> are often filled in late, from memory <Cite ids="clegg2023" />. Sleep trackers often count time awake as sleep <Cite ids="chinoy2021" />.
              </p>
            ),
          },
          {
            title: "Our problem",
            tone: "border-primary dark:border-brand",
            body: (
              <p>
                <b>We focused on university students with insomnia. Patients struggle to recall months of nights, so primary care providers make treatment decisions from a few remembered ones. Patients may feel their care differs from experiences.</b>
              </p>
            ),
          },
        ]}
      />
      <Blocks>
        <H3>Why we chose it</H3>
      </Blocks>
      <Scrolly
        graphicWidth="normal"
        graphicIsText={false}
        graphic={(step, go) => <WhyChose step={step} go={go} />}
        steps={[
          { title: "It is close to us.", tone: "border-honey", body: <p>As students, we know how easily sleep slips around exams and deadlines.</p> },
          {
            title: "It is common.",
            tone: "border-lavender",
            body: (
              <p>
                Just over 20% of adults in Ontario report trouble falling or staying asleep <Cite ids="ontario2025" />.
              </p>
            ),
          },
          { title: "No tool we found fits the visit.", tone: "border-dusk", body: <p>None of the 17 sleep apps and services we reviewed is built for insomnia in a short primary care visit.</p> },
        ]}
      />
    </Section>
  );
}

export function Stakeholders() {
  return (
    <Section id="stakeholders" kicker="Who is affected">
      <Scrolly
        id="stakeholders"
        graphicWidth="normal"
        caption="Stakeholder map. Direct stakeholders sit on the inner ring, indirect ones on the outer ring. Each step highlights a group; tap any circle to see its role, what it gains and what it costs."
        graphic={(step) => <StakeholderMap step={step} />}
        steps={[
          {
            title: "Direct: university students and young adults",
            body: <p>Young adults and university students experiencing insomnia are primary stakeholders. These individuals are directly affected due to having busy schedules and difficulty recalling past sleep habits which can make it challenging to communicate their experiences and constantly track their sleep.</p>,
          },
          {
            title: "Direct: primary care providers",
            body: <p>Primary care providers are direct stakeholders since they mainly rely on the patient’s ability to recall issues when it comes to assessing sleep concerns and deciding treatment directions.</p>,
          },
          {
            title: "Indirect stakeholders",
            body: (
              <p>Indirect stakeholders include therapists that provide treatment for ongoing sleep difficulties, such as Cognitive Behavioral Therapy for Insomnia (CBT-I). These individuals may highly benefit from improved patient information, specifically on daily sleep habits and long-term progress over time. Family members and caregivers are indirectly affected since an individual’s sleep habits can also unknowingly influence daily routines, relationships and overall well-being. Lastly, campus health clinics and broader healthcare systems may benefit greatly from strengthened patient-provider communication with informed decision-making practices for insomnia management.</p>
            ),
          },
        ]}
      />
    </Section>
  );
}

export function Inquiry() {
  return (
    <Section id="inquiry" kicker="How we learned" lede="Three methods, one wall of notes, five insights.">
      <Blocks wide>
        <CardGrid
          items={[
            { icon: BookOpen, tone: "lavender", title: "6 database searches + 17 products", body: "Literature research in Scopus and PitchBook on recall bias, wearable accuracy and access to CBT-I, plus a review of existing sleep apps and services." },
            {
              icon: MessagesSquare,
              tone: "honey",
              title: "3 patient interviews",
              body: "Young adults with sleep problems, ages 21, 21 and 23, about their nights, visits and tracking. Notes were anonymised.",
            },
            {
              icon: Users,
              tone: "dusk",
              title: "4 community partners",
              body: (
                <>
                  A <Term k="cocreation">co-creation session</Term> with an Ontario Health Team representative, a patient partner who lives with sleep apnea, and two course instructors.
                </>
              ),
            },
          ]}
        />
      </Blocks>
      <Scrolly
        id="affinity"
        caption="Affinity diagram built from our interview notes, co-creation notes and reading. Notes are short paraphrases; colour shows the source. The steps group them and then walk through the five insights."
        graphic={(step, go) => <AffinityBoard step={step} go={go} />}
        steps={[
          { title: "Every observation on a note", body: <p>We wrote each observation on a note, coloured by source: interviews, community partners or literature.</p> },
          { title: "Five groups", body: <p>Putting similar notes together gave five insights. The next steps take them one at a time.</p> },
          {
            title: "1. Memory keeps the worst and the latest nights",
            body: (
              <p>
                All three interviewees tracked sleep only in their heads; one said the most frustrating nights come to mind first. In older adults, recalled trouble sleeping did not match day-to-day ratings <Cite ids="mindlis2026" />.
              </p>
            ),
          },
          {
            title: "2. Neither the patient nor the watch is the whole truth",
            body: (
              <p>
                One interviewee once felt two or three hours of sleep as about seven, while trackers often count lying awake as sleep <Cite ids="chinoy2021" />. An instructor saw the gap itself as useful information.
              </p>
            ),
          },
          {
            title: "3. Tracking fails when it gives nothing back",
            body: (
              <p>
                One interviewee kept no record because she saw little value in it, but would use a voice app that showed trends. Among university students, only 37% of paper diary entries were completed on time <Cite ids="clegg2023" />.
              </p>
            ),
          },
          {
            title: "4. People know the advice; they need help acting on it",
            body: <p>One student avoided seeing a provider because she expected advice she already knew, such as putting her phone away, yet named her phone in bed as her biggest barrier.</p>,
          },
          {
            title: "5. Treatment without pills is hard to reach",
            body: (
              <p>
                One person we interviewed said a visit usually goes like this: explain the problem, get pills, come back for more. They did not want to rely on pills. Guidelines say to try <Term k="cbti">CBT-I</Term>, a treatment without pills, first, but few patients are sent to it <Cite ids="koffel2018" />.
              </p>
            ),
          },
        ]}
      />
    </Section>
  );
}

export function Ideas() {
  return (
    <Section id="ideas" kicker="From insight to idea" lede="Two solutions to one problem: an app that keeps the record, and cards that change a habit.">
      <Scrolly
        id="ideation"
        caption="How we got from a broad topic to two concepts, weeks 3 to 6: AI use case cards, timed sketches, ranked ideas, the concept slides we showed our partners, and what co-creation changed. Select any image to enlarge it."
        graphic={(step, go) => <IdeaJourney step={step} go={go} />}
        steps={[
          {
            title: "Week 3 · Too broad",
            body: <p>We began with health monitoring between visits for any long-term condition. Our teaching assistant called it “a very broad problem”, so we narrowed it to <b>one condition: insomnia</b>.</p>,
          },
          {
            title: "Week 4 · Six personas",
            body: <p>Each of us filled in an AI use case card for a different persona. Most used AI to <b>spot changes between visits and summarize them</b>.</p>,
          },
          {
            title: "Week 4 · Sketching",
            body: <p>In a timed session, we each sketched six ideas under constraints such as “no technology”, swapped sheets, built on each other's ideas and <b>ranked them by feasibility</b>.</p>,
          },
          {
            title: "Week 4 · Three ideas",
            body: <p><b>Three ideas</b> ranked highest: one health record with an AI assistant, gamified tracking with an AI companion, and AI monitoring that alerts the clinic.</p>,
          },
          {
            title: "Week 5 · Two concepts",
            body: <p>We joined the daily check-in and the summary before a visit into an <b>AI sleep assistant</b>, and made a paper version: a <b>sleep chart with coloured stickers</b>. The AI only organizes data; the provider decides.</p>,
          },
          {
            title: "Week 6 · Co-creation",
            tone: "border-primary dark:border-brand",
            body: (
              <>
                <p>
                  Our <Term k="partners">partners</Term> and instructors changed three things:
                </p>
                <ul>
                  <li>
                    <b>who it is for:</b> students and young adults;
                  </li>
                  <li>
                    <b>a watch-vs-diary check</b>, since self-reports can check the tracker;
                  </li>
                  <li>
                    <b>Sleep Habit Cards</b> instead of a second tracker: one small, research-based habit per card, such as no caffeine late in the day <Cite ids="drake2013" />.
                  </li>
                </ul>
              </>
            ),
          },
        ]}
      />
      <Blocks>
        <H3>How the insights shaped them</H3>
        <LinkRows
          rows={[
            { n: 1, from: "People forget most of their nights", to: "Record a little every day, not at the visit" },
            {
              n: 2,
              from: "Neither the patient nor the watch is always right",
              to: (
                <>
                  <b>SleepSnap</b> app: the patient's diary leads; a <Term k="wearable">wearable</Term> only cross-checks
                </>
              ),
            },
            { n: 3, from: "People stop tracking when they get nothing back", to: "A 15-second spoken story, and patients see their own summary too" },
            { n: 5, from: "Treatment without pills is hard to reach", to: "A summary that helps choose between medication and CBT-I" },
            { n: 4, from: "People know the advice but don't act on it", to: <b>Sleep Habit Cards</b> },
          ]}
        />
      </Blocks>
      <Scrolly
        id="compare"
        caption="The two solutions side by side: what each is, its strengths and weaknesses, and which insights it answers. The last step shows how they can be used together while each still works alone."
        graphic={(step, go) => <Compare step={step} go={go} />}
        steps={[
          { title: "SleepSnap: the tech solution", body: <p>The app gives the provider <b>a complete record</b>, but needs a phone, a daily habit and careful handling of AI errors and privacy.</p> },
          { title: "Sleep Habit Cards: the non-tech solution", body: <p>The cards need <b>no technology</b> and turn known advice into action, but the provider sees only what the patient brings.</p> },
          {
            title: "Better together",
            body: <p>As our teaching assistant noted, both rely on self-report. Together, <b>the cards suggest a change and the app shows whether sleep changed</b>; each still works alone.</p>,
          },
        ]}
      />
    </Section>
  );
}

export function Iteration() {
  return (
    <Section id="iteration" kicker="How the designs evolved" lede="Three versions each. Every change traces back to a person who tried them.">
      <Scrolly
        id="timeline"
        caption="How both solutions changed across three versions: for each version, first the app and then the cards, with what changed next and who prompted it. Select an image to enlarge it."
        graphic={(step, go) => <Timeline step={step} go={go} />}
        steps={[
          {
            title: "V.0 app · weeks 7–8",
            body: <p>Grey, clickable wireframes. Peers asked how messy speech becomes reliable data, so the AI got strict rules.</p>,
          },
          {
            title: "V.0 cards",
            body: <p>Sticky notes, then printed cards with a weekly checklist and a level. A fixed level doesn't fit everyone, so it went.</p>,
          },
          {
            title: "V.1 app · week 9",
            body: <p>Peer testing said: too much to read. Every screen got shorter (<FigRef id="textcuts" />), and medicines got their own section.</p>,
          },
          {
            title: "V.1 cards",
            body: <p>Colour cards, matching stickers and monthly calendars, because one undated week of boxes told a provider too little.</p>,
          },
          {
            title: "Final app · December",
            body: (
              <p>
                After <Term k="demoday">Demo Day</Term>, habit cards moved into the app, patients got their own copy of the provider's summary, and a Larger text switch was added.
              </p>
            ),
          },
          {
            title: "Final cards",
            body: (
              <>
                <p>After Demo Day: a <b>star</b> for colour-blind users and a <b>QR code</b> to the research. We also:</p>
                <ul>
                  <li>altered background colours by making them lighter for cards that may seem harder to read</li>
                  <li>slightly increased the font size</li>
                  <li>reduced the colours of the small decorative icons</li>
                </ul>
              </>
            ),
          },
        ]}
      />
      <Scrolly
        id="ai"
        caption="How the final versions work. Steps 1–6: the app, using the story our testers type; hover a phrase or a row to link them, and note that only step 2 uses AI. Steps 7–12: the paper cards, with card texts from the final deck and an example month on the calendar."
        graphic={(step, go) => (
          <div>
            <div className="no-print mb-3 flex justify-center gap-1 rounded-full bg-muted p-1">
              {[
                { label: "SleepSnap app", at: 0, on: step < 6, icon: <Smartphone className="size-4" /> },
                { label: "Sleep Habit Cards", at: 6, on: step >= 6, icon: <Layers className="size-4" /> },
              ].map((t) => (
                <button key={t.label} type="button" onClick={() => go(t.at)} className={"flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition " + (t.on ? "bg-primary text-primary-foreground dark:bg-brand dark:text-brand-foreground" : "text-muted-foreground")}>
                  {t.icon} {t.label}
                </button>
              ))}
            </div>
            {step < 6 ? <StoryToDiary step={step} go={go} /> : <CardsFlow step={step - 6} go={(i) => go(i + 6)} />}
          </div>
        )}
        steps={[
          { title: "1 · Maya tells her night", body: <p>She speaks, types or taps her answers, in about 15 seconds.</p> },
          {
            title: "2 · AI sorts the words",
            tone: "border-lavender",
            body: (
              <p>
                A <Term k="selfhosted">self-hosted</Term> language model sorts her words into the fields of a standard sleep diary. This is the AI's only job, and it never guesses what she didn't say.
              </p>
            ),
          },
          { title: "3 · Code checks", tone: "border-sea", body: <p>Plain code checks every answer: values in range, times that add up, notes that match her words exactly.</p> },
          { title: "4 · Maya confirms", body: <p>She confirms approximate answers with ✓, fixes anything wrong or answers “I don't know”, and always rates her own sleep.</p> },
          { title: "5 · Code calculates", tone: "border-sea", body: <p>Every number the provider sees is calculated by code from confirmed answers. The AI never diagnoses.</p> },
          { title: "6 · Maya shares", body: <p>Nothing reaches the provider until she taps Approve & share, and she can stop sharing at any time.</p> },
                  { title: "Cards 1 · Start small", body: <p>Pick one or two cards that fit your life.</p> },
          { title: "Cards 2 · Read and learn", body: <p>The front names one small habit. The back says why it may help and links it to something you already do.</p> },
          { title: "Cards 3 · Add a sticker", body: <p>On each day you do the habit, put its sticker on the calendar.</p> },
          { title: "Cards 4 · Rate each week", body: <p>Each week, circle how hard and how useful it was.</p> },
          { title: "Cards 5 · Adjust", body: <p>Add a card, switch one or take a break. Missing a day is okay.</p> },
          {
            title: "Cards 6 · At the visit",
            tone: "border-primary dark:border-brand",
            body: <p>The patient brings the calendar and sorts the cards: helped, didn't help, not tried yet. The provider sees what they actually did.</p>,
          },
        ]}
      />
    </Section>
  );
}

export function Evaluation() {
  return (
    <Section id="evaluation" kicker="What testers told us" lede="What classmates, our teaching assistant and Demo Day visitors said, and what we did about it.">
      <Scrolly
        id="testing"
        caption="Feedback as a conversation: on the left, what testers said (paraphrased unless in quotation marks); on the right, what we changed. The first step shows who tested, with the poster we presented at Demo Day."
        graphic={(step, go) => <TestingStory step={step} go={go} />}
        steps={[
          {
            title: "Who tried it",
            body: (
              <p>
                Classmates tested each version in a <Term k="walkthrough">cognitive walkthrough</Term>: a task with no instructions, such as logging a night with an energy drink, a melatonin and a headache. Our teaching assistant commented every week, and Demo Day visitors tried both solutions.
              </p>
            ),
          },
          {
            title: "Peer testing",
            body: (
              <p>
                Testers liked <b>speaking instead of typing</b>, with typing as an option in public or quiet places, and the cards' <b>practical tips and reasons</b> for each habit. They stumbled on <b>too much text</b> and on <b>where to log melatonin</b>, felt one fixed card level does not fit everyone, and found some card titles unclear.
              </p>
            ),
          },
          {
            title: "Our teaching assistant",
            body: <p>Two comments changed the morning check-in: drop a question that was hard to answer, and never suggest a sleep rating.</p>,
          },
          {
            title: "Demo Day",
            tone: "border-primary dark:border-brand",
            body: (
              <p>
                Visitors valued that <b>patients check every AI answer</b>. They asked for the patient's own copy of the summary, bigger text and a second cue besides colour. Views on the weekly checklist and the calendar were mixed; we kept the calendar, which shows the provider <b>which habits the patient tried</b>.
              </p>
            ),
          },
        ]}
      />
      <Blocks>
        <p>
          <b>Before and after.</b> Feedback changed both solutions: every screen of the check-in, and the cards' levels, checklist, back side and guide (<FigRef id="textcuts" />). <TableRef id="feedback" /> links each piece of feedback, including from organization representatives, to what we changed or why we did not.
        </p>
      </Blocks>
      <Scrolly
        id="textcuts"
        graphicWidth="normal"
        caption="Before and after, for both solutions: first the app's check-in screens after peer testing (we kept questions, answer choices, main buttons, the medicine safety note and the note for the provider), then the habit cards after peer testing and Demo Day. Scroll inside a phone to see the whole screen."
        graphic={(step, go) => <TextCuts step={step} go={go} />}
        steps={[
          { title: "Story screen", body: <p>For every line we asked: does the patient need this to answer? Seven hints became six icon tiles.</p> },
          { title: "Here's what I heard", body: <p>Seven rows became five, yellow dots became check marks, and sleep quality became five faces.</p> },
          {
            title: "Habits page",
            body: <p>Our teaching assistant found “Was yesterday different from usual?” hard to answer first thing in the morning, so it went; patients now tap what happened.</p>,
          },
          { title: "Cards: one calendar for all habits", body: <p>Instead of ticking boxes on each card, you now <b>mark every habit on one monthly calendar</b> with its own sticker colour and shape. We also <b>replaced the levels</b> with difficulty and usefulness scales, since everyone's level is different.</p> },
          { title: "Cards: how to do it", body: <p>Testers found “habit stacking” unclear, so the back now gives <b>plain tips for fitting the habit into your day</b>, like “after eating lunch, make a cup of herbal tea”.</p> },
          { title: "Cards: more information", tone: "border-primary dark:border-brand", body: <p>Visitors asked for more information, so <b>a QR code</b> on the guide links to the research.</p> },
        ]}
      />
      <Scrolly
        table="feedback"
        caption="Feedback and the resulting changes. Switch between the app and the cards, filter by what changed or is still open, and open a before-and-after where there is one."
        graphic={(step, go) => <FeedbackTable step={step} go={go} />}
        steps={[
          { title: "Feedback on the app", body: <p>Most comments on the app <b>led to a change</b>. A few are still open, like confirming answers in a rush.</p> },
          { title: "Feedback on the cards", tone: "border-primary dark:border-brand", body: <p>Testers shaped the <b>calendar and the guide</b>. For a pilot, providers would get the cards <b>for free</b> to hand out to patients.</p> },
        ]}
      />
    </Section>
  );
}

export function Reflection() {
  return (
    <Section id="reflection" kicker="Looking back" lede="Did we solve the problem? Here is what worked and what is still open.">
      <Scrolly
        table="goals"
        caption="Our goals at the start of the term compared with where we ended. “Built” means built and tried by testers, but not yet shown to work in real care. Select a goal to see it."
        graphic={(step, go) => (
          <GoalsScorecard step={step} go={go} />
        )}
        steps={[
          {
            title: "Visits based on months, not memory",
            body: <p>A one-minute check-in builds a sleep diary every night. <b>Still open:</b> will people keep logging for months?</p>,
          },
          {
            title: "A clear picture for the provider",
            body: (
              <p>
                The Sleep Snapshot fits on one page. <b>Still open:</b> no provider has used it in a real visit. Charted blood-pressure data took no longer to discuss than paper <Cite ids="cohen2022" />, but that was a different condition.
              </p>
            ),
          },
          {
            title: "Patients see which habits help",
            body: <p>The app compares nights with and without a habit. <b>Still open:</b> that shows a link, not proof.</p>,
          },
          {
            title: "Keep health data safe",
            body: <p>The AI is self-hosted and nothing is shared without approval. <b>Still open:</b> hosting in Canada and a privacy review.</p>,
          },
        ]}
      />
      <Scrolly
        steps={[
          { title: "What we learned", body: <p>Three lessons we will take into our next project.</p> },
          { title: "What we'd do differently", body: <p>Three changes to how we would work next time.</p> },
          { title: "Next 1 · Test the summary", tone: "border-dusk", body: <p>Campus health providers try the summary.</p> },
          { title: "Next 2 · Usability test", tone: "border-sea", body: <p>Older adults try the app.</p> },
          { title: "Next 3 · Privacy review", tone: "border-lavender", body: <p>A privacy review, with hosting in Canada.</p> },
        ]}
        graphic={(step, go) => (
            <LookingBack
              tab={Math.min(step, 2)}
              onTab={go}
              pick={Math.max(0, step - 2)}
              onPick={(i) => go(2 + i)}
            lessons={[
              { icon: Target, tone: "honey", lead: "Picking one condition helped.", text: "Once we chose insomnia, we knew who to talk to, which sleep diary to use and what the provider has to decide." },
              { icon: Eye, tone: "sea", lead: "Watching people use it taught us more than asking them.", text: "When classmates tried the app on their own, we saw problems we had missed, like nowhere to log melatonin." },
              { icon: Bot, tone: "lavender", lead: "The AI should do less.", text: "At first the AI was going to write the summary. After technical consultants pushed back, it only sorts the patient's words; code does the rest." },
            ]}
            swaps={[
              { icon: Stethoscope, tone: "dusk", now: "We never talked to a primary care provider.", next: "Talk to providers from the start." },
              {
                icon: Timer,
                tone: "honey",
                now: (
                  <>
                    Our first ideas came before we looked closely at the interviews.
                  </>
                ),
                next: "Go through the interviews first, then brainstorm.",
              },
              { icon: Moon, tone: "sea", now: "Classmates tried each version for a few minutes.", next: "Ask people with insomnia to use it for at least two weeks." },
            ]}
            next={[
              { label: "Test the summary", sub: "with campus health providers", tone: "dusk", why: "No provider has read a Sleep Snapshot in a real visit yet." },
              { label: "Usability test", sub: "with older adults", tone: "sea", why: "Demo Day visitors worried older adults may find it hard." },
              { label: "Privacy review", sub: "under PHIPA, hosted in Canada", tone: "lavender", why: "Sleep and medicine data are sensitive." },
            ]}
            footer={
              <p>
                <FigRef id="final" /> lets you try the final prototype yourself.
              </p>
            }
          />
        )}
      />
      <Figure id="final" caption="The final SleepSnap prototype, live. Load it here or open it full screen; “Start as Maya” fills the app with eight weeks of made-up data.">
        <FinalPrototype />
      </Figure>
    </Section>
  );
}
