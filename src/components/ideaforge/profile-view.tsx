"use client";

import { useEffect, useState } from "react";
import { User, Save, Loader2, Brain, Target, Wallet, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ROLE_OPTIONS,
  BUDGET_OPTIONS,
  TIMELINE_OPTIONS,
  type Profile,
} from "@/lib/types";
import { api } from "@/lib/api";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export function ProfileView() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Partial<Profile>>({});

  useEffect(() => {
    let active = true;
    api
      .getProfile()
      .then((r) => {
        if (!active) return;
        setProfile(r.profile);
        setForm(r.profile);
      })
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  function update<K extends keyof Profile>(key: K, value: Profile[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave() {
    setSaving(true);
    try {
      const res = await api.updateProfile(form);
      setProfile(res.profile);
      toast({
        title: "Profil disimpan",
        description: "AI akan mempertimbangkan profil ini untuk rekomendasi berikutnya.",
      });
    } catch (e) {
      toast({
        title: "Gagal menyimpan",
        description: e instanceof Error ? e.message : "Terjadi kesalahan",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  }

  const dirty = JSON.stringify(form) !== JSON.stringify(profile);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header card */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="overflow-hidden">
          <div className="flex flex-col items-center gap-4 bg-gradient-navy p-6 text-white sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-2xl font-bold backdrop-blur-sm">
              {form.name?.[0]?.toUpperCase() ?? <User className="h-7 w-7" />}
            </div>
            <div className="text-center sm:text-left">
              <h2 className="text-xl font-bold">{form.name || "Innovator"}</h2>
              <p className="text-sm text-white/70">
                {ROLE_OPTIONS.find((r) => r.value === form.role)?.label ?? form.role}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-px bg-border/60 sm:grid-cols-4">
            <MiniStat icon={Brain} label="Keahlian" value={form.expertise?.split(",")[0] || "—"} />
            <MiniStat icon={Wallet} label="Anggaran" value={BUDGET_OPTIONS.find((b) => b.value === form.budget)?.label || "—"} />
            <MiniStat icon={Clock} label="Timeline" value={TIMELINE_OPTIONS.find((t) => t.value === form.timeline)?.label || "—"} />
            <MiniStat icon={Target} label="Minat" value={form.interests?.split(",")[0] || "—"} />
          </div>
        </Card>
      </motion.div>

      {/* Editable form */}
      <Card className="p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-foreground">Smart User Profile</h3>
            <p className="text-sm text-muted-foreground">
              Profil ini dipakai AI untuk memberikan rekomendasi yang context-aware.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          {/* Name */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Nama</Label>
              <Input
                id="name"
                value={form.name ?? ""}
                onChange={(e) => update("name", e.target.value)}
                placeholder="Nama Anda"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">Peran</Label>
              <Select value={form.role ?? "umum"} onValueChange={(v) => update("role", v)}>
                <SelectTrigger id="role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLE_OPTIONS.map((r) => (
                    <SelectItem key={r.value} value={r.value}>
                      <div className="flex flex-col">
                        <span>{r.label}</span>
                        <span className="text-xs text-muted-foreground">{r.desc}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Expertise & interests */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="expertise">
                Keahlian <span className="text-muted-foreground font-normal">(pisah dengan koma)</span>
              </Label>
              <Input
                id="expertise"
                value={form.expertise ?? ""}
                onChange={(e) => update("expertise", e.target.value)}
                placeholder="JavaScript, React, Node.js"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="interests">
                Minat <span className="text-muted-foreground font-normal">(pisah dengan koma)</span>
              </Label>
              <Input
                id="interests"
                value={form.interests ?? ""}
                onChange={(e) => update("interests", e.target.value)}
                placeholder="AI, Product, Startup"
              />
            </div>
          </div>

          {/* Goals */}
          <div className="space-y-2">
            <Label htmlFor="goals">Tujuan</Label>
            <Textarea
              id="goals"
              value={form.goals ?? ""}
              onChange={(e) => update("goals", e.target.value)}
              placeholder="Apa yang ingin Anda capai?"
              rows={3}
              className="resize-none"
            />
          </div>

          {/* Budget & timeline */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Anggaran</Label>
              <div className="grid grid-cols-3 gap-2">
                {BUDGET_OPTIONS.map((b) => (
                  <button
                    key={b.value}
                    type="button"
                    onClick={() => update("budget", b.value)}
                    className={cn(
                      "rounded-lg border p-2.5 text-left transition-all",
                      form.budget === b.value
                        ? "border-accent bg-accent/5 ring-1 ring-accent"
                        : "border-border hover:border-accent/40"
                    )}
                  >
                    <div className="text-sm font-medium text-foreground">{b.label}</div>
                    <div className="text-[11px] text-muted-foreground">{b.desc}</div>
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Timeline</Label>
              <div className="grid grid-cols-3 gap-2">
                {TIMELINE_OPTIONS.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => update("timeline", t.value)}
                    className={cn(
                      "rounded-lg border p-2.5 text-left transition-all",
                      form.timeline === t.value
                        ? "border-accent bg-accent/5 ring-1 ring-accent"
                        : "border-border hover:border-accent/40"
                    )}
                  >
                    <div className="text-sm font-medium text-foreground">{t.label}</div>
                    <div className="text-[11px] text-muted-foreground">{t.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-border/60 pt-4">
            <p className={cn("mr-auto text-xs", dirty ? "text-amber-600" : "text-muted-foreground")}>
              {dirty ? "Ada perubahan belum disimpan" : "Profil tersinkron"}
            </p>
            <Button
              variant="outline"
              onClick={() => profile && setForm(profile)}
              disabled={!dirty || saving}
            >
              Batal
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving || !dirty}
              className="bg-gradient-idea text-white shadow-idea hover:opacity-90"
            >
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Simpan Profil
                </>
              )}
            </Button>
          </div>
        </div>
      </Card>

      {/* Info note */}
      <Card className="border-accent/20 bg-accent/5 p-5">
        <div className="flex gap-3">
          <Brain className="h-5 w-5 shrink-0 text-accent" />
          <div>
            <h4 className="text-sm font-semibold text-foreground">
              Context-Aware Recommendation
            </h4>
            <p className="mt-1 text-sm text-muted-foreground">
              Setiap kali Anda generate ide baru, AI IdeaForge akan membaca profil ini
              untuk memahami konteks Anda — keahlian, minat, tujuan, anggaran, dan
              timeline — sehingga rekomendasi yang dihasilkan benar-benar relevan.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

function MiniStat({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Brain;
  label: string;
  value: string;
}) {
  return (
    <div className="bg-card p-3">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </div>
      <p className="mt-1 truncate text-sm font-medium text-foreground">{value}</p>
    </div>
  );
}
