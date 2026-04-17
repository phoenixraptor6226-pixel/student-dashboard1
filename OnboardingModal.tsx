import { useState } from "react";
import { GraduationCap, ArrowRight } from "lucide-react";
import { Mood, MOOD_CONFIG, useUser } from "@/context/UserContext";

const AVATARS = [
  "🧑‍🎓", "👩‍🎓", "👨‍🎓", "🧑‍💻", "👩‍💻", "👨‍💻", "🧑‍🔬", "👩‍🔬", "👨‍🔬", "🧑‍🎨", "👩‍🎨", "👨‍🎨",
  "🦊", "🐼", "🐸", "🐱", "🐶", "🐻", "🦁", "🐯", "🐺", "🐨", "🦝", "🐹",
  "🦋", "🐢", "🦉", "🐬", "🦄", "🐙",
  "🌟", "⚡", "🔥", "💎", "🌙", "☀️",
  "🎯", "🚀", "🌈", "🎨", "🎮", "🎸",
  "🍕", "🍦", "☕", "🍀", "🌸", "🌊",
];

export default function OnboardingModal() {
  const { setProfile, setTodayMood, setOnboarded } = useUser();
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [avatar, setAvatar] = useState("🧑‍🎓");
  const [mood, setMood] = useState<Mood | null>(null);

  const handleStep1 = () => {
    if (!name.trim()) return;
    setStep(2);
  };

  const handleFinish = () => {
    if (!mood) return;
    setProfile({
      name: name.trim(),
      email: email.trim(),
      avatar,
      joinDate: new Date().toISOString().slice(0, 10),
    });
    setTodayMood(mood);
    setOnboarded(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-card border border-card-border rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="bg-primary p-6 text-primary-foreground">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-white/20 p-2 rounded-xl">
              <GraduationCap size={22} />
            </div>
            <h1 className="text-xl font-bold">Welcome to StudentHub</h1>
          </div>
          <p className="text-sm opacity-80">
            {step === 1 ? "Let's set up your profile" : "How are you feeling today?"}
          </p>
          <div className="flex gap-2 mt-4">
            <div className={`h-1.5 flex-1 rounded-full ${step >= 1 ? "bg-white" : "bg-white/30"}`} />
            <div className={`h-1.5 flex-1 rounded-full ${step >= 2 ? "bg-white" : "bg-white/30"}`} />
          </div>
        </div>

        <div className="p-6">
          {step === 1 ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Pick your avatar</label>
                <div className="grid grid-cols-6 gap-2">
                  {AVATARS.map((a) => (
                    <button
                      key={a}
                      onClick={() => setAvatar(a)}
                      data-testid={`button-avatar-${a}`}
                      className={`text-2xl p-2 rounded-xl transition-all ${
                        avatar === a ? "bg-primary/10 ring-2 ring-primary scale-110" : "hover:bg-muted"
                      }`}
                    >
                      {a}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1.5">Your name *</label>
                <input
                  type="text"
                  placeholder="e.g. Alex Johnson"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleStep1()}
                  data-testid="input-onboard-name"
                  className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1.5">Email (optional)</label>
                <input
                  type="email"
                  placeholder="e.g. alex@school.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  data-testid="input-onboard-email"
                  className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <button
                onClick={handleStep1}
                disabled={!name.trim()}
                data-testid="button-onboard-next"
                className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground py-2.5 rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Continue <ArrowRight size={16} />
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Your mood helps us suggest the right amount of work for today, {name.split(" ")[0]}.
              </p>

              <div className="grid grid-cols-5 gap-2">
                {([1, 2, 3, 4, 5] as Mood[]).map((m) => {
                  const cfg = MOOD_CONFIG[m];
                  return (
                    <button
                      key={m}
                      onClick={() => setMood(m)}
                      data-testid={`button-mood-${m}`}
                      className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all ${
                        mood === m
                          ? "border-primary bg-primary/10 scale-105"
                          : "border-transparent bg-muted hover:bg-muted/80"
                      }`}
                    >
                      <span className="text-3xl">{cfg.emoji}</span>
                      <span className="text-xs font-medium text-center leading-tight">{cfg.label}</span>
                    </button>
                  );
                })}
              </div>

              {mood && (
                <div className={`p-3 rounded-xl bg-muted text-sm font-medium ${MOOD_CONFIG[mood].color}`}>
                  {MOOD_CONFIG[mood].suggestion}
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => setStep(1)}
                  data-testid="button-onboard-back"
                  className="flex-1 py-2.5 rounded-xl border border-border text-sm font-semibold hover:bg-muted transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleFinish}
                  disabled={!mood}
                  data-testid="button-onboard-finish"
                  className="flex-1 flex items-center justify-center gap-2 bg-primary text-primary-foreground py-2.5 rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Let's go! <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
