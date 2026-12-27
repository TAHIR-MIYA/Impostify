import { useEffect, useRef, useState } from "react";
import { Redirect, router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, TextInput } from "react-native";
import { Screen } from "@/components/Screen";
import { COLORS } from "@/theme";
import { allCaught, isCorrectGuess, roundPoints, tally, Votes } from "@/engine/match";
import { applyRound, statKey } from "@/engine/stats";
import { addRound, champions } from "@/engine/awards";
import { NightCard } from "@/components/NightCard";
import { Drumroll } from "@/components/Drumroll";
import { Confetti } from "@/components/Effects";
import { fx } from "@/services/fx";
import { WordPicker } from "@/components/WordPicker";
import { useGame } from "@/store/useGame";

type Result = "survived" | "guessed" | "normal";

export default function Game() {
  const { players, round, seconds, maxRevotes, anonymous, scores, stats, night, target, set } = useGame();
  const [phase, setPhase] = useState<"talk" | "vote" | "guess" | "done">("talk");
  const [time, setTime] = useState(seconds);
  const [speaker, setSpeaker] = useState(0);
  const [voter, setVoter] = useState(0);
  const [ready, setReady] = useState(false);
  const [pick, setPick] = useState("");
  const [votes, setVotes] = useState<Votes>({});
  const [out, setOut] = useState<string[]>([]);
  const [tied, setTied] = useState<string[]>([]);
  const [slots, setSlots] = useState(round?.imposterIds.length ?? 1);
  const [revotes, setRevotes] = useState(0);
  const [correct, setCorrect] = useState<string[]>([]);
  const [guess, setGuess] = useState("");
  const [result, setResult] = useState<Result>("normal");
  const [points, setPoints] = useState<Record<string, number>>({});
  const [log, setLog] = useState<string[]>([]);

  const received = useRef<Record<string, number>>({});
  const [ended, setEnded] = useState(false);

  useEffect(() => {
    if (phase !== "talk") return;
    const t = setInterval(() => setTime(v => Math.max(0, v - 1)), 1000);
    return () => clearInterval(t);
  }, [phase]);
  if (!round) return <Redirect href="/setup" />;

  const name = (id: string) => { const p = players.find(x => x.id === id); return p ? `${p.avatarId} ${p.name}` : ""; };
  const finish = (r: Result, voters: string[]) => {
    if (phase === "done") return;
    const earned = roundPoints(players.map(p => p.id), round.imposterIds, voters, r);
    const total = { ...scores };
    for (const id in earned) total[id] = (total[id] ?? 0) + earned[id];
    const seeded = { ...stats };
    for (const p of players) seeded[statKey(p.name)] ??= { name: p.name, points: scores[p.id] ?? 0, games: 0, wins: 0, imposterWins: 0, crewWins: 0 };
    set({ night: addRound(night, players, round.imposterIds, earned, r !== "normal", voters, received.current) });
    set({ scores: total, stats: applyRound(seeded, players, round.imposterIds, earned, r === "normal") });
    setPoints(earned); setResult(r); setPhase("done");
  };

  const confirmVote = () => {
    fx("tap");
    const next = { ...votes, [players[voter].id]: pick };
    setPick(""); setReady(false);
    if (voter + 1 < players.length) { setVotes(next); return setVoter(voter + 1); }
    const t = tally(next, slots);
    const allOut = [...out, ...t.out];
    for (const id in t.counts) received.current[id] = (received.current[id] ?? 0) + t.counts[id];
    const voters = [...new Set([...correct, ...Object.keys(next).filter(v => round.imposterIds.includes(next[v]))])];
    setLog([...log, ...Object.entries(t.counts).map(([id, n]) =>
      `${name(id)}: ${n}` + (anonymous ? "" : ` (${Object.keys(next).filter(v => next[v] === id).map(name).join(", ")})`))]);
    setOut(allOut); setCorrect(voters); setVotes({}); setVoter(0);
    if (t.tied.length && revotes < maxRevotes) { setTied(t.tied); setSlots(t.left); return setRevotes(revotes + 1); }
    // An unresolved tie leaves those players in, so a tied imposter survives.
    if (allCaught(round.imposterIds, allOut)) setPhase("guess");
    else finish("survived", voters);
  };

  const button = (label: string, press: () => void, on = true) => (
    <Pressable key={label} onPress={press} style={[s.button, !on && s.plain]}><Text style={[s.label, !on && s.dark]}>{label}</Text></Pressable>
  );
  const title = (text: string) => <Text style={s.title}>{text}</Text>;
  const current = players[voter];

  return (
    <Screen title="Impostify" tone="purple" back={false}>
      <ScrollView contentContainerStyle={s.page}>
        {phase === "talk" && <>
          {title(`${Math.floor(time / 60)}:${String(time % 60).padStart(2, "0")}`)}
          <Text style={s.text}>{time ? `${players[speaker].avatarId} ${players[speaker].name}, give a clue` : "Time’s up"}</Text>
          {button("Next speaker", () => setSpeaker((speaker + 1) % players.length), false)}
          {button("Start voting", () => setPhase("vote"))}
        </>}
        {phase === "vote" && !ready && <>
          {title(`Pass to ${current.name}`)}
          <Text style={s.text}>Vote {voter + 1} of {players.length}{revotes ? `, revote ${revotes}` : ""}</Text>
          {button("I’m ready to vote", () => setReady(true))}
        </>}
        {phase === "vote" && ready && <>
          {title(`${current.name}, who is suspicious?`)}
          {players.filter(p => p.id !== current.id && !out.includes(p.id) && (!revotes || tied.includes(p.id)))
            .map(p => button(name(p.id), () => setPick(p.id), pick === p.id))}
          {!!pick && button("Confirm vote", confirmVote)}
        </>}
        {phase === "guess" && <>
          {title("Caught! One last guess")}
          <Text style={s.text}>Hand the device to {round.imposterIds.map(name).join(", ")}.</Text>
          <WordPicker categoryId={round.word.categoryId} value={guess} onChange={setGuess} />
          {button("Lock in guess", () => guess.trim() && finish(isCorrectGuess(guess, round.word.word) ? "guessed" : "normal", correct))}
        </>}
        {phase === "done" && <Drumroll>
          <Confetti />
          {title(result === "normal" ? "The crew wins!" : "Imposters win!")}
          <Text style={s.text}>The word was {round.word.word}.{round.decoy ? ` Undercover word: ${round.decoy}.` : ""} Imposters: {round.imposterIds.map(name).join(", ")}</Text>
          {log.map((line, i) => <Text key={i} style={s.text}>{line}</Text>)}
          {champions(night, target).length > 0 && title(`👑 ${champions(night, target).join(" and ")} won the night!`)}
          {title("Tonight")}
          {Object.values(night).sort((x, y) => y.points - x.points).map(p =>
            <Text key={p.name} style={s.text}>{p.name}: {p.points}{target ? ` / ${target}` : ""}</Text>)}
          {(ended || champions(night, target).length > 0) ? <>
            <NightCard night={night} />
            {button("Start a new night", () => { set({ night: {}, round: null }); router.replace("/setup"); })}
          </> : <>
            {button("Play again, same players", () => {
              try { useGame.getState().start(); router.replace("/reveal"); }
              catch { router.replace("/setup"); }
            })}
            {button("End game night", () => setEnded(true), false)}
            {button("Change setup", () => { set({ round: null }); router.replace("/setup"); }, false)}
          </>}
        </Drumroll>}
      </ScrollView>
    </Screen>
  );
}
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  page: { flexGrow: 1, justifyContent: "center", gap: 12, padding: 24, width: "100%", maxWidth: 560, alignSelf: "center" },
  title: { fontSize: 34, fontWeight: "900", textAlign: "center", color: COLORS.ink },
  text: { fontSize: 16, textAlign: "center", color: COLORS.ink },
  button: { backgroundColor: COLORS.purple, borderRadius: 16, padding: 16, alignItems: "center" },
  plain: { backgroundColor: "#262044" }, dark: { color: COLORS.ink },
  label: { color: "#fff", fontWeight: "800", fontSize: 16 },
  input: { backgroundColor: "#262044", borderRadius: 14, padding: 14, color: COLORS.ink }
});
