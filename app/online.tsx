import { useEffect, useRef, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from "react-native";
import { Screen } from "@/components/Screen";
import { COLORS } from "@/theme";
import { callRoom, supabase } from "@/services/supabase";
import { champions, Night } from "@/engine/awards";
import { NightCard } from "@/components/NightCard";
import { Drumroll } from "@/components/Drumroll";
import { Confetti } from "@/components/Effects";
import { DEFAULT_CATEGORIES } from "@/data/categories";
import { RoomSettings } from "@/components/RoomSettings";
import { WordPicker } from "@/components/WordPicker";
import { applyRound } from "@/engine/stats";
import { RoleCard } from "@/components/RoleCard";
import { useGame } from "@/store/useGame";

const AVATARS = ["🐱", "🦊", "🐼", "🤖", "👽", "🧙", "🦄", "🐸"];

const WEB_URL = process.env.EXPO_PUBLIC_WEB_URL ?? "https://impostify-rust.vercel.app";

export default function Online() {
  const invited = useLocalSearchParams<{ code?: string }>().code?.toUpperCase().slice(0, 6) ?? "";
  const [notice, setNotice] = useState("");
  const { categoryIds, imposters, profile, difficulty, undercover, target, maxRevotes, anonymous, set } = useGame();
  const [roomId, setRoomId] = useState("");
  const [room, setRoom] = useState<any>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [me, setMe] = useState("");
  const [secret, setSecret] = useState<any>(null);
  const [name, setName] = useState(profile.name);
  const [code, setCode] = useState(invited);
  const [avatar, setAvatar] = useState(profile.avatar);
  const [error, setError] = useState("");
  const [pick, setPick] = useState("");
  const [voted, setVoted] = useState("");
  const [guess, setGuess] = useState("");
  const [pending, setPending] = useState(false);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const [online, setOnline] = useState<string[]>([]);
  const [now, setNow] = useState(Date.now());

  // An invite link takes priority over the room saved from last time.
  useEffect(() => { if (!invited) AsyncStorage.getItem("room").then(id => id && setRoomId(id)); }, []);
  useEffect(() => {
    if (!supabase || !roomId) return;
    const db = supabase;
    const load = async () => {
      const [{ data: auth }, r, p] = await Promise.all([
        db.auth.getSession(),
        db.from("rooms").select().eq("id", roomId).maybeSingle(),
        db.from("room_players").select().eq("room_id", roomId).order("joined_at")
      ]);
      setMe(auth.session?.user.id ?? ""); setRoom(r.data); setMembers(p.data ?? []);
      if (r.data?.status === "lobby") { setSecret(null); setPick(""); setVoted(""); setGuess(""); }
      else {
        const own = await db.from("game_players").select("secret").eq("room_id", roomId).order("created_at", { ascending: false }).limit(1).maybeSingle();
        setSecret(own.data?.secret ?? null);
      }
    };
    const channel = db.channel(`room:${roomId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "rooms", filter: `id=eq.${roomId}` }, load)
      .on("postgres_changes", { event: "*", schema: "public", table: "room_players" }, load)
      .subscribe(status => { if (status === "SUBSCRIBED") load(); });
    load();
    return () => { db.removeChannel(channel); };
  }, [roomId]);

  useEffect(() => {
    if (!supabase || !roomId) return;
    const beat = async () => { const { data } = await supabase!.rpc("heartbeat", { r: roomId }); setOnline(data ?? []); };
    beat();
    const slow = setInterval(beat, 15000), fast = setInterval(() => setNow(Date.now()), 1000);
    return () => { clearInterval(slow); clearInterval(fast); };
  }, [roomId]);

  useEffect(() => {
    const v = room?.view, key = `${room?.id}:${v?.endsAt}`, state = useGame.getState();
    if (room?.status !== "done" || !v?.points || !members.length || state.seenRounds.includes(key)) return;
    const people = v.players.map((id: string) => ({ id, name: members.find(m => m.user_id === id)?.name ?? "Player who left" }));
    state.set({ onlineStats: applyRound(state.onlineStats, people, v.imposterIds, v.points, v.result === "normal"), seenRounds: [...state.seenRounds, key].slice(-100) });
  }, [room, members]);

  // In the lobby, the host's Categories screen is the source of truth for the room.
  useEffect(() => {
    if (room?.status !== "lobby" || room.host_id !== me) return;
    const chosen = DEFAULT_CATEGORIES.map(c => c.id).filter(id => categoryIds.includes(id));
    if (!chosen.length || [...chosen].sort().join() === [...room.category_ids].sort().join()) return;
    run({ action: "settings", roomId, categoryIds: chosen, imposters: room.imposters, difficulty: room.difficulty,
      undercover: room.undercover, target: room.target, maxRevotes: room.max_revotes, showVotes: room.show_votes });
  }, [room, me, categoryIds]);

  const saveSettings = (patch: object) => {
    const next: any = { categoryIds: room.category_ids, imposters: room.imposters, difficulty: room.difficulty,
      undercover: room.undercover, target: room.target, maxRevotes: room.max_revotes, showVotes: room.show_votes, ...patch };
    setRoom((r: any) => ({ ...r, imposters: next.imposters, difficulty: next.difficulty, undercover: next.undercover,
      target: next.target, max_revotes: next.maxRevotes, show_votes: next.showVotes }));
    queue.current = queue.current.then(() => callRoom({ action: "settings", roomId, ...next }))
      .catch(e => setError((e as Error).message));
  };
  const run = async (body: object) => {
    try {
      setError(""); setPending(true);
      await queue.current; // let settings changes reach the server first
      const res = await callRoom(body);
      if (res.roomId) { await AsyncStorage.setItem("room", res.roomId); setRoomId(res.roomId); }
      return true;
    } catch (e) { setError((e as Error).message); return false; }
    finally { setPending(false); }
  };
  const invite = async () => {
    const link = `${WEB_URL}/?code=${room.code}`;
    const message = `Join my Impostify room ${room.code}: ${link}`;
    try {
      if (Platform.OS !== "web") await Share.share({ message });
      else if (navigator.share) await navigator.share({ text: message });
      else { await navigator.clipboard.writeText(link); setNotice("Invite link copied"); }
    } catch { setNotice(`Send this link: ${link}`); }
  };
  const leave = async () => {
    await supabase?.from("room_players").delete().eq("room_id", roomId).eq("user_id", me);
    await AsyncStorage.removeItem("room");
    setRoomId(""); setRoom(null); setSecret(null); setMembers([]);
  };
  const button = (label: string, press: () => void, on = true) => (
    <Pressable key={label} onPress={press} disabled={pending} style={[s.button, !on && s.plain]}><Text style={[s.text, on && s.white]}>{label}</Text></Pressable>
  );
  const mine = members.find(m => m.user_id === me);
  const view = room?.view ?? {};
  const isHost = room?.host_id === me;
  const night = room?.night ?? {};
  const winners = champions(night, room?.target ?? 0);
  const nightOver = !!view.ended || winners.length > 0;
  const who = (id: string) => members.find(m => m.user_id === id)?.name ?? "Player who left";
  const ballotKey = `${view.players?.join()}:${view.ballot}:${secret?.word ?? secret?.hint}`;

  return (
    <Screen title="Play online" tone="blue">
      <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
        {!!error && <Text style={s.error}>{error}</Text>}
        {!roomId ? <>
          <TextInput style={s.input} value={name} onChangeText={setName} placeholder="Your name" maxLength={16} />
          <View style={s.wrap}>{AVATARS.map(a => button(a, () => setAvatar(a), a === avatar))}</View>
          <RoomSettings value={{ categoryIds, imposters, difficulty, undercover, target, maxRevotes, showVotes: !anonymous }}
            onChange={({ showVotes, ...patch }) => set(showVotes === undefined ? patch : { anonymous: !showVotes })} />
          {button("Create room", () => {
            const all = DEFAULT_CATEGORIES.map(c => c.id), chosen = categoryIds.filter(id => all.includes(id));
            run({ action: "create", name, avatar, categoryIds: chosen.length ? chosen : all, imposters, difficulty, undercover, target, maxRevotes, showVotes: !anonymous });
          })}
          <TextInput style={s.input} value={code} onChangeText={setCode} placeholder="Room code" autoCapitalize="characters" maxLength={6} />
          {button("Join room", () => name.trim() ? run({ action: "join", name, avatar, code }) : setError("Enter your name first"))}
          {!!invited && <Text style={s.text}>You’re invited to room {invited}. Enter your name and tap Join room.</Text>}
        </> : <>
          <Text style={s.title}>Room {room?.code}</Text>
          <Text style={s.text}>Difficulty: {room?.difficulty ?? "all"}{room?.undercover ? " · Undercover" : ""}</Text>
          {room?.status === "lobby" && button("📨 Invite friends", invite)}
          {room?.status === "lobby" && isHost && button(`🗂️ Categories (${room.category_ids.length} selected)`, () => router.push("/categories"), false)}
          {room?.status === "lobby" && isHost && <RoomSettings
            hideCategories
            value={{ categoryIds, imposters: room.imposters, difficulty: room.difficulty, undercover: room.undercover,
              target: room.target, maxRevotes: room.max_revotes, showVotes: room.show_votes }}
            onChange={patch => patch.categoryIds
              ? set({ categoryIds: [...categoryIds.filter(id => !DEFAULT_CATEGORIES.some(c => c.id === id)), ...patch.categoryIds] })
              : saveSettings(patch)} />}
          {!!notice && <Text selectable style={s.text}>{notice}</Text>}
          {members.map(m => <Text key={m.user_id} style={s.text}>{m.avatar} {m.name}{m.user_id === room?.host_id ? " (host)" : ""}: {m.ready ? "ready" : "not ready"}{online.includes(m.user_id) ? " 🟢" : " ⚪ away"}</Text>)}
          {!!room && !isHost && !!online.length && !online.includes(room.host_id) &&
            button("Host is away. Become host", async () => { await supabase?.rpc("claim_host", { r: roomId }); })}
          {room?.status === "lobby" && mine && button(mine.ready ? "Not ready" : "I’m ready", async () => {
            setMembers(list => list.map(m => m.user_id === me ? { ...m, ready: !mine.ready } : m));
            await supabase?.from("room_players").update({ ready: !mine.ready }).eq("room_id", roomId).eq("user_id", me);
          })}
          {room?.status === "lobby" && room.host_id === me && button("Start game", () => run({ action: "start", roomId }))}
          {secret && room?.status !== "done" && <RoleCard key={view.endsAt} role={secret} />}
          {room?.status === "playing" && <>
            <Text style={s.text}>Give your clues, then the host opens voting.</Text>
            {!!view.endsAt && <Text style={s.title}>{Math.max(0, Math.ceil((view.endsAt - now) / 1000))}s</Text>}
            {isHost && button("Open voting", () => run({ action: "openVoting", roomId }))}
          </>}
          {room?.status === "voting" && <>
            <Text style={s.text}>{view.ballot ? `Tie! Revote ${view.ballot} of ${room.max_revotes} between ${view.tied.map(who).join(", ")}. ` : ""}{view.voted} of {view.players.length} voted</Text>
            {voted !== ballotKey && view.players
              .filter((id: string) => id !== me && !view.out.includes(id) && (!view.ballot || view.tied.includes(id)))
              .map((id: string) => button(who(id), () => setPick(id), pick === id))}
            {voted !== ballotKey && !!pick && button("Confirm vote", async () => {
              setVoted(ballotKey);
              if (await run({ action: "vote", roomId, target: pick, ballot: view.ballot })) setPick(""); else setVoted("");
            })}
            {isHost && button("Close voting now", () => run({ action: "closeVoting", roomId }), false)}
          </>}
          {["voting", "guess", "done"].includes(room?.status) && view.history?.map((h: any, i: number) =>
            <Text key={i} style={s.text}>Vote {h.round}: {who(h.voter)} → {who(h.target)}</Text>)}
          {room?.status === "guess" && (view.out.includes(me) ? <>
            <WordPicker categoryId={secret?.categoryId ?? ""} value={guess} onChange={setGuess} />
            {button("Lock in guess", () => run({ action: "guess", roomId, word: guess }))}
          </> : <Text style={s.text}>The imposters were caught and get one guess.</Text>)}
          {room?.status === "done" && <Drumroll>
            <Confetti />
            <Text style={s.title}>{view.result === "normal" ? "The crew wins!" : "Imposters win!"}</Text>
            <Text style={s.text}>Word: {view.word}.{view.decoy ? ` Undercover word: ${view.decoy}.` : ""} Imposters: {view.imposterIds.map(who).join(", ")}</Text>
            {winners.length > 0 && <Text style={s.title}>👑 {winners.join(" and ")} won the night!</Text>}
            {Object.values(night as Night).sort((x, y) => y.points - x.points).map(p =>
              <Text key={p.name} style={s.text}>{p.name}: {p.points}{room.target ? ` / ${room.target}` : ""}</Text>)}
            {nightOver ? <>
              <NightCard night={night} />
              {isHost && button("Start a new night", () => run({ action: "newNight", roomId }))}
            </> : isHost && <>
              {button("Play again", async () => { if (await run({ action: "again", roomId })) await run({ action: "start", roomId }); })}
              {button("Back to lobby", () => run({ action: "again", roomId }), false)}
              {button("End game night", () => run({ action: "endNight", roomId }), false)}
            </>}
          </Drumroll>}
          {button("Leave room", leave, false)}
        </>}
      </ScrollView>
    </Screen>
  );
}
const s = StyleSheet.create({
  wrap: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8 },
  safe: { flex: 1, backgroundColor: COLORS.background },
  page: { padding: 20, gap: 10, width: "100%", maxWidth: 560, alignSelf: "center" },
  title: { fontSize: 28, fontWeight: "900", color: COLORS.ink, textAlign: "center" },
  text: { color: COLORS.ink, fontWeight: "700" }, white: { color: "#fff" },
  button: { backgroundColor: COLORS.purple, borderRadius: 14, padding: 13, alignItems: "center" },
  plain: { backgroundColor: "#262044" },
  input: { backgroundColor: "#262044", borderRadius: 14, padding: 14, color: COLORS.ink },
  error: { color: "#FF7AA2", fontWeight: "700" }
});
