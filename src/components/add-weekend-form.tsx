"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AddWeekendForm() {
  const router = useRouter();
  const [label, setLabel] = useState("");
  const [playedOn, setPlayedOn] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const response = await fetch("/api/weekends", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ label, playedOn }),
    });

    setLoading(false);

    if (!response.ok) {
      setError("Could not create weekend session.");
      return;
    }

    setLabel("");
    router.refresh();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>New weekend session</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="label">Session label</Label>
            <Input
              id="label"
              value={label}
              onChange={(event) => setLabel(event.target.value)}
              placeholder="Weekend 12 - June 2026"
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="playedOn">Date</Label>
            <Input
              id="playedOn"
              type="date"
              value={playedOn}
              onChange={(event) => setPlayedOn(event.target.value)}
              required
            />
          </div>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <Button type="submit" disabled={loading}>
            {loading ? "Saving..." : "Create session"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
